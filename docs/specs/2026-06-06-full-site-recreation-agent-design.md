# Full-Site Recreation Agent — Design Spec

**Date:** 2026-06-06
**Owner:** Travis Lawrence (RTA / Rise Talent Advisors)
**Status:** Draft for approval
**Supersedes:** the single-page mockup tool currently in `website-analyzer-agent` (the zip build)

---

## 1. Purpose & strategy

A sales door-opener. Point the agent at a prospect's website; it recreates their **entire site** as an upgraded, modern, original redesign — every page, on a shared design system — as a self-contained static site you can open in a browser and walk into a meeting with. The pitch: *"Here's what your site could be."* That opens the conversation about the prospect's broader AI needs, which is the actual sale.

The redesign is always a **demo/sandbox artifact**. It is never deployed to the client's live site, and the agent never logs into anyone's hosting.

**Strategic decisions already made (2026-06-06):**
- **Better rebuild, not a clone.** Recreate the prospect's content and structure as an *original upgraded* design on a design system — not a pixel-copy. This wins the demo AND stays clear of copyright/trademark exposure.
- **Craft bar v1 = "clean & modern"** (Refactoring-UI grade: type, spacing, color, responsive, fast). Cutting-edge motion/WebGL is a later phase, not v1.
- **No live credentials, ever.** Capture is read-only over the public web. No GoDaddy/Wix/WordPress logins.

**What this is NOT (so we never over-promise in a meeting):**
- Not a backend/CMS/database/integration rebuild. v1 recreates the **front-end** (what a visitor sees), not the enterprise systems behind it.
- Not a pixel-perfect clone.
- Not a live-site editor.

---

## 2. Who/what we encode (the experts live in the brain)

The agent's quality comes from a `brain/` folder that captures world-class expertise once and applies it to every site. Encoded authorities:

- **Adam Wathan & Steve Schoger — *Refactoring UI* + Tailwind.** The #1 design brain: the codification of "make it look professionally designed." Output is Tailwind, so this maps directly.
- **Brad Frost — *Atomic Design*.** The recreate-on-a-design-system method (tokens → components → pages).
- **Joanna Wiebe — *Copyhackers*.** Conversion copywriting, so the rebuilt site *sells*, not just renders.
- **The v0 / Lovable / Bolt pattern** — reason-first generation + a screenshot→critique→fix visual loop. This is the single biggest quality multiplier and is built into the pipeline (stage 4).
- **The Awwwards / Work&Co / Instrument bar** — the rubric the design reviewer grades against.

**Reviewer personas:**
- **Sloan** — Travis's top-UI-designer persona, built from the design authorities above. Reviews craft, hierarchy, marketability.
- **Mac Probst** — Travis's principal-architect persona. Reviews the *agent's own code/architecture* (the pipeline), the way `/audit` works.

---

## 3. Architecture — five stages

Each stage is an isolated unit with a clear input and output, so it can be built and tested on its own.

```
URL ──▶ [1 Capture] ──▶ site-map + per-page content + screenshots
            │
            ▼
      [2 Extract] ──▶ design-system.json (tokens, type, components, voice)
            │
            ▼
      [3 Generate] ──▶ one HTML page per source page, from the shared design system
            │
            ▼
      [4 Critique loop] ──▶ render → screenshot → Opus-vision critique vs rubric → fix (max 2 passes/page)
            │
            ▼
      [5 QA gate] ──▶ Lighthouse + axe (accessibility) + responsive checks ──▶ qa-report.json
            │
            ▼
   output/<domain>/  (openable static site)  ──▶ Sloan review ──▶ Mac Probst review
```

### Stage 1 — Capture (read-only crawl, JS-rendered)
- **Use Firecrawl** (already a connected MCP — replaces the brittle `cheerio` single-fetch). Firecrawl crawls the whole site, renders JavaScript, and returns clean content **plus full-page screenshots** per page.
- Steps: `firecrawl_map` to discover the URL list → scrape each page with `formats: [markdown, html, links, screenshot]`.
- **v1 page cap: 12 pages** (the homepage + top-linked pages), to bound time and API cost. Pages dropped beyond the cap are logged, never silently truncated.
- Output: `output/<domain>/capture/` — `site-map.json`, one folder per page with `content.md`, `raw.html`, `screenshot.png`.

### Stage 2 — Extract the design system (Atomic Design)
- One Opus 4.8 pass over the captured content + screenshots distills a single **`design-system.json`**: color tokens, type scale, spacing rhythm, component inventory (nav, hero, cards, CTA, footer), brand voice, and the site's information architecture (page list + nav structure).
- This is the shared source of truth so all pages come out coherent instead of 12 one-off mockups that drift.

