# Site Analysis Framework

What the analyzer extracts from a target site, and why each thing matters for the redesign.

| What we extract        | Why it matters |
|------------------------|----------------|
| Title + meta description | Their current positioning in one line. Often weak — easy win. |
| H1 / H2 / H3 headings  | The content skeleton. Tells you what sections exist and what's missing. |
| Nav links              | What they think is important. Reveals site structure. |
| CTAs                   | Are they even asking for the business? Most sites have weak/no CTA. |
| Images                 | Visual quality + whether we can reuse any assets. |
| Colors                 | Their existing brand palette — build around it, don't fight it. |
| Fonts                  | Current type choices. Usually upgradeable. |
| Social links           | Where else they live. |
| Structure flags        | hasHero, hasForm, hasTestimonials, isMobileFriendly — the gap list. |
| Platform guess         | Wix/WordPress/etc. Tells you how locked-in they are and the migration story. |
| Word count             | Thin content vs. wall-of-text. |

## How to read a blueprint fast
- **No clear H1 or a vague one** → their value prop is buried. Biggest opportunity.
- **`hasTestimonials: false`** → no social proof. Add a trust section.
- **`isMobileFriendly: false`** (no viewport tag) → instant credibility hit; lead with the mobile fix.
- **Few or zero CTAs** → they're not asking for the business. Easy, visible improvement.
- **Old platform + thin content** → strong case for a modern rebuild.

This file is for you and Claude Code to reason about the site. The generator uses the
design-system + the relevant industry template to actually build the redesign.
