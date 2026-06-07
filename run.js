// run.js — the full-site recreation pipeline, end to end.
// Usage:  node run.js https://example.com
//   DRY_RUN=1 node run.js https://example.com   (capture + design system only)
//
// Stages: capture (Firecrawl) -> extract design system -> [generate pages ->
// visual critique loop -> freeze offline + repair links -> QA gate -> summary].

const path = require("path");
const fs = require("fs");
const cfg = require("./src/config");
const { capture } = require("./src/capture");
const { extractDesignSystem } = require("./src/designSystem");
const { generateAll } = require("./src/generate");
const { critiqueAll } = require("./src/critique");
const { freezeAll } = require("./src/freeze");
const { qaAll } = require("./src/qa");
const { buildSummary } = require("./src/summary");
const { closeBrowser } = require("./src/render");
const { log } = require("./src/log");

async function run(url) {
  console.log("\n========================================");
  console.log("  WEBSITE RECREATION AGENT (full site)");
  console.log("========================================");

  const cap = await capture(url);
  if (!cap.pages.length) throw new Error("captured 0 pages — check the URL and your FIRECRAWL_API_KEY");

  const ds = await extractDesignSystem(cap);

  if (cfg.DRY_RUN) {
    log.ok(`DRY_RUN: stopped after design system. Preview it at ${path.join(cap.base, "design-system.json")}`);
    log.info("Remove DRY_RUN to generate the site.");
    await closeBrowser();
    return;
  }

  // Cost note — so a big run is never a surprise on the API bill.
  log.info(
    `Cost note: ~${ds.pages.length} generation + up to ${ds.pages.length * 2} critique calls on ${cfg.MODEL}. ` +
      `This uses API credits. (Tip: DRY_RUN=1 previews pages/brand for free; PAGE_CAP caps page count.)`
  );

  const files = await generateAll(ds, cap.base);
  if (!files.length) throw new Error("generated 0 pages — check your ANTHROPIC_API_KEY");

  await critiqueAll(files);

  const siteDir = path.join(cap.base, "site");
  await freezeAll(siteDir); // make pages work offline + repair dead links
  const qa = await qaAll(siteDir, cap.base);

  fs.writeFileSync(path.join(cap.base, "summary.md"), buildSummary(cap, ds, qa));
  await closeBrowser();

  console.log("\n========================================");
  console.log("  DONE. Show this to your prospect (works offline):");
  console.log("  " + path.join(siteDir, "index.html"));
  console.log("  Summary: " + path.join(cap.base, "summary.md"));
  console.log("========================================\n");
}

if (require.main === module) {
  const url = process.argv[2];
  if (!url) {
    console.error("\nUsage: node run.js https://example.com\n");
    process.exit(1);
  }
  run(url).catch(async (e) => {
    console.error(`\n✗ ${e.message}\n`);
    await closeBrowser().catch(() => {});
    process.exit(1);
  });
}

module.exports = { run };
