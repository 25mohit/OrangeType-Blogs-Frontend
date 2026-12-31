// Run with local esbuild and jsdom: NODE_PATH=/path/to/node_modules node --test tests/blog-actions-reactions.test.cjs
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
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { BlogActions } from "./components/blog-actions";
      import { ToastProvider } from "./components/toast-provider";
      const root = createRoot(document.getElementById("app"));
      window.fixtureCommit = flushSync;
      window.mount = () => root.render(<ToastProvider>
        <BlogActions slug="sample" initialLikesCount={0} initialFavoritesCount={0} />
      </ToastProvider>);
      window.unmount = () => root.unmount();
    `
  }
}).outputFiles[0].text;

async function waitFor(predicate, message) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.fail(message);
}

async function setup(t, { deferReactions = false } = {}) {
  const dom = new JSDOM('<body><div id="app"></div></body>', {
    url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true
  });
  const { window } = dom;
  const { document } = window;
  window.scrollTo = () => {}; // jsdom has no layout/scrolling; Framer Motion reads this API.
  window.Headers = Headers;
  window.Response = Response;
  window.localStorage.setItem("orangetype_token", "synthetic-token");
  const requests = [];
  const pending = {};
  let reactionsRequested = false;
  let resolveReactions;
  window.fetch = async (url, init) => {
    if (url === "/api/blogs/sample/reactions") {
      reactionsRequested = true;
      if (deferReactions) {
        return new Promise(resolve => { resolveReactions = resolve; });
      }
      return new Response(JSON.stringify({ likesCount: 0, favoritesCount: 0,
        isLiked: false, isFavorited: false, canReact: true }));
    }
    assert.equal(init?.method, "POST");
    if (url === "/api/blogs/sample/like") {
      requests.push("like");
      return new Promise(resolve => { pending.like = resolve; });
    }
    assert.equal(url, "/api/blogs/sample/favorite");
    requests.push("favorite");
    return new Promise(resolve => { pending.favorite = resolve; });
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
  await waitFor(() => reactionsRequested, "Initial reactions should load");
  const button = (name) => [...document.querySelectorAll("button")]
    .find(el => el.getAttribute("aria-label") === name);
  const like = button("Like this blog");
  const favorite = button("Favorite this blog");
  const text = (el) => el.textContent.trim();
  return {
    window, document, act, requests, pending, like, favorite, text,
    settle: (action, state) => act(() => {
      pending[action](new Response(JSON.stringify(state)));
    }),
    resolveInitial: (state) => act(() => {
      resolveReactions(new Response(JSON.stringify(state)));
    }),
    hasFilledIcon: (el) => el.querySelectorAll("svg.fill-current").length === 1,
    toasts: () => [...document.querySelectorAll('[role="status"]')].map(el => el.textContent)
  };
}

const earlierLike = { likesCount: 1, favoritesCount: 0, isLiked: true, isFavorited: false, canReact: true };
const laterFavorite = { likesCount: 1, favoritesCount: 1, isLiked: true, isFavorited: true, canReact: true };
const earlierFavorite = { likesCount: 0, favoritesCount: 1, isLiked: false, isFavorited: true, canReact: true };
const laterLike = { likesCount: 1, favoritesCount: 1, isLiked: true, isFavorited: true, canReact: true };

test("keeps Favorite when its later snapshot arrives before an earlier Like snapshot", async t => {
  const { act, requests, pending, like, favorite, text, settle, toasts, hasFilledIcon } = await setup(t);
  await act(() => like.click());
  await waitFor(() => pending.like, "Like request should start");
  await act(() => favorite.click());
  await waitFor(() => pending.favorite, "Favorite request should start");
  assert.deepEqual(requests, ["like", "favorite"]);
  assert.equal(like.disabled, true);
  assert.equal(favorite.disabled, true);
  assert.equal(text(like), "Updating...");
  assert.equal(text(favorite), "Updating...");

  await settle("favorite", laterFavorite);
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should show Favorite (1), got ${text(favorite)}`);

  await settle("like", earlierLike);
  await waitFor(() => text(like) === "Like (1)", `Like should show Like (1), got ${text(like)}`);
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should stay Favorite (1), got ${text(favorite)}`);
  await waitFor(() => toasts().some(notice => notice.includes("Blog liked."))
    && toasts().some(notice => notice.includes("Saved to favorites.")), "Both success notices should show");
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), true);
});

test("keeps both reactions when the Like snapshot arrives before the later Favorite snapshot", async t => {
  const { act, pending, like, favorite, text, settle, hasFilledIcon } = await setup(t);
  await act(() => like.click());
  await waitFor(() => pending.like, "Like request should start");
  await act(() => favorite.click());
  await waitFor(() => pending.favorite, "Favorite request should start");

  await settle("like", earlierLike);
  await waitFor(() => text(like) === "Like (1)", `Like should show Like (1), got ${text(like)}`);
  assert.equal(text(favorite), "Updating...");

  await settle("favorite", laterFavorite);
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should show Favorite (1), got ${text(favorite)}`);
  assert.equal(text(like), "Like (1)");
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), true);
});

test("keeps Like when its later snapshot arrives before an earlier Favorite snapshot", async t => {
  const { act, pending, like, favorite, text, settle, hasFilledIcon } = await setup(t);
  await act(() => like.click());
  await waitFor(() => pending.like, "Like request should start");
  await act(() => favorite.click());
  await waitFor(() => pending.favorite, "Favorite request should start");

  await settle("like", laterLike);
  await waitFor(() => text(like) === "Like (1)", `Like should show Like (1), got ${text(like)}`);
  assert.equal(text(favorite), "Updating...");

  await settle("favorite", earlierFavorite);
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should show Favorite (1), got ${text(favorite)}`);
  await waitFor(() => text(like) === "Like (1)", `Like should stay Like (1), got ${text(like)}`);
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), true);
});

test("keeps both reactions when Like and Favorite complete one after the other", async t => {
  const { act, pending, like, favorite, text, settle, hasFilledIcon } = await setup(t);
  await act(() => like.click());
  await waitFor(() => pending.like, "Like request should start");
  await settle("like", earlierLike);
  await waitFor(() => text(like) === "Like (1)", `Like should show Like (1), got ${text(like)}`);
  assert.equal(text(favorite), "Favorite");
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), false);

  await act(() => favorite.click());
  await waitFor(() => pending.favorite, "Favorite request should start");
  await settle("favorite", laterFavorite);
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should show Favorite (1), got ${text(favorite)}`);
  assert.equal(text(like), "Like (1)");
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), true);
});

test("keeps a confirmed Like and fills untouched Favorite fields when the initial load finishes late", async t => {
  const { act, pending, like, favorite, text, settle, resolveInitial, hasFilledIcon } = await setup(t, { deferReactions: true });
  await act(() => like.click());
  await waitFor(() => pending.like, "Like request should start");
  await settle("like", earlierLike);
  await waitFor(() => text(like) === "Like (1)", `Like should show Like (1), got ${text(like)}`);
  assert.equal(text(favorite), "Favorite");

  await resolveInitial({ likesCount: 0, favoritesCount: 1, isLiked: false, isFavorited: true, canReact: true });
  await waitFor(() => text(favorite) === "Favorite (1)", `Favorite should show Favorite (1), got ${text(favorite)}`);
  assert.equal(text(like), "Like (1)");
  assert.equal(hasFilledIcon(like), true);
  assert.equal(hasFilledIcon(favorite), true);
});
