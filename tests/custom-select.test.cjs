// From the repo root with local esbuild, Playwright and its Chromium already installed:
// NODE_PATH=/path/to/node_modules PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers node --test tests/custom-select.test.cjs
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright");

test("CustomSelect keeps focus on the trigger and only commits the chosen option", async (t) => {
  const bundle = buildSync({
    bundle: true,
    write: false,
    jsx: "automatic",
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
        import { useState } from "react";
        import { createRoot } from "react-dom/client";
        import { CustomSelect } from "./components/custom-select";

        const root = createRoot(document.body);
        window.changes = [];
        window.addEventListener("keydown", event => {
          if (event.key === "Escape") window.changes.push("parent Escape");
        });
        function Sample({ labels, disabled }) {
          const [value, setValue] = useState("Beta");
          return <>
            <button>Before</button>
            <CustomSelect options={labels.map(label => ({ label, value: label }))} disabled={disabled}
              value={value} placeholder="Choose" ariaLabel="Sample"
              onChange={choice => { window.changes.push(choice); setValue(choice); }} />
            <button>After</button>
          </>;
        }
        window.renderSelect = (labels, disabled = false) => root.render(<Sample labels={labels} disabled={disabled} />);
        window.renderSelect(["Alpha", "Beta", "Gamma"]);
      `
    }
  });
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const combo = page.getByRole("combobox");
  const options = page.getByRole("option");
  const press = (key) => page.keyboard.press(key);

  async function checkActive(label) {
    assert.equal(await combo.evaluate(el => el === document.activeElement), true);
    const id = await combo.getAttribute("aria-activedescendant");
    assert.ok(id);
    assert.equal(await page.getByRole("option", { name: label }).getAttribute("id"), id);
    return id;
  }

  await combo.focus();
  await press("ArrowDown");
  const beta = await checkActive("Beta");
  assert.equal(await combo.getAttribute("aria-controls"), await page.getByRole("listbox").getAttribute("id"));
  assert.deepEqual(await options.evaluateAll(items => items.map(el => el.tabIndex)), [-1, -1, -1]);
  await press("ArrowUp");
  await checkActive("Alpha");
  assert.equal(await page.getByRole("option", { selected: true }).innerText(), "Beta");
  await press("Escape");
  assert.equal(await combo.getAttribute("aria-activedescendant"), null);
  assert.equal(await combo.getAttribute("aria-expanded"), "false");
  assert.deepEqual(await page.evaluate(() => window.changes), []);

  await press("ArrowUp");
  assert.equal(await checkActive("Beta"), beta);
  await press("ArrowDown");
  await checkActive("Gamma");
  await press("Enter");
  assert.equal(await combo.textContent(), "Gamma");
  assert.equal(await combo.getAttribute("aria-expanded"), "false");
  assert.equal(await combo.getAttribute("aria-activedescendant"), null);
  assert.equal(await combo.evaluate(el => el === document.activeElement), true);

  for (const [key, target] of [["Tab", "After"], ["Shift+Tab", "Before"]]) {
    await combo.focus();
    await press("ArrowDown");
    await press(key);
    assert.equal(await page.evaluate(() => document.activeElement.textContent), target);
    assert.equal(await combo.getAttribute("aria-expanded"), "false");
  }
  assert.deepEqual(await page.evaluate(() => window.changes), ["Gamma"]);

  await combo.click();
  const alpha = page.getByRole("option", { name: "Alpha" });
  await alpha.hover();
  await checkActive("Alpha");
  await alpha.click();
  assert.equal(await combo.evaluate(el => el === document.activeElement), true);
  await press("Enter");
  await checkActive("Alpha");
  await page.evaluate(() => window.renderSelect([]));
  await page.getByRole("listbox").waitFor({ state: "detached" });
  for (const key of ["ArrowDown", "ArrowUp", "Enter"]) await press(key);
  assert.equal(await combo.getAttribute("aria-expanded"), "false");
  assert.equal(await combo.getAttribute("aria-activedescendant"), null);

  await page.evaluate(() => window.renderSelect(["Beta"], true));
  await page.locator("button[role=combobox]:disabled").waitFor();
  await combo.click({ force: true });
  assert.equal(await combo.getAttribute("aria-expanded"), "false");
  assert.deepEqual(await page.evaluate(() => window.changes), ["Gamma", "Alpha"]);
  assert.deepEqual(errors, []);
});
