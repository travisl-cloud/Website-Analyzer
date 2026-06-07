const test = require("node:test");
const assert = require("node:assert");
const { rollup } = require("../src/qa");

test("rollup fails if any page has a hard failure", () => {
  assert.equal(rollup([{ hardFail: false }, { hardFail: true }]).pass, false);
});

test("rollup passes when all clear", () => {
  assert.equal(rollup([{ hardFail: false }, { hardFail: false }]).pass, true);
});

test("rollup keeps the page results", () => {
  const r = rollup([{ hardFail: false, file: "index.html" }]);
  assert.equal(r.pages[0].file, "index.html");
});
