// Stage 4 — Visual self-critique loop. Render the page, screenshot it, ask the
// model (vision) to score it against the rubric and return a corrected HTML
// document (raw HTML + a leading <!-- CRITIQUE --> comment; NOT JSON, which is
// fragile when a whole document is embedded in it). Capped at 2 passes/page.
//
// Safety: backs up the pre-critique page once, and only accepts a revision that
// looks complete (has </body> and isn't drastically shorter) — a bad pass can
// never silently truncate or break the page that goes in front of a prospect.

const fs = require("fs");
const path = require("path");
const { client, readBrain, stripFences } = require("./llm");
const cfg = require("./config");
const { renderToScreenshot } = require("./render");
const { log } = require("./log");

// Pure parser — split the model's response into { defects, html, note }.
function parseCritique(text) {
  const s = stripFences(text);
  const m = s.match(/<!--\s*CRITIQUE\s+defects=(\d+)([^>]*)-->/i);
  const defects = m ? parseInt(m[1], 10) : null;
  const note = m ? m[2].replace(/^\s*\|\s*/, "").trim() : "";
  const idx = s.search(/<!DOCTYPE html>|<html[\s>]/i);
  const html = idx >= 0 ? s.slice(idx) : null;
  return { defects, html, note };
}

async function critiquePage(htmlPath, maxPasses = 2) {
  const system = readBrain("prompts/critique-system.md", "quality-rubric.md", "refactoring-ui.md");
  const name = path.basename(htmlPath);
  let backedUp = false;

  for (let pass = 1; pass <= maxPasses; pass++) {
    const current = fs.readFileSync(htmlPath, "utf8");
    const shot = htmlPath.replace(/\.html$/, `.critique-${pass}.png`);
    try {
      await renderToScreenshot(current, shot, 1440);
    } catch (e) {
      log.warn(`render failed for ${name}: ${e.message}`);
      return;
    }
    const b64 = fs.readFileSync(shot).toString("base64");

    let parsed;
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
              { type: "text", text: `Current HTML of this page:\n\n${current}` },
            ],
          },
        ],
      });
      const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
      parsed = parseCritique(text);
    } catch (e) {
      log.warn(`critique call failed (${name} pass ${pass}): ${e.message}`);
      try { fs.unlinkSync(shot); } catch {}
      return;
    }
    try { fs.unlinkSync(shot); } catch {}

    if (parsed.defects === 0) {
      log.ok(`${name} passed critique (pass ${pass})`);
      return;
    }

    // Guard: never accept a truncated/incomplete revision.
    const looksComplete = parsed.html && /<\/body>/i.test(parsed.html) && parsed.html.length >= current.length * 0.6;
    if (!looksComplete) {
      log.warn(`${name} pass ${pass}: critique output rejected (incomplete) — keeping current version`);
      return;
    }

    if (!backedUp) {
      const histDir = path.join(path.dirname(htmlPath), ".history");
      fs.mkdirSync(histDir, { recursive: true });
      fs.writeFileSync(path.join(histDir, name), current);
      backedUp = true;
    }
    fs.writeFileSync(htmlPath, parsed.html);
    log.info(`${name} pass ${pass}: applied fixes${parsed.note ? ` (${parsed.note})` : ""}`);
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

module.exports = { parseCritique, critiquePage, critiqueAll };
