// Builds summary.md — the demo script Travis reads from in the meeting.

function buildSummary(capture, ds, qa) {
  const domain = String(capture.url || "")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  const lines = [];
  lines.push(`# ${domain} — redesign demo summary`, "");
  lines.push(
    `Captured **${capture.pages.length}** page(s) and rebuilt the site as a clean, modern, original ` +
      `design. Open \`site/index.html\` to tour it. This is a sandbox demo — nothing on the live site was changed.`,
    ""
  );

  lines.push("## What we'd fix (your talking points)", "");
  lines.push(`- **Brand voice** we carried over and sharpened: ${ds.voice || "n/a"}`);
  lines.push(`- **Pages rebuilt:** ${ds.pages.map((p) => p.slug).join(", ")}`);
  lines.push(
    `- **Design system applied:** one consistent palette, type scale, and component set across every page ` +
      `(most small-business sites drift page to page).`,
    ""
  );

  lines.push("## QA results", "");
  lines.push(`Overall gate: **${qa.pass ? "PASS" : "NEEDS WORK"}**`, "");
  for (const p of qa.pages) {
    lines.push(
      `- \`${p.file}\`: ${p.hardFail ? "⚠ issues" : "ok"} — load ${p.loadMs}ms, mobile-overflow ${p.overflow375}, a11y-critical ${p.axeCritical}`
    );
  }
  lines.push("");

  lines.push("## How to use this", "");
  lines.push(
    "Walk the prospect through `site/index.html`, then use it to open the conversation about their broader " +
      "AI needs. The redesign is original and demo-only; real copy, photos, and numbers get filled in if they engage."
  );
  return lines.join("\n");
}

module.exports = { buildSummary };
