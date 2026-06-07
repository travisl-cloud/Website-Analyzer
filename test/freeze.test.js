const test = require("node:test");
const assert = require("node:assert");
const { inlineTailwind, repairLinks } = require("../src/freeze");

test("inlineTailwind removes the CDN script and injects compiled CSS", () => {
  const html =
    '<!DOCTYPE html><html><head><script src="https://cdn.tailwindcss.com"></script></head><body>hi</body></html>';
  const out = inlineTailwind(html, ".text-xl{font-size:1.25rem}");
  assert.ok(!/cdn\.tailwindcss\.com/.test(out), "CDN script should be gone");
  assert.ok(/<style data-frozen-tailwind>/.test(out), "compiled style should be injected");
  assert.ok(/font-size:1\.25rem/.test(out), "CSS should be present");
});

test("inlineTailwind strips an inline tailwind.config script", () => {
  const html =
    '<!DOCTYPE html><head><script>tailwind.config = { theme: {} }</script></head><body></body>';
  const out = inlineTailwind(html, ".a{}");
  assert.ok(!/tailwind\.config/.test(out));
});

test("repairLinks neutralizes links to missing pages, keeps valid + external", () => {
  const existing = new Set(["index.html", "about.html"]);
  const html =
    '<a href="about.html">About</a><a href="services.html">Services</a>' +
    '<a href="https://google.com">ext</a><a href="#top">top</a>';
  const out = repairLinks(html, existing);
  assert.ok(/href="about\.html"/.test(out), "valid internal link kept");
  assert.ok(/data-deadlink="services\.html"/.test(out), "dead link flagged");
  assert.ok(!/href="services\.html"/.test(out), "dead link href removed");
  assert.ok(/href="https:\/\/google\.com"/.test(out), "external link untouched");
  assert.ok(/href="#top"/.test(out), "anchor untouched");
});
