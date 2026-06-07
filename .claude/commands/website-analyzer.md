---
description: Recreate a prospect's whole website as an upgraded modern demo site
---

Run the full-site recreation pipeline on this URL: $ARGUMENTS

Steps:
1. Run `node run.js $ARGUMENTS` in the terminal.
2. If it fails because dependencies aren't installed, run `npm install` then `npx playwright install chromium`, and retry.
3. If it fails because `ANTHROPIC_API_KEY` or `FIRECRAWL_API_KEY` is missing, tell me to add the missing key to the `.env` file and stop.
4. When it succeeds, tell me the exact path of `output/<domain>/site/index.html` and remind me I can open it by double-clicking it (it's a self-contained site — every page works offline).
5. Read `output/<domain>/summary.md` and `output/<domain>/qa-report.json` and give me a 3-bullet summary: the biggest weaknesses in the original site + how the rebuild fixes them (my talking points), and whether the QA gate passed.

Never log into or edit a live website. This only ever produces a local sandbox demo.
