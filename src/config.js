// Central config + environment access. Throws clear, human-readable errors
// when a required key is missing (so the agent never fails cryptically deep
// inside an API call).

require("dotenv").config();

const MODEL = process.env.GENERATOR_MODEL || "claude-opus-4-8";
const PAGE_CAP = Math.max(1, parseInt(process.env.PAGE_CAP || "12", 10));

function anthropicKey() {
  const k = process.env.ANTHROPIC_API_KEY;
  if (!k || k.includes("your-key-here")) {
    throw new Error(
      "ANTHROPIC_API_KEY is missing. Copy .env.example to .env and paste your real key (console.anthropic.com)."
    );
  }
  return k;
}

function firecrawlKey() {
  const k = process.env.FIRECRAWL_API_KEY;
  if (!k || k.includes("your-key-here")) {
    throw new Error(
      "FIRECRAWL_API_KEY is missing. Copy .env.example to .env and paste your real key (firecrawl.dev)."
    );
  }
  return k;
}

module.exports = { MODEL, PAGE_CAP, anthropicKey, firecrawlKey };
