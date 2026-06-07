const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { renderToScreenshot, closeBrowser } = require("../src/render");

test.after(async () => {
  await closeBrowser();
});

test("renders html to a non-empty png", async () => {
  const out = path.join(os.tmpdir(), "wa-render-test.png");
  await renderToScreenshot("<!doctype html><html><body><h1>hi</h1></body></html>", out, 1440);
  assert.ok(fs.statSync(out).size > 0);
  fs.unlinkSync(out);
});
