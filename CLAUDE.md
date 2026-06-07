# Project: website-analyzer-agent (v2 — full-site recreation)

A sales door-opener for Rise Talent Advisors. Given a business website URL, it recreates the
prospect's **entire site** as an upgraded, original, modern static site you can open in a browser
and show in a meeting ("here's what your site could be") to open the conversation about their
broader AI needs. The output is a sandbox demo — it is NEVER deployed to, or edited on, the
client's live site, and the agent never logs into anyone's hosting.

## How to run it
- Full pipeline: `node run.js https://risehiring.com`
- Slash command: `/website-analyzer https://risehiring.com`
- Output lands in `output/<domain>/` — open `site/index.html`.

## Architecture (5 stages — see src/)
1. `src/capture.js` — Firecrawl crawls the whole site (renders JS) + saves screenshots. Read-only.
2. `src/designSystem.js` — Opus distills ONE `design-system.json` (Atomic Design: tokens + components + pages).
3. `src/generate.js` — generates one HTML page per page, all from the shared design system (streaming).
4. `src/critique.js` — render (Playwright) → screenshot → Opus-vision critique vs the rubric → fix (max 2 passes/page; backs up to `site/.history/`, rejects truncated revisions).
5. `src/freeze.js` — inline the compiled Tailwind CSS so each page works OFFLINE (no CDN), and repair internal links to pages that didn't generate.
6. `src/qa.js` — accessibility (axe) + responsive (375px overflow) gate → `qa-report.json`.
`run.js` orchestrates (pages ranked by importance, generated/QA'd concurrently); `src/summary.js` writes the demo script `summary.md`.
`DRY_RUN=1 node run.js <url>` stops after the design system (free preview, no generation). `PAGE_CAP` caps pages.

## The brain/ folder controls quality — edit these, not the code
- `brain/refactoring-ui.md` — house design rules (Wathan/Schoger). The #1 quality lever.
- `brain/atomic-design.md` — recreate-on-a-system method (Frost).
- `brain/conversion-copy.md` — make the copy sell (Wiebe/Copyhackers).
- `brain/quality-rubric.md` — how pages are scored (used by critique + Sloan).
- `brain/prompts/{extract,generator,critique}-system.md` — the three stage prompts.
- `brain/staffing-site-template.md` — staffing vertical playbook (add more verticals as files).
- `brain/forbidden-patterns.md` — guardrails (no live edits, no cloning, no trademarked logos).
- `brain/reviewers/{sloan,mac-probst}.md` — design + architecture reviewer personas.

## Tech stack
- Node 18+ (built CommonJS), Firecrawl (`@mendable/firecrawl-js`), `@anthropic-ai/sdk` (Opus 4.8, streaming),
  Playwright/Chromium (render + screenshot + QA), `@axe-core/playwright`, Tailwind CDN output.

## Setup
1. `npm install`
2. `npx playwright install chromium`
3. `cp .env.example .env` and add `ANTHROPIC_API_KEY` + `FIRECRAWL_API_KEY`
4. `node run.js https://risehiring.com`

## Conventions
- Output is a self-contained static site (Tailwind CDN), one HTML file per page, working internal links. No build step.
- Never add code that logs into or edits a live third-party site.
- To change quality/style, edit the `brain/` files first before touching `src/`.
- Deterministic helpers are unit-tested (`node --test`); generative stages are verified by a run on risehiring.com.
- Plan/spec live in `docs/`. Lighthouse perf scoring is a phase-2 add (axe + responsive are the current hard gates).
