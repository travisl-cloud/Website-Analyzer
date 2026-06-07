# Website Recreation Agent

Point it at any business website. It crawls the **whole site**, then rebuilds it as an upgraded,
modern, original site you can open in your browser and show to a prospect — *"here's what your
site could be."* It's a sales door-opener for a conversation about their broader AI needs.

It never touches their real site. It only ever produces a local demo.

## One-time setup (about 3 minutes)

1. Open this folder in Claude Code.
2. In the terminal:
   ```
   npm install
   npx playwright install chromium
   ```
3. Make your key file:
   ```
   cp .env.example .env
   ```
   Open `.env` and paste in two keys:
   - `ANTHROPIC_API_KEY` — from console.anthropic.com (pay-as-you-go; separate from your Claude subscription)
   - `FIRECRAWL_API_KEY` — from firecrawl.dev (crawls the full site, renders JavaScript)

## Run it

In the Claude Code chat box:
```
/website-analyzer https://risehiring.com
```
Or in the terminal:
```
node run.js https://risehiring.com
```

When it finishes it tells you the path to `output/<domain>/site/index.html`. Double-click it to
tour the whole rebuilt site offline — every page works and the internal links work.

## What you get
`output/<domain>/`
- `site/` — the rebuilt site. Open `index.html`. **This is what you show the prospect.**
- `summary.md` — your demo script: what's weak on their current site + what the rebuild fixes.
- `design-system.json` — the colors/type/components the rebuild is built on.
- `qa-report.json` — accessibility + responsive results per page.
- `capture/` — the raw crawl + original screenshots (more talking points).

## How it works (5 stages)
crawl the whole site (Firecrawl) → distill one design system → rebuild every page from it →
a screenshot-and-fix quality loop → an automated QA gate (accessibility + mobile). Quality lives
in the `brain/` files — edit those, not the code.

## Want it to look different?
Don't touch the code. Edit the `brain/` files:
- `brain/refactoring-ui.md` — the core design rules (biggest lever)
- `brain/design-system.md` — house style defaults
- `brain/conversion-copy.md` — how the copy sells
- `brain/prompts/generator-system.md` — the core build instructions
- `brain/staffing-site-template.md` — staffing playbook (copy it to add other industries)

## The rules this tool follows (on purpose)
- It never logs into or edits anyone's live site.
- It builds an original redesign, not a copy — no pixel-cloning, no trademarked logos.
- The output is a sandbox demo to start a conversation — not a finished, deployed site.
- It rebuilds the front-end (what visitors see), not the backend/CMS/integrations.
