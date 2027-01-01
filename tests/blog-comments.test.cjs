// Run with local esbuild and jsdom: NODE_PATH=/path/to/node_modules node --test tests/blog-comments.test.cjs
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { JSDOM } = require("jsdom");

const bundle = buildSync({
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
      import { useState } from "react";
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { BlogComments } from "./components/blog-comments";
      import { ToastProvider } from "./components/toast-provider";
      function Harness() {
        const [slug, setSlug] = useState("sample");
        window.setSlug = (next) => flushSync(() => setSlug(next));
        return <ToastProvider><BlogComments slug={slug} /></ToastProvider>;
      }
      const root = createRoot(document.getElementById("app"));
      window.fixtureCommit = flushSync;
      window.mount = () => root.render(<Harness />);
      window.unmount = () => root.unmount();
    `
  }
}).outputFiles[0].text;

function comment(id, content) {
  return {
    _id: id,
    blog: "sample",
    parentComment: null,
    content,
    depth: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    author: { _id: `author-${id}`, publicId: "", name: "Synthetic Author", avatar: "" },
    likesCount: 0,
    isLiked: false,
    canLike: true,
    replies: []
  };
}

function commentsResponse(page, comments, totalPages = 3) {
  return new Response(JSON.stringify({ page, limit: 30, total: totalPages * 30, totalPages, comments }), {
    headers: { "Content-Type": "application/json" }
  });
}

async function waitFor(predicate, message) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.fail(message);
}

async function setup(t) {
  const dom = new JSDOM('<body><div id="app"></div></body>', {
    url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true
  });
  const { window } = dom;
  const { document } = window;
  window.scrollTo = () => {}; // jsdom has no layout/scrolling; Framer Motion reads this API.
  window.Headers = Headers;
  window.Response = Response;
  window.localStorage.setItem("orangetype_token", "synthetic-token");
  window.process = { env: {} }; // Next client modules read process.env at import time.

  const requests = [];
  window.fetch = (url, init) => {
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    requests.push({ url, init, resolve, promise });
    return promise;
  };

  window.eval(bundle);
  t.after(async () => {
    window.fixtureCommit(() => window.unmount());
    window.close();
  });
  const act = async (fn) => {
    window.fixtureCommit(fn);
    await new Promise(resolve => setTimeout(resolve, 40));
  };
  await act(() => window.mount());

  const respond = (request, page, comments, totalPages = 3) =>
    act(() => request.resolve(commentsResponse(page, comments, totalPages)));
  const setSort = (value) => act(() => {
    const select = document.querySelector('select[aria-label="Sort comments"]');
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(select, value);
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
  });
  const goToPage = (page) => act(() => {
    document.querySelector(`button[aria-label="Go to page ${page}"]`).click();
  });
  const text = () => document.body.textContent;

  return { window, document, act, requests, respond, setSort, goToPage, text };
}

test("keeps the newest sort results when an older sort response arrives late", async t => {
  const { requests, respond, setSort, text, document } = await setup(t);
  await respond(requests[0], 1, [comment("c1", "Newest initial comment")]);

  await setSort("oldest");
  assert.equal(requests.length, 2);
  assert.match(requests[1].url, /sort=oldest/);

  await setSort("newest");
  assert.equal(requests.length, 3);

  // The newest request answers first; the older one for "oldest" arrives afterwards.
  await respond(requests[2], 1, [comment("c2", "Newest selected comment")]);
  await respond(requests[1], 1, [comment("c3", "Stale oldest comment")]);

  await waitFor(() => text().includes("Newest selected comment"), "newest results were not rendered");
  assert.equal(text().includes("Stale oldest comment"), false);
  assert.equal(document.querySelector('select[aria-label="Sort comments"]').value, "newest");
});

test("keeps the newest page results when an earlier page response arrives late", async t => {
  const { requests, respond, goToPage, text, document } = await setup(t);
  await respond(requests[0], 1, [comment("c1", "Page one comment")]);

  await goToPage(2);
  assert.equal(requests.length, 2);
  assert.match(requests[1].url, /page=2/);

  await goToPage(3);
  assert.equal(requests.length, 3);
  assert.match(requests[2].url, /page=3/);

  await respond(requests[2], 3, [comment("c3", "Page three comment")]);
  await respond(requests[1], 2, [comment("c2", "Stale page two comment")]);

  await waitFor(() => text().includes("Page three comment"), "page three results were not rendered");
  assert.equal(text().includes("Stale page two comment"), false);
  assert.equal(document.querySelector('[aria-label="Page 3, current page"]').textContent, "3");
});

test("ignores a response from the previous blog and renders a normal request", async t => {
  const { window, requests, respond, text, document } = await setup(t);
  await respond(requests[0], 1, [comment("c1", "Sample blog comment")]);
  await waitFor(() => text().includes("Sample blog comment"), "initial comments were not rendered");

  await window.fixtureCommit(() => window.setSlug("other-blog"));
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.equal(requests.length, 2);
  assert.match(requests[1].url, /\/blogs\/other-blog\/comments/);

  await window.fixtureCommit(() => window.setSlug("sample"));
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.equal(requests.length, 3);
  assert.match(requests[2].url, /\/blogs\/sample\/comments/);

  await respond(requests[2], 1, [comment("c2", "Latest sample comment")]);
  await respond(requests[1], 1, [comment("c3", "Stale other blog comment")]);

  await waitFor(() => text().includes("Latest sample comment"), "latest blog comments were not rendered");
  assert.equal(text().includes("Stale other blog comment"), false);
  assert.equal(document.querySelector('[aria-label="Page 1, current page"]')?.textContent ?? "1", "1");
});

test("refreshes the active sort and page after a comment is posted", async t => {
  const { window, requests, respond, setSort, goToPage, act, document, text } = await setup(t);
  await respond(requests[0], 1, [comment("c1", "Existing comment")]);

  await setSort("oldest");
  await respond(requests[1], 1, [comment("c1", "Existing comment")], 3);

  await goToPage(2);
  assert.match(requests[2].url, /sort=oldest/);
  assert.match(requests[2].url, /page=2/);
  await respond(requests[2], 2, [comment("c3", "Page two comment")], 3);
  await waitFor(() => text().includes("Page two comment"), "page two comments were not rendered");

  const textarea = document.querySelector("form textarea");
  await act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(textarea, "Fresh comment");
    textarea.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await act(() => document.querySelector('button[type="submit"]').click());

  assert.equal(requests.length, 4);
  assert.equal(requests[3].init.method, "POST");
  await act(() => requests[3].resolve(new window.Response(JSON.stringify(comment("c2", "Fresh comment")), {
    headers: { "Content-Type": "application/json" }
  })));

  await waitFor(() => requests.length === 5, "no refresh request after posting a comment");
  assert.match(requests[4].url, /sort=oldest/);
  assert.match(requests[4].url, /page=2/);

  await respond(requests[4], 2, [comment("c3", "Page two comment")], 3);
  await waitFor(() => text().includes("Page two comment"), "page two comments were not rendered");
  assert.equal(document.querySelector('[aria-label="Page 2, current page"]')?.textContent ?? "2", "2");
  assert.equal(text().includes("Existing comment"), false);
});
