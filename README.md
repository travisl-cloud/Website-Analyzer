# Website Analyzer Agent

Point it at any business website. It studies the live site and builds a modern redesign as a
single HTML file you can open in a browser and show to a prospect. The redesign is a demo —
it never touches their real site.

## One-time setup (about 2 minutes)

1. Open this folder in Claude Code.
2. In the terminal, run:
   ```
   npm install
   ```
3. Make your key file:
   ```
   cp .env.example .env
   ```
   Then open `.env` and paste your real `ANTHROPIC_API_KEY` after the `=`.

## Run it

Easiest — in the Claude Code chat box, type:
```
/website-analyzer https://risehiring.com
```

Or in the terminal:
```
node run.js https://risehiring.com
```

When it finishes, it tells you the file it made, e.g.
`output/redesign-risehiring.com.html`. Double-click that file to open the redesign in your browser.

## What you get
- `output/blueprint.json` — everything it found on the current site (your talking points).
- `output/redesign-*.html` — the modern demo site. This is what you show the prospect.

## Want it to look different?
Don't touch the code. Edit the files in the `brain/` folder:
- `brain/design-system.md` — colors, fonts, layout style
- `brain/prompts/generator-system.md` — the core redesign instructions
- `brain/staffing-site-template.md` — the staffing playbook (copy this to make other industries)

## The rules this tool follows (on purpose)
- It never logs into or edits anyone's live site.
- It builds an original redesign, not a copy.
- The output is a demo to start a conversation — not a finished, deployed site.
