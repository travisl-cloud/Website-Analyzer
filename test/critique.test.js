const test = require("node:test");
const assert = require("node:assert");
const { parseCritique } = require("../src/critique");

test("parseCritique reads defect count, note, and html", () => {
  const text =
    "<!-- CRITIQUE defects=2 | hero had no focal point; cards overflowed -->\n" +
    "<!DOCTYPE html><html><body>fixed</body></html>";
  const r = parseCritique(text);
  assert.equal(r.defects, 2);
  assert.match(r.note, /focal point/);
  assert.ok(r.html.startsWith("<!DOCTYPE html>"));
});

test("parseCritique handles a clean page (defects=0)", () => {
  const r = parseCritique("<!-- CRITIQUE defects=0 | looks good -->\n<!DOCTYPE html><html></html>");
  assert.equal(r.defects, 0);
});

test("parseCritique strips code fences", () => {
  const r = parseCritique("```html\n<!-- CRITIQUE defects=1 -->\n<!DOCTYPE html><body></body>\n```");
  assert.equal(r.defects, 1);
  assert.ok(r.html.includes("<!DOCTYPE html>"));
});
