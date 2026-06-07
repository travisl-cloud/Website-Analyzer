const test = require("node:test");
const assert = require("node:assert");
const { buildSummary } = require("../src/summary");

test("buildSummary includes the domain and key sections", () => {
  const md = buildSummary(
    { url: "https://risehiring.com", pages: [{}, {}] },
    { voice: "plain-spoken", pages: [{ slug: "index" }, { slug: "about" }] },
    { pass: true, pages: [{ file: "index.html", hardFail: false, loadMs: 120, overflow375: false, axeCritical: 0 }] }
  );
  assert.match(md, /risehiring\.com/);
  assert.match(md, /What we'd fix/);
  assert.match(md, /QA results/);
  assert.match(md, /PASS/);
});
