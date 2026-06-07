// run.js — runs the whole pipeline in one shot.
// Usage:  node run.js https://risehiring.com

const { analyze } = require("./analyze");
const { generate } = require("./generate");

async function run(url) {
  console.log("\n========================================");
  console.log("  WEBSITE ANALYZER AGENT");
  console.log("========================================");

  const blueprint = await analyze(url);
  const outPath = await generate(blueprint);

  console.log("========================================");
  console.log("  DONE. Show this to your prospect:");
  console.log("  " + outPath);
  console.log("========================================\n");
}

if (require.main === module) {
  const url = process.argv[2];
  if (!url) {
    console.error("\nUsage: node run.js https://risehiring.com\n");
    process.exit(1);
  }
  run(url).catch((e) => { console.error(`\n✗ ${e.message}\n`); process.exit(1); });
}

module.exports = { run };
