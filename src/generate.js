// Stage 3 — Generate one HTML page per page, all from the shared design system.

const fs = require("fs");
const path = require("path");
const { streamText, readBrain, stripFences } = require("./llm");
const { log } = require("./log");

async function generatePage(ds, page, base) {
  const system = readBrain(
    "prompts/generator-system.md",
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

  let html = await streamText({ system, messages: [{ role: "user", content: user }], maxTokens: 32000 });
  html = stripFences(html);
  if (!/<!DOCTYPE html>/i.test(html)) log.warn(`page ${page.slug}: output didn't start with <!DOCTYPE html>`);

  const siteDir = path.join(base, "site");
  fs.mkdirSync(siteDir, { recursive: true });
  const file = path.join(siteDir, `${page.slug}.html`); // home slug is "index" -> index.html
  fs.writeFileSync(file, html);
  log.ok(`generated ${path.basename(file)}`);
  return file;
}

async function generateAll(ds, base) {
  log.step(`Generate: ${ds.pages.length} page(s)`);
  const files = [];
  for (const page of ds.pages) {
    try {
      files.push(await generatePage(ds, page, base));
    } catch (e) {
      log.warn(`generate failed for ${page.slug}: ${e.message}`);
    }
  }
  return files;
}

module.exports = { generatePage, generateAll };
