const test = require("node:test");
const assert = require("node:assert");
const { domainSlug, pageSlug, outDir } = require("../src/paths");

test("domainSlug strips protocol, www, path, and unsafe chars", () => {
  assert.equal(domainSlug("https://www.risehiring.com/"), "risehiring.com");
  assert.equal(domainSlug("http://Foo.Bar/baz?q=1"), "foo.bar");
  assert.equal(domainSlug("risehiring.com"), "risehiring.com");
});

test("pageSlug maps homepage to index and paths to slugs", () => {
  assert.equal(pageSlug("https://risehiring.com/"), "index");
  assert.equal(pageSlug("https://risehiring.com"), "index");
  assert.equal(pageSlug("https://risehiring.com/about"), "about");
  assert.equal(pageSlug("https://risehiring.com/our-team/leadership"), "our-team-leadership");
});

test("outDir nests under output/<slug>", () => {
  assert.ok(outDir("https://risehiring.com").endsWith("/output/risehiring.com"));
});
