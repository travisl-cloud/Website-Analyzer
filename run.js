// run.js — the full-site recreation pipeline, end to end.
// Usage:  node run.js https://example.com
//
// Stages: capture (Firecrawl) -> extract design system -> generate pages ->
// visual critique loop -> QA gate -> demo summary.

const path = require("path");
const fs = require("fs");
const { capture } = require("./src/capture");
const { extractDesignSystem } = require("./src/designSystem");
const { generateAll } = require("./src/generate");
const { critiqueAll } = require("./src/critique");
const { qaAll } = require("./src/qa");
const { buildSummary } = require("./src/summary");
const { closeBrowser } = require("./src/render");

async function run(url) {
  console.log("\n========================================");
  console.log("  WEBSITE RECREATION AGENT (full site)");
  console.log("========================================");

  const cap = await capture(url);
  if (!cap.pages.length) throw new Error("captured 0 pages — check the URL and your FIRECRAWL_API_KEY");

  const ds = await extractDesignSystem(cap);
  const files = await generateAll(ds, cap.base);
  if (!files.length) throw new Error("generated 0 pages — check your ANTHROPIC_API_KEY");

  await critiqueAll(files);

  const siteDir = path.join(cap.base, "site");
  const qa = await qaAll(siteDir, cap.base);

  fs.writeFileSync(path.join(cap.base, "summary.md"), buildSummary(cap, ds, qa));
  await closeBrowser();

  console.log("\n========================================");
  console.log("  DONE. Show this to your prospect:");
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
