// Stage 4.5 — Freeze. Makes each delivered page work OFFLINE (inlines the
// compiled Tailwind CSS and drops the CDN <script>) and repairs any internal
// link that points to a page that didn't get generated. Runs after critique,
// before QA, so QA tests the actual file the prospect will see.
//
// The two transforms (inlineTailwind, repairLinks) are pure strings -> string
// and unit-tested. The Playwright part just collects the compiled CSS.

const fs = require("fs");
const path = require("path");
const { getBrowser } = require("./render");
const { log } = require("./log");

// Remove the Tailwind CDN script (+ any inline tailwind.config script that would
// throw once the CDN is gone) and inline the compiled CSS into <head>.
function inlineTailwind(html, css) {
  let out = html
    .replace(/<script\b[^>]*\bsrc=["'][^"']*tailwindcss[^"']*["'][^>]*>\s*<\/script>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?tailwind\.config[\s\S]*?<\/script>/gi, "");
  const styleTag = `<style data-frozen-tailwind>\n${css}\n</style>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${styleTag}\n</head>`);
  else out = `${styleTag}\n${out}`;
  return out;
}

// Rewrite internal links to pages that don't exist (dead nav) to "#" so the
// demo never shows a "file not found".
function repairLinks(html, existing) {
  return html.replace(/href=("|')([^"']+)\1/gi, (m, q, href) => {
    if (/^(https?:|mailto:|tel:|#|\/\/|data:)/i.test(href)) return m; // external / anchors
    const file = href.split(/[?#]/)[0].replace(/^\.\//, "");
    if (!file.endsWith(".html")) return m; // not an internal page link
    if (existing.has(file)) return m; // target exists — fine
    return `href=${q}#${q} data-deadlink=${q}${file}${q}`;
  });
}

async function freezePage(htmlPath, existing) {
  const original = fs.readFileSync(htmlPath, "utf8");
  const name = path.basename(htmlPath);
  let css = "";
  try {
    const b = await getBrowser();
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.setContent(original, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(400); // let the Play CDN finish compiling
    css = await page.evaluate(() => {
      let out = "";
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) out += rule.cssText + "\n";
        } catch {
          /* cross-origin sheet — skip */
        }
      }
      return out;
    });
    await ctx.close();
  } catch (e) {
    log.warn(`freeze render failed for ${name}: ${e.message} — leaving CDN version`);
  }

  let out = original;
  if (css && css.length > 500) out = inlineTailwind(original, css);
  else log.warn(`${name}: couldn't capture compiled CSS — page stays on the CDN (needs internet)`);
  out = repairLinks(out, existing);
  fs.writeFileSync(htmlPath, out);
}

async function freezeAll(siteDir) {
  log.step("Freeze: inline styles (offline) + repair dead links");
  const files = fs.readdirSync(siteDir).filter((f) => f.endsWith(".html"));
  const existing = new Set(files);
  for (const f of files) {
    try {
      await freezePage(path.join(siteDir, f), existing);
      log.ok(`${f} frozen`);
    } catch (e) {
      log.warn(`freeze failed ${f}: ${e.message}`);
    }
  }
}

module.exports = { inlineTailwind, repairLinks, freezePage, freezeAll };
