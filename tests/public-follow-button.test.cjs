// Run with node --test and local esbuild, Playwright and Chromium as in blog-actions.test.cjs.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { build } = require("esbuild");
const { chromium } = require("playwright");

async function buildFixture() {
  return build({
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
    plugins: [{
      name: "profile-mocks",
      setup(builder) {
        builder.onResolve({ filter: /^(next\/navigation|@\/lib\/api)$/ }, ({ path }) => ({
          path, namespace: "profile-mocks"
        }));
        builder.onLoad({ filter: /.*/, namespace: "profile-mocks" }, ({ path }) => ({
          contents: path === "next/navigation" ? "export const useRouter = () => ({});" : `
            export const getFollowStatus = () => new Promise(resolve => { window.finishStatus = resolve; });
            export const toggleFollow = () => new Promise(resolve => { window.finishToggle = resolve; });
          `
        }));
      }
    }],
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
        import { act } from "react";
        import { createRoot } from "react-dom/client";
        import { PublicFollowButton } from "./components/public-follow-button";
        import { ToastProvider } from "./components/toast-provider";
        window.IS_REACT_ACT_ENVIRONMENT = true;
        window.localStorage.setItem("orangetype_token", "synthetic-token");
        window.complete = async (request, result) => {
          await act(async () => { window[request](result); });
        };
        const root = createRoot(document.getElementById("app"));
        act(() => root.render(<ToastProvider>
          <PublicFollowButton publicId="sample" initialFollowers={1} />
        </ToastProvider>));
      `
    }
  });
}

test("writer profile follow state", async t => {
  const bundle = await buildFixture();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());

  async function openProfile(t) {
    const page = await browser.newPage();
    t.after(() => page.close());
    await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: '<div id="app"></div>' }));
    await page.goto("https://example.test/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.waitForFunction(() => typeof window.finishStatus === "function");
    return page;
  }

  async function complete(page, request, result) {
    await page.evaluate(([request, result]) => window.complete(request, result), [request, result]);
  }

  const button = (page, name) => page.getByRole("button", { name, exact: true });
  const count = (page, text) => page.getByText(text, { exact: true }).isVisible();

  await t.test("a late initial status preserves the confirmed follow and follower count", async t => {
    const page = await openProfile(t);
    assert.ok(await count(page, "1 follower"));
    await button(page, "Follow").click();
    await complete(page, "finishToggle", { isFollowing: true, followersCount: 2 });
    assert.ok(await button(page, "Unfollow").isVisible());
    assert.ok(await count(page, "2 followers"));
    assert.match(await page.getByRole("status").innerText(), /You are now following this writer\./);

    await complete(page, "finishStatus", { isFollowing: false, followersCount: 1, canFollow: true });
    assert.deepEqual({
      button: await page.getByRole("button").first().innerText(),
      count: await page.locator("#app > div:first-child p").innerText()
    }, { button: "Unfollow", count: "2 followers" }, "Late status reverted the confirmed follow state");
  });

  await t.test("status arriving first enables an existing follower to unfollow", async t => {
    const page = await openProfile(t);
    await complete(page, "finishStatus", { isFollowing: true, followersCount: 2, canFollow: true });
    assert.ok(await count(page, "2 followers"));
    await button(page, "Unfollow").click();
    await complete(page, "finishToggle", { isFollowing: false, followersCount: 1 });
    assert.ok(await button(page, "Follow").isVisible());
    assert.ok(await count(page, "1 follower"));
    assert.match(await page.getByRole("status").innerText(), /Writer unfollowed\./);
  });

  await t.test("initial permissions hide the follow action on the writer's own profile", async t => {
    const page = await openProfile(t);
    await complete(page, "finishStatus", { isFollowing: false, followersCount: 3, canFollow: false });
    assert.ok(await count(page, "3 followers"));
    assert.equal(await page.getByRole("button").count(), 0);
  });
});