### Stage 3 — Generate pages from the shared system
- For each captured page, Opus 4.8 generates a modern HTML page **from `design-system.json`** — same content/intent, upgraded design, original layout.
- **Output format:** a self-contained static site folder — `index.html` + one HTML file per page + a shared `styles`/tokens approach (Tailwind via CDN for v1, no build step), with **working internal navigation** between pages. Double-click `index.html` to tour the whole rebuilt site offline.
- **`max_tokens` set high enough to avoid truncation** (the old build's 8000 was too low). Use streaming for page generation.

### Stage 4 — Visual self-critique loop (the v0/Lovable multiplier)
- Render each generated page in a headless browser (**Playwright/Chromium**), screenshot it, and send the screenshot to Opus 4.8 (vision) with the **Awwwards-style rubric + Refactoring-UI principles**. The model lists concrete defects (hierarchy, spacing, contrast, alignment, responsiveness) and fixes them.
- **Capped at 2 passes per page** to control cost; remaining issues are logged for Sloan.

### Stage 5 — QA gate (objective, automated)
- Via Playwright/Chromium on each generated page:
  - **Lighthouse** — performance + best practices.
  - **axe-core** — WCAG/accessibility.
  - **Responsive checks** at 375px / 768px / 1440px (screenshots saved).
- Output: `qa-report.json` with pass/fail per page. Hard failures (e.g. broken layout, failing contrast) block "ready to demo" status.

### Review (human/persona, after the gate)
1. **Automated gates** prove it *works* (Stage 5).
2. **Sloan** reviews craft & marketability against the rubric — taste, type, hierarchy, "would this open a door."
3. **Mac Probst** reviews the *pipeline's* architecture and code quality.

---

## 4. Tech stack & key decisions

| Concern | Decision | Why |
|---|---|---|
| Capture | **Firecrawl MCP** | Already owned; full-site crawl + JS render + screenshots. Replaces cheerio. |
| Generation model | **Opus 4.8** (`claude-opus-4-8`) | Best design quality; this is a brand/sales asset, worth the tokens. |
| `max_tokens` | High + **streaming** | Prevents the truncated-HTML failure mode in the old build. |
| Output | **Self-contained static site folder**, Tailwind CDN, working internal nav | Double-click to demo; no deploy dependency in the room. |
| Render / screenshot / QA | **Playwright (Chromium)** | Powers the critique loop, Lighthouse, axe, and responsive shots. |
| Brain | `brain/` markdown (Refactoring UI, Atomic Design, conversion copy, rubric, forbidden patterns) | Expertise captured once, applied everywhere; edit the brain, not the code. |
| Trigger | `/website-analyzer <url>` (existing slash command, extended to full-site) | Travis already chose this name. |
| Project home | **`~/Code/website-analyzer-agent/`** | Move out of Downloads (gets cleaned). Step 0 of implementation. |

---

## 5. Output / how Travis uses it

```
output/<domain>/
├── capture/              # raw crawl + original screenshots (your talking points)
├── design-system.json    # extracted tokens/components/voice
├── site/                 # the rebuilt site — double-click index.html
│   ├── index.html
│   ├── <page>.html ...
├── qa-report.json        # Lighthouse/axe/responsive results
└── summary.md            # 3–5 bullets: biggest weaknesses found + what the redesign fixes (your demo script)
```

Run it on `risehiring.com` first (your own site, zero risk), review the output, tune the `brain/` files if needed (a 2-minute loop, not a rebuild), then point it at prospects.

---

## 6. Guardrails (carried over + reinforced from `forbidden-patterns.md`)

- **Never** log into or edit a live third-party site.
- **Never** pixel-clone or copy large blocks of the target's copy verbatim — produce an original redesign inspired by the analysis.
- **Never** reproduce trademarked logos — use a neutral text logo / placeholder.
- **Always** treat output as a sandbox demo; real assets/copy/numbers get filled in only if the prospect engages.

---

## 7. Phasing

**v1 (this spec):** full-site capture → design system → generate → 2-pass critique loop → QA gate → Sloan/Mac Probst review. Clean & modern bar. Static-site output.

**Later phases (explicitly out of scope for v1):**
- Cutting-edge motion / scroll animation / WebGL (Active Theory / Locomotive territory).
- One-click deploy to a shareable preview link (Vercel/Netlify).
- Multi-vertical brain templates (accounting, construction, fintech, etc.) beyond the starting staffing template.
- Side-by-side "current vs. redesigned" capture for the meeting.

---

## 8. Open decisions for Travis

1. **Page cap of 12** for v1 — OK, or do you want more/fewer? (More = slower + higher API cost per run.)
2. **Output as a static-site folder** (double-click `index.html`, works offline) — confirm that's the demo format you want vs. a single scrolling page per site.
3. Adding **Playwright** as a dependency (needed for the critique loop + QA) is fine? It's a one-time `npm install`, ~bundled Chromium.

---

## 9. Success criteria

- Run `/website-analyzer https://risehiring.com` → in one pass, get a coherent multi-page rebuilt site that opens offline, passes the QA gate, and that Sloan grades as "demo-ready."
- The output is good enough that Travis would put it in front of a real prospect to open an AI conversation.
