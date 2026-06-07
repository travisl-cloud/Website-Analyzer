// Stage 4 — Visual self-critique loop. Render the page, screenshot it, ask the
// model (vision) to score it against the rubric and fix the specific defects.
// Capped at 2 passes per page. This is the v0/Lovable quality multiplier.

const fs = require("fs");
const path = require("path");
const { client, readBrain, parseJSONLoose } = require("./llm");
const cfg = require("./config");
const { renderToScreenshot } = require("./render");
const { log } = require("./log");

async function critiquePage(htmlPath, maxPasses = 2) {
  const system = readBrain("prompts/critique-system.md", "quality-rubric.md", "refactoring-ui.md");
  const name = path.basename(htmlPath);

  for (let pass = 1; pass <= maxPasses; pass++) {
    const html = fs.readFileSync(htmlPath, "utf8");
    const shot = htmlPath.replace(/\.html$/, `.critique-${pass}.png`);
    try {
      await renderToScreenshot(html, shot, 1440);
    } catch (e) {
      log.warn(`render failed for ${name}: ${e.message}`);
      return;
    }
    const b64 = fs.readFileSync(shot).toString("base64");

    let result;
    try {
      const msg = await client().messages.create({
        model: cfg.MODEL,
        max_tokens: 32000,
        system,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/png", data: b64 } },
              { type: "text", text: `Current HTML of this page:\n\n${html}` },
            ],
          },
        ],
      });
      const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
      result = parseJSONLoose(text);
    } catch (e) {
      log.warn(`critique parse/call failed (${name} pass ${pass}): ${e.message}`);
      try { fs.unlinkSync(shot); } catch {}
      return;
    }
    try { fs.unlinkSync(shot); } catch {}

    const defects = result.defects || [];
    if (defects.length && result.html && /<!DOCTYPE html>/i.test(result.html)) {
      fs.writeFileSync(htmlPath, result.html);
      log.info(`${name} pass ${pass}: fixed ${defects.length} defect(s)`);
    } else {
      log.ok(`${name} passed critique (pass ${pass})`);
      return;
    }
  }
  log.info(`${name}: reached max critique passes`);
}

async function critiqueAll(files) {
  log.step(`Critique: ${files.length} page(s)`);
  for (const f of files) {
    try {
      await critiquePage(f);
    } catch (e) {
      log.warn(`critique error ${path.basename(f)}: ${e.message}`);
    }
  }
}

module.exports = { critiquePage, critiqueAll };
