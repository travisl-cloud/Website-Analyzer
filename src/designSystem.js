// Stage 2 — Extract ONE design system from the whole capture (Atomic Design).
// This shared system is what makes every generated page cohere.

const fs = require("fs");
const path = require("path");
const { streamText, readBrain, parseJSONLoose } = require("./llm");
const { log } = require("./log");

const REQUIRED = ["colors", "type", "spacing", "components", "voice", "pages"];

function validateDesignSystem(obj) {
  if (!obj || typeof obj !== "object") throw new Error("design system is not an object");
  for (const k of REQUIRED) {
    if (!(k in obj)) throw new Error(`design system missing "${k}"`);
  }
  if (!Array.isArray(obj.pages) || obj.pages.length === 0) {
    throw new Error("design system has no pages");
  }
  return obj;
}

async function extractDesignSystem(capture) {
  const system = readBrain("prompts/extract-system.md", "atomic-design.md", "refactoring-ui.md");
  const pagesText = capture.pages
    .map((p) => `### PAGE slug=${p.slug} title=${p.title} url=${p.url}\n${(p.markdown || "").slice(0, 4000)}`)
    .join("\n\n");
  const user =
    `Here are the captured pages of the site. Produce the design-system JSON.\n\n` +
    `PAGE SLUGS (use these exactly in pages[].slug and nav[].slug): ${capture.pages.map((p) => p.slug).join(", ")}\n\n` +
    pagesText;

  log.step("Extract: distilling one design system");
  let obj;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const text = await streamText({ system, messages: [{ role: "user", content: user }], maxTokens: 8000 });
    try {
      obj = validateDesignSystem(parseJSONLoose(text));
      break;
    } catch (e) {
      log.warn(`extract parse/validate failed (attempt ${attempt}): ${e.message}`);
      if (attempt === 2) throw e;
    }
  }

  fs.writeFileSync(path.join(capture.base, "design-system.json"), JSON.stringify(obj, null, 2));
  log.ok(`design system: ${obj.pages.length} page(s), primary ${obj.colors && obj.colors.primary}`);
  return obj;
}

module.exports = { validateDesignSystem, extractDesignSystem };
