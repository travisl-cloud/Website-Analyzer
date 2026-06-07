// Stage 5 — QA gate. Objective checks on each generated page via Playwright:
//  - accessibility (axe-core; critical violations = hard fail)
//  - responsive (no horizontal overflow at 375px = hard fail)
//  - load time (informational)
// (Full Lighthouse perf scoring is a phase-2 add — it needs a local static
//  server + Chrome debug port; axe + responsive are the reliable hard gates now.)

const fs = require("fs");
const path = require("path");
const { getBrowser } = require("./render");
const { mapLimit } = require("./util");
const { log } = require("./log");

let AxeBuilder;
try {
  AxeBuilder = require("@axe-core/playwright").default;
} catch {
  AxeBuilder = null;
}

function rollup(pageResults) {
  return { pass: !pageResults.some((p) => p.hardFail), pages: pageResults };
}

async function qaPage(htmlPath) {
  const b = await getBrowser();
  const ctx = await b.newContext();
  const page = await ctx.newPage();
  const fileUrl = "file://" + path.resolve(htmlPath);
  const result = {
    file: path.basename(htmlPath),
    hardFail: false,
    axeCritical: 0,
    axeSerious: 0,
    overflow375: false,
    loadMs: null,
    violations: [],
  };
  try {
    const t0 = Date.now();
    await page.goto(fileUrl, { waitUntil: "networkidle", timeout: 30000 });
    result.loadMs = Date.now() - t0;

    await page.setViewportSize({ width: 375, height: 800 });
    await page.waitForTimeout(300);
    result.overflow375 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );

    if (AxeBuilder) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const res = await new AxeBuilder({ page }).analyze();
      result.axeCritical = res.violations.filter((v) => v.impact === "critical").length;
      result.axeSerious = res.violations.filter((v) => v.impact === "serious").length;
      result.violations = res.violations
        .slice(0, 10)
        .map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length }));
    }

    result.hardFail = result.overflow375 || result.axeCritical > 0;
  } catch (e) {
    log.warn(`qa failed for ${result.file}: ${e.message}`);
    result.hardFail = true;
    result.error = e.message;
  } finally {
    await ctx.close();
  }
  log.info(`${result.file}: ${result.hardFail ? "FAIL" : "ok"} (overflow375=${result.overflow375}, axe-critical=${result.axeCritical}, ${result.loadMs}ms)`);
  return result;
}

async function qaAll(siteDir, base) {
  log.step("QA gate: accessibility + responsive + load");
  const files = fs
    .readdirSync(siteDir)
    .filter((f) => f.endsWith(".html"))
    .map((f) => path.join(siteDir, f));
  const results = await mapLimit(files, 3, (f) => qaPage(f));
  const report = rollup(results);
  fs.writeFileSync(path.join(base, "qa-report.json"), JSON.stringify(report, null, 2));
  log.ok(`QA ${report.pass ? "PASSED" : "found issues"} → qa-report.json`);
  return report;
}

module.exports = { rollup, qaPage, qaAll };
