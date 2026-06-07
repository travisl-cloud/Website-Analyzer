# Project: website-analyzer-agent

A sales tool for Rise Talent Advisors. Given any business website URL, it analyzes the live site
and generates a modern redesign as a single self-contained HTML file. Travis walks into a meeting,
shows the prospect "here's what your site could look like," and uses it to open a conversation about
their broader AI needs. The redesign is a demo/sandbox artifact — it is NEVER deployed to the
client's live site.

## How to run it
- Full pipeline:  `node run.js https://risehiring.com`
- Just analyze:   `node analyze.js https://risehiring.com`  → writes output/blueprint.json
- Just generate:  `node generate.js`  → reads the last blueprint, writes output/redesign-*.html
- Slash command:  `/website-analyzer https://risehiring.com`

## Tech stack
- Node.js (built-in fetch, Node 18+)
- cheerio for HTML/DOM parsing (analyzer)
- @anthropic-ai/sdk for the redesign generation (generator)
- Output is a single HTML file using Tailwind via CDN — opens in any browser, no build step

## Architecture (3 stages)
1. analyze.js  — fetch URL, parse DOM, extract a structured blueprint (no API key needed)
2. generate.js — send blueprint + brain files to Claude, get back a modern HTML redesign
3. (future) deploy — optional: push the HTML to a Vercel/Netlify preview link. Not built yet;
   for now the single HTML file is the deliverable and is better for live demos anyway.

## The brain/ folder controls quality — edit these, not the code:
- brain/prompts/generator-system.md — the core instructions for the redesign
- brain/design-system.md — house style (type, color, layout)
- brain/staffing-site-template.md — the staffing-industry playbook (add more verticals as files)
- brain/forbidden-patterns.md — legal/ethical guardrails (no live edits, no cloning, no trademarked logos)
- brain/site-analysis-framework.md — what the analyzer looks for and how to read a blueprint

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and add your real ANTHROPIC_API_KEY
3. `node run.js https://risehiring.com`

## Conventions
- Keep the generated site as ONE self-contained HTML file (Tailwind CDN). No build step.
- Never add code that logs into or edits a live third-party site.
- To change redesign quality/style, edit the brain/ files first before touching the JS.
