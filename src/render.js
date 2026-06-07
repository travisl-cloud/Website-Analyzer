// Playwright render helper — turns an HTML string into a full-page screenshot.
// Reuses ONE browser instance across the whole run (cost/perf). Powers both the
// critique loop (Stage 4) and the QA gate (Stage 5).

const { chromium } = require("playwright");

let _browser;
async function getBrowser() {
  if (!_browser) _browser = await chromium.launch();
  return _browser;
}

async function renderToScreenshot(html, outPath, width = 1440) {
  const b = await getBrowser();
  const ctx = await b.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  try {
    await page.setContent(html, { waitUntil: "networkidle", timeout: 30000 });
    await page.screenshot({ path: outPath, fullPage: true });
  } finally {
    await ctx.close();
  }
  return outPath;
}

async function closeBrowser() {
  if (_browser) {
    await _browser.close();
    _browser = null;
  }
}

module.exports = { getBrowser, renderToScreenshot, closeBrowser };
