---
description: Analyze a website and generate a modern redesign demo
---

Run the website analyzer pipeline on this URL: $ARGUMENTS

Steps:
1. Run `node run.js $ARGUMENTS` in the terminal.
2. If it fails because dependencies aren't installed, run `npm install` first, then retry.
3. If it fails because `ANTHROPIC_API_KEY` is missing, tell me to add it to the `.env` file and stop.
4. When it succeeds, tell me the exact path of the generated `output/redesign-*.html` file
   and remind me I can open it by double-clicking it.
5. Give me a 3-bullet summary of the biggest weaknesses you found in the original site
   (read `output/blueprint.json` to do this) so I have talking points for the prospect.

Do not edit any live website. This only ever produces a local demo file.
