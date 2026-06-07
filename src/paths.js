// Path helpers — where each run's artifacts live on disk.
// Pure, deterministic, unit-tested.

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

module.exports = { domainSlug, pageSlug, outDir };
