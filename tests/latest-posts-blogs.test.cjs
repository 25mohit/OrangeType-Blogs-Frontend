// Run with node --test and local esbuild, Playwright and Chromium as in custom-select.test.cjs.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

const bundle = buildSync({
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env": "{}" },
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
      import { act } from "react";
      import { createRoot } from "react-dom/client";
      import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
      import { PathnameContext, SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
      import LatestPostsBlogs from "./components/latest-posts-blogs";

      const post = title => ({ _id: title, slug: title, title, author: { name: "Writer", publicId: "sample" } });
      const pagination = { page: 1, totalPages: 2, totalPosts: 10, limit: 9 };
      window.pending = {};
      window.fetch = url => new Promise(resolve => {
        const category = new URL(url, location.href).searchParams.get("category");
        window.pending[category] = () => resolve(Response.json({
          posts: [post(category)],
          pagination: category === "Music" ? pagination : { ...pagination, totalPages: 1, totalPosts: 1 }
        }));
      });
      window.finish = async category => {
        window.IS_REACT_ACT_ENVIRONMENT = true;
        try {
          await act(async () => { window.pending[category](); });
        } finally {
          window.IS_REACT_ACT_ENVIRONMENT = false;
        }
      };
      createRoot(document.body).render(
        <AppRouterContext.Provider value={{ push: url => history.pushState({}, "", url) }}>
          <PathnameContext.Provider value="/latest-posts">
            <SearchParamsContext.Provider value={new URLSearchParams()}>
              <LatestPostsBlogs initialPosts={[post("Initial")]} initialPagination={pagination}
                availableCategories={["Music", "Travel"]} />
            </SearchParamsContext.Provider>
          </PathnameContext.Provider>
        </AppRouterContext.Provider>
      );
    `
  }
});

for (const [first, last] of [["Travel", "Music"], ["Music", "Travel"]]) {
  test(`switching from Music to Travel keeps the latest filter when ${first} responds first`, async (t) => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: "<style>.relative { position: relative }</style><body></body>" }));
    await page.goto("https://example.test/latest-posts");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    for (const category of ["Music", "Travel"]) {
      await page.getByRole("button", { name: category }).click();
      await page.waitForFunction(name => Boolean(window.pending[name]), category);
    }

    await page.evaluate(name => window.finish(name), first);
    if (first === "Music") {
      assert.equal(await page.getByRole("heading").innerText(), "Initial");
      assert.equal(await page.getByRole("button", { name: "Next page" }).count(), 0);
    }
    await page.evaluate(name => window.finish(name), last);
    assert.equal(new URL(page.url()).searchParams.get("category"), "Travel");
    assert.equal(await page.getByRole("heading").innerText(), "Travel");
    assert.equal(await page.getByRole("navigation", { name: "Pagination" }).count(), 0);
  });
}
