// Stage 3 — Generate one HTML page per page, all from the shared design system.
// Wipes stale output from prior runs, retries once on malformed output, and
// generates pages concurrently (bounded) for speed.

const fs = require("fs");
const path = require("path");
const { streamText, readBrain, stripFences } = require("./llm");
const { mapLimit } = require("./util");
const { log } = require("./log");

const CONCURRENCY = 3;

async function generatePage(ds, page, base) {
  const system = readBrain(
    "prompts/generator-system.md",
    "design-directions.md",
    "design-system.md",
    "refactoring-ui.md",
    "atomic-design.md",
    "conversion-copy.md",
    "forbidden-patterns.md"
  );
  const user =
    `DESIGN SYSTEM (shared by every page — use its colors/fonts/scale/components, do not invent new ones):\n` +
    `${JSON.stringify(ds, null, 2)}\n\n` +
    `BUILD THIS PAGE:\n${JSON.stringify(page, null, 2)}\n\n` +
    `NAV (build identically on every page; link each slug to <slug>.html, home slug "index" -> index.html):\n` +
    `${JSON.stringify(ds.nav || [], null, 2)}\n\n` +
    `Output ONLY the complete HTML document, starting with <!DOCTYPE html>.`;

  let html = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    html = stripFences(await streamText({ system, messages: [{ role: "user", content: user }], maxTokens: 32000 }));
    if (/<!DOCTYPE html>/i.test(html) && /<\/body>/i.test(html)) break;
    if (attempt === 2) log.warn(`page ${page.slug}: output looks malformed (missing doctype/body) — saving anyway`);
  }

  const siteDir = path.join(base, "site");
  fs.mkdirSync(siteDir, { recursive: true });
  const file = path.join(siteDir, `${page.slug}.html`); // home slug is "index" -> index.html
  fs.writeFileSync(file, html);
  log.ok(`generated ${path.basename(file)}`);
  return file;
}

async function generateAll(ds, base) {
  const siteDir = path.join(base, "site");
  fs.rmSync(siteDir, { recursive: true, force: true }); // clear stale pages from prior runs
  fs.mkdirSync(siteDir, { recursive: true });

  log.step(`Generate: ${ds.pages.length} page(s), ${CONCURRENCY} at a time`);
  const results = await mapLimit(ds.pages, CONCURRENCY, async (page) => {
    try {
      return await generatePage(ds, page, base);
    } catch (e) {
      log.warn(`generate failed for ${page.slug}: ${e.message}`);
      return null;
    }
  });
  return results.filter(Boolean);
}

module.exports = { generatePage, generateAll };
