// analyze.js — STEP 1: Site Analyzer
// Fetches a live URL, parses the HTML, and extracts a structured "blueprint"
// of the site: what's there, how it's built, what it looks like.
// No API key needed for this step. Pure parsing.

const cheerio = require("cheerio");
const fs = require("fs");
const path = require("path");

async function analyze(url) {
  if (!url) throw new Error("No URL given. Usage: node analyze.js https://example.com");
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;

  console.log(`\n[1/2] ANALYZER  →  fetching ${url}`);

  let html;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; RiseSiteAnalyzer/1.0)" },
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`Site returned HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    throw new Error(`Couldn't fetch the site: ${err.message}`);
  }

  const $ = cheerio.load(html);

  // --- Core identity ---
  const blueprint = {
    url,
    fetchedAt: new Date().toISOString(),
    title: clean($("title").first().text()),
    metaDescription: $('meta[name="description"]').attr("content") || "",
    favicon: $('link[rel*="icon"]').attr("href") || "",
    headings: { h1: [], h2: [], h3: [] },
    nav: [],
    ctas: [],
    images: [],
    colors: [],
    fonts: [],
    socialLinks: [],
    structure: {},
    wordCount: 0,
    platformGuess: guessPlatform($, html),
  };

  // --- Headings (the content skeleton) ---
  $("h1").each((_, el) => blueprint.headings.h1.push(clean($(el).text())));
  $("h2").each((_, el) => blueprint.headings.h2.push(clean($(el).text())));
  $("h3").each((_, el) => blueprint.headings.h3.push(clean($(el).text())));
  blueprint.headings.h1 = dedupe(blueprint.headings.h1).filter(Boolean);
  blueprint.headings.h2 = dedupe(blueprint.headings.h2).filter(Boolean).slice(0, 25);
  blueprint.headings.h3 = dedupe(blueprint.headings.h3).filter(Boolean).slice(0, 25);

  // --- Navigation ---
  $("nav a, header a").each((_, el) => {
    const text = clean($(el).text());
    if (text && text.length < 40) blueprint.nav.push(text);
  });
  blueprint.nav = dedupe(blueprint.nav).slice(0, 15);

  // --- Calls to action (buttons + button-like links) ---
  $('button, a[class*="btn"], a[class*="button"], a[class*="cta"], [role="button"]').each((_, el) => {
    const text = clean($(el).text());
    if (text && text.length < 50) {
      blueprint.ctas.push({ text, href: $(el).attr("href") || null });
    }
  });
  blueprint.ctas = dedupeBy(blueprint.ctas, (c) => c.text).slice(0, 12);

  // --- Images ---
  $("img").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src");
    const alt = clean($(el).attr("alt") || "");
    if (src && !src.startsWith("data:")) {
      blueprint.images.push({ src: absolutize(src, url), alt });
    }
  });
  blueprint.images = blueprint.images.slice(0, 15);

  // --- Colors (pulled from inline styles + <style> blocks) ---
  const colorSet = new Set();
  const styleText = $("style").text() + " " + ($("[style]").map((_, el) => $(el).attr("style")).get().join(" "));
  const hexes = styleText.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  const rgbs = styleText.match(/rgba?\([^)]+\)/g) || [];
  [...hexes, ...rgbs].forEach((c) => colorSet.add(c.toLowerCase()));
  blueprint.colors = [...colorSet].slice(0, 15);

  // --- Fonts ---
  const fontMatches = styleText.match(/font-family\s*:\s*([^;}"']+)/gi) || [];
  const fontSet = new Set();
  fontMatches.forEach((m) => {
    const fam = m.split(":")[1].trim().split(",")[0].replace(/['"]/g, "");
    if (fam) fontSet.add(fam);
  });
  $('link[href*="fonts.googleapis"]').each((_, el) => {
    const href = $(el).attr("href") || "";
    const fam = (href.match(/family=([^:&]+)/) || [])[1];
    if (fam) fontSet.add(decodeURIComponent(fam).replace(/\+/g, " "));
  });
  blueprint.fonts = [...fontSet].slice(0, 8);

  // --- Social links ---
  $('a[href*="facebook"], a[href*="linkedin"], a[href*="instagram"], a[href*="twitter"], a[href*="x.com"], a[href*="youtube"]').each((_, el) => {
    const href = $(el).attr("href");
    if (href) blueprint.socialLinks.push(href);
  });
  blueprint.socialLinks = dedupe(blueprint.socialLinks).slice(0, 8);

  // --- Structural flags (what the page has / is missing) ---
  blueprint.structure = {
    hasNav: $("nav").length > 0,
    hasHeader: $("header").length > 0,
    hasFooter: $("footer").length > 0,
    hasHeroLike: $('[class*="hero"], [id*="hero"]').length > 0,
    hasForm: $("form").length > 0,
    hasTestimonials: /testimonial|review|client said|what our/i.test(html),
    sectionCount: $("section").length,
    isMobileFriendly: $('meta[name="viewport"]').length > 0,
  };

  blueprint.wordCount = clean($("body").text()).split(/\s+/).filter(Boolean).length;

  // --- Save it ---
  const outPath = path.join(__dirname, "output", "blueprint.json");
  fs.writeFileSync(outPath, JSON.stringify(blueprint, null, 2));

  console.log(`      ✓ ${blueprint.headings.h2.length} sections, ${blueprint.ctas.length} CTAs, ${blueprint.images.length} images`);
  console.log(`      ✓ platform looks like: ${blueprint.platformGuess}`);
  console.log(`      ✓ blueprint saved → output/blueprint.json`);

  return blueprint;
}

// --- helpers ---
function clean(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function dedupe(arr) { return [...new Set(arr)]; }
function dedupeBy(arr, keyFn) {
  const seen = new Set();
  return arr.filter((x) => { const k = keyFn(x); if (seen.has(k)) return false; seen.add(k); return true; });
}
function absolutize(src, base) {
  try { return new URL(src, base).href; } catch { return src; }
}
function guessPlatform($, html) {
  if (/wp-content|wordpress/i.test(html)) return "WordPress";
  if (/wix\.com|wixstatic/i.test(html)) return "Wix";
  if (/squarespace/i.test(html)) return "Squarespace";
  if (/shopify/i.test(html)) return "Shopify";
  if (/webflow/i.test(html)) return "Webflow";
  if ($('meta[name="generator"]').attr("content")) return $('meta[name="generator"]').attr("content");
  return "unknown / custom";
}

module.exports = { analyze };

// Allow running directly: node analyze.js https://risehiring.com
if (require.main === module) {
  analyze(process.argv[2])
    .then(() => console.log("\nDone.\n"))
    .catch((e) => { console.error(`\n✗ ${e.message}\n`); process.exit(1); });
}
