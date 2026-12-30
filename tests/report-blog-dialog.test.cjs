// Run with local esbuild and jsdom: NODE_PATH=/path/to/node_modules node --test tests/report-blog-dialog.test.cjs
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
        <button>Before</button>
        <BlogActions slug="sample" initialLikesCount={0} initialFavoritesCount={0} />
        <button>After</button>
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
  const requests = [];
  let finishReport;
  window.fetch = async (url, init) => {
    if (url === "/api/blogs/sample/reactions") {
      return new Response(JSON.stringify({ likesCount: 0, favoritesCount: 0,
        isLiked: false, isFavorited: false, canReact: true }));
    }
    assert.equal(url, "/api/blogs/sample/report");
    assert.equal(init.method, "POST");
    requests.push(JSON.parse(init.body));
    return new Promise(resolve => { finishReport = resolve; });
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

  const button = (name, parent = document) => [...parent.querySelectorAll("button")]
    .find(el => (el.getAttribute("aria-label") ?? el.textContent.trim()) === name);
  const dialog = () => document.querySelector('[role="dialog"]');
  const report = button("Report");
  const open = async () => {
    await act(() => { report.focus(); report.click(); });
    assert.ok(dialog());
  };
  const key = async (key, shiftKey = false) => {
    const event = new window.KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true });
    await act(() => document.activeElement.dispatchEvent(event));
    return event.defaultPrevented;
  };
  async function chooseReason() {
    const combo = dialog().querySelector('[role="combobox"]');
    combo.focus();
    await key("ArrowDown");
    await key("ArrowDown");
    await key("Enter");
    assert.equal(combo.textContent.trim(), "Harassment or hateful content");
    return combo;
  }
  return { window, document, act, button, dialog, report, open, key, chooseReason, requests,
    finish: (status, message) => act(() => {
      finishReport(new Response(JSON.stringify({ message }), { status }));
    }) };
}

test("moves focus into the report dialog and wraps enabled tab stops in both directions", async t => {
  const { document, button, dialog, open, key, chooseReason } = await setup(t);
  await open();
  const close = button("Close report dialog", dialog());
  const cancel = button("Cancel", dialog());
  assert.ok(document.activeElement === close, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(await key("Tab", true), true);
  assert.ok(document.activeElement === cancel, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`); // Submit is disabled until a reason is chosen.
  assert.equal(await key("Tab"), true);
  assert.ok(document.activeElement === close, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);

  const combo = await chooseReason();
  assert.ok(document.activeElement === combo, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(await key("Tab"), false); // Allow native traversal between interior controls.
  close.focus();
  assert.equal(await key("Tab", true), true);
  assert.ok(document.activeElement === button("Submit report", dialog()), `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(await key("Tab"), true);
  assert.ok(document.activeElement === close, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  button("After").focus();
  assert.equal(dialog().contains(document.activeElement), true);
});

test("keeps Escape in the reason menu, restores the trigger on dismissal, and focuses on reopen", async t => {
  const { document, button, dialog, report, open, key } = await setup(t);
  await open();
  const combo = dialog().querySelector('[role="combobox"]');
  combo.focus();
  await key("ArrowDown");
  await key("Escape");
  assert.equal(combo.getAttribute("aria-expanded"), "false");
  assert.ok(document.activeElement === combo, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  await key("Escape");
  assert.ok(document.activeElement === report, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(document.body.style.overflow, "");
  await open();
  assert.ok(document.activeElement === button("Close report dialog", dialog()), `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(dialog().querySelector('[role="combobox"]').textContent.trim(), "Select a reason");
});

test("contains focus while every control is disabled, preserves a failed report, and restores after success", async t => {
  const { window, document, act, button, dialog, report, open, key, chooseReason, requests, finish } = await setup(t);
  await open();
  const combo = await chooseReason();
  const details = dialog().querySelector("textarea");
  await act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(details, "Synthetic context");
    details.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  const submit = button("Submit report", dialog());
  await act(() => { submit.focus(); submit.click(); });
  assert.deepEqual(requests, [{ reason: "harassment", details: "Synthetic context" }]);
  assert.ok(document.activeElement === dialog(), `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(await key("Tab"), true);
  assert.equal(await key("Tab", true), true);
  assert.ok(document.activeElement === dialog(), `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  await key("Escape");
  assert.equal(document.body.style.overflow, "hidden");

  await finish(503, "Synthetic failure");
  assert.ok(document.activeElement === submit, `Unexpected focus: ${document.activeElement?.outerHTML.slice(0, 120)}`);
  assert.equal(combo.textContent.trim(), "Harassment or hateful content");
  assert.equal(details.value, "Synthetic context");
  await act(() => submit.click());
  assert.equal(requests.length, 2);
  await finish(200, "Synthetic success");
  await waitFor(() => document.querySelector('[role="status"]')?.textContent.includes("Synthetic success"), "Successful report should show its notification");
  await waitFor(() => document.activeElement === report, "Successful dismissal should restore the Report trigger");
  assert.equal(document.body.style.overflow, "");
});
