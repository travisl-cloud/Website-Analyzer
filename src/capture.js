// Stage 1 — Capture. Crawls the whole site with Firecrawl (renders JavaScript),
// saves per-page content + screenshots, respects the page cap. Read-only:
// never logs into or modifies the target site.

const Firecrawl = require("@mendable/firecrawl-js").default;
const fs = require("fs");
const path = require("path");
const cfg = require("./config");
const { log } = require("./log");
const { outDir, pageSlug } = require("./paths");

function host(u) {
  try {
    return new URL(u).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}
function sameDomain(a, b) {
  const ha = host(a);
  const hb = host(b);
  return !!ha && ha === hb;
}

async function saveShot(shot, file) {
  try {
    if (!shot) return null;
    if (typeof shot === "string" && shot.startsWith("data:")) {
      fs.writeFileSync(file, Buffer.from(shot.split(",")[1], "base64"));
      return file;
    }
    if (typeof shot === "string" && /^https?:\/\//.test(shot)) {
      const r = await fetch(shot);
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      return file;
    }
    return null;
  } catch {
    return null;
  }
}

async function capture(url) {
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  const app = new Firecrawl({ apiKey: cfg.firecrawlKey() });

  log.step(`Capture: mapping ${url}`);
  let links = [];
  try {
    const m = await app.mapUrl(url, { limit: 100 });
    const raw = (m && m.links) || [];
    links = raw.map((x) => (typeof x === "string" ? x : x && x.url)).filter(Boolean);
  } catch (e) {
    log.warn(`map failed (${e.message}) — falling back to homepage only`);
  }

  links = [url, ...links].filter((u) => sameDomain(u, url));
  links = [...new Set(links)];
  const total = links.length;
  if (links.length > cfg.PAGE_CAP) {
    log.warn(`found ${total} pages; capping at ${cfg.PAGE_CAP} (dropping ${total - cfg.PAGE_CAP})`);
    links = links.slice(0, cfg.PAGE_CAP);
  }
  log.ok(`capturing ${links.length} page(s)`);

  const base = outDir(url);
  const capDir = path.join(base, "capture");
  fs.mkdirSync(capDir, { recursive: true });

  const pages = [];
  for (let i = 0; i < links.length; i++) {
    const u = links[i];
    const slug = pageSlug(u);
    log.info(`(${i + 1}/${links.length}) ${u}`);
    try {
      const res = await app.scrapeUrl(u, {
        formats: ["markdown", "html", "links", "screenshot"],
      });
      const data = res.data || res; // v2 wraps in .data, v1 does not
      const dir = path.join(capDir, `${String(i + 1).padStart(2, "0")}-${slug}`);
      fs.mkdirSync(dir, { recursive: true });
      if (data.markdown) fs.writeFileSync(path.join(dir, "content.md"), data.markdown);
      if (data.html) fs.writeFileSync(path.join(dir, "raw.html"), data.html);
      const shot = await saveShot(data.screenshot, path.join(dir, "screenshot.png"));
      pages.push({
        url: u,
        slug,
        title: (data.metadata && data.metadata.title) || slug,
        markdown: data.markdown || "",
        screenshotPath: shot,
      });
    } catch (e) {
      log.warn(`scrape failed for ${u}: ${e.message}`);
    }
  }

  const nav = pages.map((p) => ({ label: p.title, slug: p.slug }));
  fs.writeFileSync(
    path.join(capDir, "site-map.json"),
    JSON.stringify(
      { url, found: total, captured: pages.length, pages: pages.map((p) => ({ url: p.url, slug: p.slug, title: p.title })) },
      null,
      2
    )
  );
  log.ok(`captured ${pages.length} page(s) → ${capDir}`);
  return { url, base, pages, nav };
}

module.exports = { capture };
