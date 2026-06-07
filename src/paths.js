// Path + URL helpers — pure, deterministic, unit-tested.

const path = require("path");

// "https://www.Risehiring.com/about?x=1" -> "risehiring.com"
function domainSlug(url) {
  let s = String(url)
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "");
  s = s.split(/[\/?#]/)[0].toLowerCase();
  return s.replace(/[^a-z0-9.-]/g, "");
}

// "https://example.com/team" -> "team" ; homepage -> "index"
function pageSlug(url) {
  let p = String(url).replace(/^https?:\/\//i, "");
  p = p.split(/[?#]/)[0]; // drop query/hash
  const parts = p.split("/").slice(1).filter(Boolean); // drop the domain
  if (parts.length === 0) return "index";
  return parts.join("-").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

function outDir(url) {
  return path.join(__dirname, "..", "output", domainSlug(url));
}

// The registrable domain (last two labels), so app./careers./www. all count as
// the same site. Imperfect for multi-part TLDs (co.uk) but right for our use.
function registrableDomain(url) {
  let host;
  try {
    host = new URL(url).host.toLowerCase();
  } catch {
    return null;
  }
  const labels = host.split(".").filter(Boolean);
  if (labels.length <= 2) return labels.join(".");
  return labels.slice(-2).join(".");
}

function sameSite(a, b) {
  const da = registrableDomain(a);
  const db = registrableDomain(b);
  return !!da && da === db;
}

// Rank candidate URLs so the page cap keeps the pages that *sell*, not whatever
// the crawler happened to return first. Homepage always wins; shallow paths and
// high-value sections rise; blog/legal/utility pages sink.
const HIGH_VALUE = /(service|solution|product|about|contact|pricing|industr|capabilit|work|team|case|portfolio|hire|talent|staff)/i;
const LOW_VALUE = /(blog|news|press|privacy|terms|cookie|tag|category|author|login|signin|cart|account|sitemap|feed|wp-json|\/20\d\d\/)/i;

function linkScore(url, homepage) {
  if (homepage && url === homepage) return Infinity;
  const slug = pageSlug(url);
  if (slug === "index") return 1000;
  let score = 0;
  const depth = slug.split("-").length; // rough segment count
  score -= depth * 10;
  if (HIGH_VALUE.test(slug)) score += 50;
  if (LOW_VALUE.test(url)) score -= 60;
  return score;
}

function rankLinks(urls, homepage) {
  return [...urls]
    .map((u, i) => ({ u, i, s: linkScore(u, homepage) }))
    .sort((a, b) => b.s - a.s || a.i - b.i) // stable: ties keep original order
    .map((x) => x.u);
}

module.exports = { domainSlug, pageSlug, outDir, registrableDomain, sameSite, rankLinks };
