const test = require("node:test");
const assert = require("node:assert");
const { domainSlug, pageSlug, outDir, registrableDomain, sameSite, rankLinks } = require("../src/paths");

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

test("registrableDomain collapses subdomains", () => {
  assert.equal(registrableDomain("https://careers.risehiring.com/jobs"), "risehiring.com");
  assert.equal(registrableDomain("https://www.risehiring.com"), "risehiring.com");
});

test("sameSite treats subdomains as the same site, rejects others", () => {
  assert.equal(sameSite("https://risehiring.com", "https://app.risehiring.com/x"), true);
  assert.equal(sameSite("https://risehiring.com", "https://facebook.com/risehiring"), false);
});

test("rankLinks puts homepage first and high-value pages above blog/legal", () => {
  const home = "https://risehiring.com/";
  const ranked = rankLinks(
    [
      "https://risehiring.com/blog/2024/some-post",
      "https://risehiring.com/privacy",
      "https://risehiring.com/services",
      home,
      "https://risehiring.com/about",
    ],
    home
  );
  assert.equal(ranked[0], home);
  // services + about should both outrank the blog post and privacy page
  assert.ok(ranked.indexOf("https://risehiring.com/services") < ranked.indexOf("https://risehiring.com/blog/2024/some-post"));
  assert.ok(ranked.indexOf("https://risehiring.com/about") < ranked.indexOf("https://risehiring.com/privacy"));
});
