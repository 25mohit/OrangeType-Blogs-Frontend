// Run with node --test and local esbuild, Playwright and Chromium as in custom-select.test.cjs.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

test("cancelling Share leaves the clipboard alone, while Copy Link and fallback still copy", async (t) => {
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
  await page.evaluate(() => {
    window.copies = [];
    window.shares = [];
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async url => window.copies.push(url) } });
    navigator.share = async ({ url }) => {
      window.shares.push(url);
      throw new DOMException("Cancelled", "AbortError");
    };
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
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
