// generate.js — STEP 2: Redesign Generator
// Takes the blueprint from step 1 and asks Claude to produce a modern, single-file
// HTML redesign (Tailwind via CDN, no build step). Output opens in any browser —
// perfect for walking into a meeting and showing "here's what your site could look like."
//
// Requires ANTHROPIC_API_KEY in .env

require("dotenv").config();
const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const path = require("path");

// Swap to "claude-opus-4-8" for higher-quality output (slower, costs more).
const MODEL = process.env.GENERATOR_MODEL || "claude-sonnet-4-6";

async function generate(blueprint) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is missing. Add it to your .env file.");
  }
  if (!blueprint) {
    const bpPath = path.join(__dirname, "output", "blueprint.json");
    if (!fs.existsSync(bpPath)) throw new Error("No blueprint found. Run analyze first.");
    blueprint = JSON.parse(fs.readFileSync(bpPath, "utf8"));
  }

  console.log(`\n[2/2] GENERATOR →  designing a modern version (model: ${MODEL})`);

  const systemPrompt = fs.readFileSync(
    path.join(__dirname, "brain", "prompts", "generator-system.md"),
    "utf8"
  );
  const designSystem = fs.readFileSync(
    path.join(__dirname, "brain", "design-system.md"),
    "utf8"
  );

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const userPrompt = `Here is the analysis of the current website. Redesign it.

DESIGN SYSTEM TO FOLLOW:
${designSystem}

CURRENT SITE BLUEPRINT (JSON):
${JSON.stringify(blueprint, null, 2)}

Output ONLY the complete HTML document. Start with <!DOCTYPE html>. No explanation before or after.`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  let htmlOut = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  // Strip accidental code fences if the model added them
  htmlOut = htmlOut.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();

  if (!/<!DOCTYPE html>/i.test(htmlOut)) {
    console.warn("      ⚠ Output didn't start with <!DOCTYPE html>. Saving anyway — check it.");
  }

  const safeName =
    (blueprint.url || "site").replace(/^https?:\/\//, "").replace(/[^\w.-]/g, "_").slice(0, 40);
  const outPath = path.join(__dirname, "output", `redesign-${safeName}.html`);
  fs.writeFileSync(outPath, htmlOut);

  console.log(`      ✓ redesign saved → output/redesign-${safeName}.html`);
  console.log(`\n   OPEN IT: double-click that file, or run:`);
  console.log(`   open "output/redesign-${safeName}.html"   (Mac)\n`);

  return outPath;
}

module.exports = { generate };

if (require.main === module) {
  generate()
    .then(() => console.log("Done.\n"))
    .catch((e) => { console.error(`\n✗ ${e.message}\n`); process.exit(1); });
}
