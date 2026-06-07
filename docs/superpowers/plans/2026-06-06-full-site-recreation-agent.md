# Full-Site Recreation Agent — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the single-page mockup tool into an agent that recreates a prospect's *entire* website as an upgraded, original, "clean & modern" static site for sales demos.

**Architecture:** Five isolated stages — Capture (Firecrawl) → Extract design system → Generate pages → Visual critique loop (Playwright + Opus vision) → QA gate (Lighthouse/axe/responsive) — orchestrated by `run.js`. Quality lives in editable `brain/` files. Output is a self-contained static site you double-click.

**Tech Stack:** Node.js (CommonJS), Firecrawl (`@mendable/firecrawl-js`) for capture, `@anthropic-ai/sdk` (Opus 4.8, streaming) for extraction/generation/critique, Playwright (Chromium) for rendering/screenshots/QA, Lighthouse + axe-core for the QA gate, Tailwind CDN for output.

**Spec:** `docs/specs/2026-06-06-full-site-recreation-agent-design.md`

> **Note on TDD scope:** Deterministic units (paths, page-cap, schema validation, output writer, QA runner) get real unit tests (Node's built-in `node:test`). The three LLM-driven stages (extract, generate, critique) are inherently non-deterministic — they are verified by an **integration run against `risehiring.com`** with concrete observable pass criteria, not unit asserts. This is called out per task.

---

## File Structure

```
website-analyzer-agent/
├── run.js                      # orchestrator (rewritten for 5-stage full-site pipeline)
├── src/
│   ├── config.js               # env, model id, page cap, paths
│   ├── paths.js                # output path helpers (per-domain folders)   [unit-tested]
│   ├── log.js                  # tiny progress logger
│   ├── capture.js              # Stage 1 — Firecrawl map + per-page scrape  [integration]
│   ├── designSystem.js         # Stage 2 — extract design-system.json       [integration]
│   ├── generate.js             # Stage 3 — generate one HTML page/page      [integration]
│   ├── critique.js             # Stage 4 — render→screenshot→fix loop       [integration]
│   ├── qa.js                   # Stage 5 — Lighthouse/axe/responsive        [unit + integration]
│   ├── render.js               # Playwright helper: render html → screenshot[unit-tested]
│   └── summary.js              # build summary.md demo script               [unit-tested]
├── brain/
│   ├── design-system.md        # (exists) house style — extend
│   ├── forbidden-patterns.md   # (exists) guardrails — keep
│   ├── site-analysis-framework.md  # (exists) — extend for full-site
│   ├── staffing-site-template.md   # (exists) — keep
│   ├── refactoring-ui.md       # NEW — Wathan/Schoger principles (the #1 design brain)
│   ├── atomic-design.md        # NEW — Frost: tokens→components→pages method
│   ├── conversion-copy.md      # NEW — Wiebe/Copyhackers conversion principles
│   ├── quality-rubric.md       # NEW — Awwwards-style scoring rubric (used by critique + Sloan)
│   ├── prompts/
│   │   ├── generator-system.md # (exists) — rewrite for design-system-driven full-site
│   │   ├── extract-system.md   # NEW — design-system extraction prompt
│   │   └── critique-system.md  # NEW — visual critique prompt
│   └── reviewers/
│       ├── sloan.md            # NEW — design reviewer persona
│       └── mac-probst.md       # NEW — architecture reviewer persona
├── output/                     # generated per-domain (gitignored)
├── .env.example                # add FIRECRAWL_API_KEY
├── package.json                # add deps
└── .claude/commands/website-analyzer.md  # extend to full-site
```

---

## Task 0: Project setup

**Files:**
- Create: `.gitignore`
- Modify: `package.json`
- Create: git repo

- [ ] **Step 1: Init git + .gitignore**

```bash
cd ~/Code/website-analyzer-agent
git init
printf "node_modules/\n.env\noutput/\n*.log\n.DS_Store\n" > .gitignore
```

- [ ] **Step 2: Set dependencies in package.json**

Replace the `dependencies` block and add `engines`:

```json
{
  "name": "website-analyzer-agent",
  "version": "2.0.0",
  "description": "Recreates a prospect's full website as an upgraded modern static site for sales demos.",
  "type": "commonjs",
  "main": "run.js",
  "scripts": {
    "start": "node run.js",
    "test": "node --test"
  },
  "engines": { "node": ">=18" },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.69.0",
    "@mendable/firecrawl-js": "^1.29.0",
    "dotenv": "^16.4.5",
    "playwright": "^1.50.0",
    "lighthouse": "^12.0.0",
    "@axe-core/playwright": "^4.10.0"
  }
}
```

- [ ] **Step 3: Install + Chromium**

```bash
npm install
npx playwright install chromium
```
Expected: installs without error; Chromium downloads.

- [ ] **Step 4: Update .env.example**

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
FIRECRAWL_API_KEY=fc-your-key-here
GENERATOR_MODEL=claude-opus-4-8
PAGE_CAP=12
```

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "chore: project setup, deps, gitignore for full-site rebuild"
```

---

## Task 1: Brain files (encode the experts)

**Files:** Create `brain/refactoring-ui.md`, `brain/atomic-design.md`, `brain/conversion-copy.md`, `brain/quality-rubric.md`, `brain/prompts/extract-system.md`, `brain/prompts/critique-system.md`, `brain/reviewers/sloan.md`, `brain/reviewers/mac-probst.md`; rewrite `brain/prompts/generator-system.md`.

- [ ] **Step 1:** Write `brain/refactoring-ui.md` — encode Refactoring UI: start with feature not layout, limit choices (spacing/type/color systems), hierarchy via weight/color not just size, generous whitespace, real content not lorem, restrained palette (one accent + grays), depth via subtle shadow, fewer borders. (Full content authored at execution.)
- [ ] **Step 2:** Write `brain/atomic-design.md` — tokens → atoms → molecules → organisms → templates → pages; the agent extracts a token set + component inventory ONCE and renders every page from it for coherence.
- [ ] **Step 3:** Write `brain/conversion-copy.md` — Copyhackers principles: lead with the customer outcome, one clear primary CTA per page, specificity over adjectives, social proof near asks, scannable.
- [ ] **Step 4:** Write `brain/quality-rubric.md` — scoring dimensions (Design/craft, Usability, Responsiveness, Performance, Content/conversion, Accessibility) each 1–5 with concrete pass criteria. Used by `critique.js` and Sloan.
- [ ] **Step 5:** Write `brain/prompts/extract-system.md` — system prompt instructing the model to output `design-system.json` matching the schema in Task 4.
- [ ] **Step 6:** Rewrite `brain/prompts/generator-system.md` — generate ONE page from `design-system.json` + that page's content; original layout, Tailwind CDN, working relative nav links to the other pages, real copy, mobile-first, accessible; output only the HTML document.
- [ ] **Step 7:** Write `brain/prompts/critique-system.md` — given a screenshot + the rubric, list concrete defects and return a corrected full HTML document.
- [ ] **Step 8:** Write `brain/reviewers/sloan.md` and `brain/reviewers/mac-probst.md` — the two reviewer personas (design / architecture), each with what they check and how they score.
- [ ] **Step 9: Commit**
```bash
git add brain && git commit -m "feat(brain): encode Refactoring UI, Atomic Design, conversion copy, rubric, reviewer personas"
```

---

## Task 2: Config, paths, logging (deterministic, unit-tested)

**Files:** Create `src/config.js`, `src/paths.js`, `src/log.js`, `test/paths.test.js`

- [ ] **Step 1: Write failing test** `test/paths.test.js`

```js
const test = require("node:test");
const assert = require("node:assert");
const { domainSlug, outDir } = require("../src/paths");

test("domainSlug strips protocol and unsafe chars", () => {
  assert.equal(domainSlug("https://www.risehiring.com/"), "risehiring.com");
  assert.equal(domainSlug("http://Foo.Bar/baz?q=1"), "foo.bar");
});

test("outDir nests under output/<slug>", () => {
  assert.ok(outDir("https://risehiring.com").endsWith("/output/risehiring.com"));
});
```

- [ ] **Step 2: Run, expect fail** — `npm test` → fails (module missing).

- [ ] **Step 3: Implement** `src/paths.js`

```js
const path = require("path");
function domainSlug(url) {
  let s = String(url).trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  s = s.split(/[\/?#]/)[0].toLowerCase();
  return s.replace(/[^a-z0-9.-]/g, "");
}
function outDir(url) {
  return path.join(__dirname, "..", "output", domainSlug(url));
}
module.exports = { domainSlug, outDir };
```

- [ ] **Step 4:** Implement `src/config.js` (loads dotenv, exports `MODEL` default `claude-opus-4-8`, `PAGE_CAP` default 12, key getters that throw a clear message if missing) and `src/log.js` (timestamped `step()/ok()/warn()` console helpers).

- [ ] **Step 5: Run, expect pass** — `npm test` → PASS.

- [ ] **Step 6: Commit** — `git add src test && git commit -m "feat: config, path helpers, logger (tested)"`

---

## Task 3: Capture stage — Firecrawl (integration-verified)

**Files:** Create `src/capture.js`

- [ ] **Step 1:** Implement `capture(url)`:
  1. `const app = new Firecrawl({ apiKey: cfg.firecrawlKey() })`
  2. `app.mapUrl(url)` → list of same-domain URLs; keep homepage first, dedupe, cap at `PAGE_CAP`; log any dropped count (never silent).
  3. For each kept URL: `app.scrapeUrl(u, { formats: ["markdown","html","links","screenshot"] })`.
  4. Write `output/<slug>/capture/site-map.json` (the URL list + nav) and per-page `NN-<pageslug>/{content.md, raw.html, screenshot.png}`.
  - Return a `capture` object: `{ url, pages: [{ url, title, markdown, screenshotPath }], nav }`.
- [ ] **Step 2: Integration check** — `node -e "require('./src/capture').capture('https://risehiring.com').then(c=>console.log(c.pages.length))"` (needs `FIRECRAWL_API_KEY`).
  Expected: ≥1 page; `output/risehiring.com/capture/` populated with screenshots. **If no key yet, this is the first run Travis does.**
- [ ] **Step 3: Commit** — `git add src/capture.js && git commit -m "feat(capture): Firecrawl full-site crawl with page cap + screenshots"`

---

## Task 4: Design-system extraction (integration-verified)

**Files:** Create `src/designSystem.js`, `test/designSystem.test.js`

- [ ] **Step 1: Write failing test** for the schema validator only (deterministic part):

```js
const test = require("node:test");
const assert = require("node:assert");
const { validateDesignSystem } = require("../src/designSystem");
test("validateDesignSystem rejects missing tokens", () => {
  assert.throws(() => validateDesignSystem({ components: [] }));
});
test("accepts a well-formed system", () => {
  validateDesignSystem({ colors:{primary:"#111"}, type:{}, spacing:{}, components:[], voice:"", pages:[] });
});
```

- [ ] **Step 2: Run, expect fail.**
- [ ] **Step 3: Implement** `src/designSystem.js`:
  - `validateDesignSystem(obj)` — throws if `colors/type/spacing/components/voice/pages` missing.
  - `extractDesignSystem(capture)` — Opus 4.8 call with `brain/prompts/extract-system.md` as system + the capture's content/screenshots; request JSON via `output_config.format` (json schema); `validateDesignSystem` the result; write `output/<slug>/design-system.json`.
- [ ] **Step 4: Run, expect pass** (unit test for validator).
- [ ] **Step 5: Integration check** — after a capture exists, run extraction; expect a valid `design-system.json` with a non-empty `pages` array and a `primary` color.
- [ ] **Step 6: Commit** — `git commit -am "feat(extract): design-system.json extraction + schema validation"`

---

## Task 5: Page generation (integration-verified)

**Files:** Create `src/generate.js`

- [ ] **Step 1:** Implement `generatePage(designSystem, page)`:
  - Opus 4.8 **streaming** (`client.messages.stream`, `max_tokens: 32000`), system = `brain/prompts/generator-system.md` + `brain/refactoring-ui.md` + `brain/conversion-copy.md`; user = `design-system.json` + this page's content + the full page list (for nav links).
  - Strip stray code fences; warn (don't fail) if output lacks `<!DOCTYPE html>`.
  - Write `output/<slug>/site/<pageslug>.html` (homepage → `index.html`).
  - `generateAll(designSystem)` loops pages.
- [ ] **Step 2: Integration check** — run on the risehiring capture; expect `site/index.html` + one file per page, each a complete HTML doc with relative links to the others.
- [ ] **Step 3: Commit** — `git commit -am "feat(generate): per-page generation from shared design system (streaming, max_tokens fixed)"`

---

## Task 6: Render helper + visual critique loop

**Files:** Create `src/render.js`, `test/render.test.js`, `src/critique.js`

- [ ] **Step 1: Write failing test** `test/render.test.js` — render a tiny inline HTML string to a PNG and assert the file exists and is non-empty.

```js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const { renderToScreenshot } = require("../src/render");
test("renders html to a non-empty png", async () => {
  const out = await renderToScreenshot("<!doctype html><h1>hi</h1>", "/tmp/wa-test.png", 1440);
  assert.ok(fs.statSync(out).size > 0);
});
```

- [ ] **Step 2: Run, expect fail.**
- [ ] **Step 3: Implement** `src/render.js` using Playwright: `renderToScreenshot(html, outPath, width)` → `setContent`, wait for network idle, full-page screenshot. Reuse one browser instance via `getBrowser()`.
- [ ] **Step 4: Run, expect pass.**
- [ ] **Step 5: Implement** `src/critique.js` — `critiquePage(htmlPath)`: loop up to 2×: render → screenshot → Opus 4.8 vision call (system = `brain/prompts/critique-system.md` + `brain/quality-rubric.md`) returns `{ defects:[], html }`; if defects non-empty, overwrite the page HTML and loop; else stop. Log defects per pass.
- [ ] **Step 6: Integration check** — run on a generated page; expect ≤2 passes and a (re)written HTML file; defects logged.
- [ ] **Step 7: Commit** — `git commit -am "feat(critique): Playwright render + Opus-vision critique loop (max 2 passes)"`

---

## Task 7: QA gate

**Files:** Create `src/qa.js`, `test/qa.test.js`

- [ ] **Step 1: Write failing test** for the deterministic verdict roll-up:

```js
const test = require("node:test");
const assert = require("node:assert");
const { rollup } = require("../src/qa");
test("rollup fails if any page has a hard failure", () => {
  assert.equal(rollup([{ hardFail:false },{ hardFail:true }]).pass, false);
});
test("rollup passes when all clear", () => {
  assert.equal(rollup([{ hardFail:false }]).pass, true);
});
```

- [ ] **Step 2: Run, expect fail.**
- [ ] **Step 3: Implement** `src/qa.js`:
  - `rollup(pageResults)` — `{ pass: !pageResults.some(p=>p.hardFail), pages: pageResults }`.
  - `qaPage(htmlPath)` — open in Playwright; run Lighthouse (perf/best-practices) and `@axe-core/playwright` (accessibility); capture screenshots at 375/768/1440; `hardFail` if a critical axe violation or layout overflow at 375px. Returns scores + violations.
  - `qaAll(siteDir)` → write `output/<slug>/qa-report.json` via `rollup`.
- [ ] **Step 4: Run, expect pass.**
- [ ] **Step 5: Integration check** — run on the generated site; expect `qa-report.json` with per-page Lighthouse/axe results.
- [ ] **Step 6: Commit** — `git commit -am "feat(qa): Lighthouse + axe + responsive gate with hard-fail rollup"`

---

## Task 8: Summary + orchestrator

**Files:** Create `src/summary.js`, `test/summary.test.js`; rewrite `run.js`

- [ ] **Step 1: Write failing test** `test/summary.test.js` — `buildSummary(capture, designSystem, qa)` returns markdown containing the domain and a "What we'd fix" section.
- [ ] **Step 2: Run, expect fail.**
- [ ] **Step 3: Implement** `src/summary.js` — `buildSummary(...)` → demo-script markdown (current weaknesses found, what the rebuild fixes, QA scores). Write `output/<slug>/summary.md`.
- [ ] **Step 4: Run, expect pass.**
- [ ] **Step 5: Rewrite** `run.js` to orchestrate: `capture → extractDesignSystem → generateAll → critique each → qaAll → buildSummary`, with `log` between stages and a final banner pointing at `output/<slug>/site/index.html`. Close the Playwright browser at the end.
- [ ] **Step 6: Integration check** — `node run.js https://risehiring.com` end-to-end (needs both keys). Expect a full `output/risehiring.com/` with an openable `site/index.html`.
- [ ] **Step 7: Commit** — `git commit -am "feat: full-site orchestrator + demo summary"`

---

## Task 9: Slash command, README, CLAUDE.md

**Files:** Modify `.claude/commands/website-analyzer.md`, `README.md`, `CLAUDE.md`

- [ ] **Step 1:** Rewrite the slash command to run `node run.js $ARGUMENTS`, then read `qa-report.json` + `summary.md` and report the site path + a 3-bullet weakness summary; reiterate "never edits a live site."
- [ ] **Step 2:** Update `README.md` and `CLAUDE.md` for the 5-stage pipeline, the two required keys, `npx playwright install chromium`, the brain-file map, and the reviewer personas.
- [ ] **Step 3: Commit** — `git commit -am "docs: full-site pipeline command + README + CLAUDE.md"`

---

## Task 10: Reviewer pass (Sloan + Mac Probst)

- [ ] **Step 1:** Invoke **Sloan** (`brain/reviewers/sloan.md`) on `output/risehiring.com/site/` — score against `brain/quality-rubric.md`; list fixes; apply brain-file tweaks where warranted (not code).
- [ ] **Step 2:** Invoke **Mac Probst** (`brain/reviewers/mac-probst.md`) on `src/` — architecture/quality review of the pipeline; fix findings.
- [ ] **Step 3: Commit** — `git commit -am "chore: Sloan design + Mac Probst architecture review pass"`

---

## Self-Review (completed)

- **Spec coverage:** Capture(T3)/Extract(T4)/Generate(T5)/Critique(T6)/QA(T7)/Review(T10) map to the 5 stages + review; brain/experts(T1); guardrails carried in brain; output format + summary(T8); Firecrawl + Playwright + Opus + max_tokens-fix all present. ✓
- **Placeholders:** Brain-file *prose* is authored at execution (content is creative, not code) — flagged, not a code placeholder. All code steps show real code. ✓
- **Type consistency:** `domainSlug/outDir`, `validateDesignSystem/extractDesignSystem`, `renderToScreenshot`, `qaPage/qaAll/rollup`, `buildSummary` referenced consistently across tasks. ✓
