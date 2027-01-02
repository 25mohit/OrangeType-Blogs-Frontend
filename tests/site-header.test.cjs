// Run with node --test and local esbuild, Playwright and Chromium as in custom-select.test.cjs.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

async function renderHeader(t) {
  const bundle = buildSync({
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env": "{}" },
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
        import { useState } from "react";
        import { createRoot } from "react-dom/client";
        import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
        import { SiteHeader } from "./components/site-header";
        import { ConfirmDialog } from "./components/confirm-dialog";

        function Page() {
          const [open, setOpen] = useState(false);
          return <>
            <SiteHeader />
            <button onClick={() => setOpen(true)}>Make inactive</button>
            <ConfirmDialog open={open} title="Move this story to inactive?" description="Sample story"
              onClose={() => setOpen(false)} onConfirm={() => setOpen(false)} />
          </>;
        }

        createRoot(document.body).render(
          <AppRouterContext.Provider value={{}}>
            <Page />
          </AppRouterContext.Provider>
        );
      `
    }
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: "<body></body>" }));
  await page.goto("https://example.test/");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  return page;
}

test("mobile navigation releases the scroll lock when the desktop header takes over", async (t) => {
  const page = await renderHeader(t);
  const menu = page.getByRole("dialog", { name: "Mobile navigation" });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await menu.waitFor();
  await page.setViewportSize({ width: 767, height: 800 });
  assert.equal(await menu.isVisible(), true);
  assert.equal(await page.evaluate(() => document.body.style.overflow), "hidden");

  await page.setViewportSize({ width: 768, height: 800 });
  await menu.waitFor({ state: "detached", timeout: 3000 });
  assert.equal(await page.evaluate(() => document.body.style.overflow), "");
  await page.setViewportSize({ width: 390, height: 800 });
  assert.equal(await menu.count(), 0);
});

test("resizing closes only the drawer while another dialog holds the scroll lock", async (t) => {
  const page = await renderHeader(t);
  const menu = page.getByRole("dialog", { name: "Mobile navigation" });
  const confirmation = page.getByRole("alertdialog");
  await page.evaluate(() => { document.body.style.overflow = "auto"; });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await menu.waitFor();
  await page.getByRole("button", { name: "Make inactive" }).press("Enter");
  await confirmation.waitFor();

  await page.setViewportSize({ width: 768, height: 800 });
  await menu.waitFor({ state: "detached", timeout: 3000 });
  assert.equal(await confirmation.isVisible(), true);
  assert.equal(await page.evaluate(() => document.body.style.overflow), "hidden");

  await confirmation.getByRole("button", { name: "Cancel" }).click();
  await confirmation.waitFor({ state: "detached", timeout: 3000 });
  assert.equal(await page.evaluate(() => document.body.style.overflow), "auto");
});
