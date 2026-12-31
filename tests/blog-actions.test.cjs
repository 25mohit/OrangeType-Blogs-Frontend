// Run with node --test and local esbuild, Playwright and Chromium as in custom-select.test.cjs.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

async function setup(t) {
  const bundle = buildSync({
    bundle: true,
    write: false,
    jsx: "automatic",
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
        import { createRoot } from "react-dom/client";
        import { BlogActions } from "./components/blog-actions";
        import { ToastProvider } from "./components/toast-provider";
        createRoot(document.body).render(
          <ToastProvider><BlogActions slug="sample" initialLikesCount={0} initialFavoritesCount={0} /></ToastProvider>
        );
      `
    }
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: "<body></body>" }));
  await page.goto("https://example.test/");
  return { page, mount: () => page.addScriptTag({ content: bundle.outputFiles[0].text }) };
}

test("cancelling Share leaves the clipboard alone, while Copy Link and fallback still copy", async (t) => {
  const { page, mount } = await setup(t);
  await page.evaluate(() => {
    window.copies = [];
    window.shares = [];
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async url => window.copies.push(url) } });
    navigator.share = async ({ url }) => {
      window.shares.push(url);
      throw new DOMException("Cancelled", "AbortError");
    };
  });
  await mount();
  const share = page.getByRole("button", { name: "Share" });
  const url = "https://example.test/blog/sample";
  await share.click();
  assert.deepEqual(await page.evaluate(() => window.shares), [url]);
  assert.deepEqual(await page.evaluate(() => window.copies), []);
  assert.equal(await page.locator('[role="status"], [role="alert"]').count(), 0);

  await page.evaluate(() => { navigator.share = async () => {}; });
  await share.click();
  await page.getByText("Shared successfully.").waitFor();
  assert.deepEqual(await page.evaluate(() => window.copies), []);

  await page.evaluate(() => { navigator.share = undefined; });
  await share.click();
  assert.deepEqual(await page.evaluate(() => window.copies), [url]);
  await page.getByRole("button", { name: "Copy Link" }).click();
  assert.deepEqual(await page.evaluate(() => window.copies), [url, url]);
});

for (const [first, delayed] of [["like", true], ["favorite", true], ["like", false]]) {
  const order = delayed ? `delayed ${first}` : "sequential responses";
  test(`Like and Favorite keep both confirmed reactions with ${order}`, async (t) => {
    const { page, mount } = await setup(t);
    const initial = { likesCount: 3, favoritesCount: 2, isLiked: false, isFavorited: false, canReact: true };
    const liked = { ...initial, likesCount: 4, isLiked: true };
    const saved = { ...initial, favoritesCount: 3, isFavorited: true };
    const both = { ...liked, favoritesCount: 3, isFavorited: true };
    const second = first === "like" ? "favorite" : "like";
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.evaluate(() => localStorage.setItem("orangetype_token", "test-only"));
    await page.route("**/sample/reactions", route => route.fulfill({ json: initial }));
    await page.route(`**/sample/${first}`, async route => {
      if (delayed) await pending;
      await route.fulfill({ json: first === "like" ? liked : saved });
    });
    await page.route(`**/sample/${second}`, route => route.fulfill({ json: both }));
    await mount();
    await page.getByText("Like (3)", { exact: true }).waitFor();

    const like = page.getByRole("button", { name: "Like this blog" });
    const favorite = page.getByRole("button", { name: "Favorite this blog" });
    const [a, b] = first === "like" ? [like, favorite] : [favorite, like];
    await a.click();
    if (delayed) assert.equal(await a.isDisabled(), true);
    else await like.filter({ hasText: "Like (4)" }).waitFor();
    await b.click();
    await b.filter({ hasText: first === "like" ? "Favorite (3)" : "Like (4)" }).waitFor();
    release();
    await a.filter({ hasText: first === "like" ? "Like (4)" : "Favorite (3)" }).waitFor();
    assert.equal(await like.textContent(), "Like (4)");
    assert.equal(await favorite.textContent(), "Favorite (3)");
    assert.equal(await like.locator("svg.fill-current").count(), 1);
    assert.equal(await favorite.locator("svg.fill-current").count(), 1);
  });
}

test("late initial reactions fill untouched fields without undoing a confirmed Like", async (t) => {
  const { page, mount } = await setup(t);
  const initial = { likesCount: 3, favoritesCount: 2, isLiked: false, isFavorited: true, canReact: true };
  await page.evaluate(() => localStorage.setItem("orangetype_token", "test-only"));
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/sample/reactions", async route => {
    await pending;
    await route.fulfill({ json: initial });
  });
  await page.route("**/sample/like", route => route.fulfill({ json: { ...initial, likesCount: 4, isLiked: true } }));
  const loading = page.waitForRequest("**/sample/reactions");
  await mount();
  await loading;
  const like = page.getByRole("button", { name: "Like this blog" });
  const favorite = page.getByRole("button", { name: "Favorite this blog" });
  await like.click();
  await like.filter({ hasText: "Like (4)" }).waitFor();
  release();
  await favorite.filter({ hasText: "Favorite (2)" }).waitFor();
  assert.equal(await like.textContent(), "Like (4)");
  assert.equal(await like.locator("svg.fill-current").count(), 1);
  assert.equal(await favorite.locator("svg.fill-current").count(), 1);
});
