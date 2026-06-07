# Design Directions — pick ONE and commit

"Restrained and modern" with no point of view comes out beige. World-class work commits to a
deliberate aesthetic. During extraction, choose the ONE direction below that best fits the brand
and its vertical, record it in `design-system.json` as `direction`, and generate every page in it.
Do not mix directions, and do not water one down into "safe."

## Offline-safe type rule (applies to all directions)
Distinctive web fonts are encouraged, but the demo must look intentional OFFLINE. So for every
font: load it from Google Fonts via `<link>` AND always specify a strong web-safe fallback stack.
Online it's the distinctive font; offline it gracefully degrades to a good system font — never to
Times New Roman, never broken.
- Serif fallback stack: `Georgia, 'Times New Roman', serif`
- Sans fallback stack: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`

## The directions

**1. Editorial Trust** — for professional services, staffing, advisory, healthcare, finance-adjacent.
- Personality: credible, human, premium. Reads like a well-made magazine, not a brochure.
- Type: a serif display for headlines (e.g. Fraunces or Playfair Display → fallback Georgia, serif),
  clean humanist sans for body (e.g. Inter Tight or system-ui sans).
- Palette: warm off-white background (~#FBFAF7), deep ink text (~#1A1A1A), ONE confident accent
  (terracotta, deep teal, or forest). Lots of whitespace.
- Signature move: large type-led hero, one strong photo or color field, generous margins.

**2. Modern Tech** — for SaaS, IT, fintech, data, anything software-forward.
- Personality: sharp, confident, current.
- Type: a geometric grotesk for headlines (e.g. Space Grotesk or Sora → fallback system-ui sans),
  neutral sans body.
- Palette: cool near-black (#0B0F17) or crisp white, true gray ramp, ONE electric accent
  (indigo, cyan, or lime) used sparingly. NOT purple-on-white.
- Signature move: tight type, precise grid, subtle borders, a single bold accent moment.

**3. Bold Industrial** — for construction, data centers, logistics, trades, manufacturing.
- Personality: sturdy, no-nonsense, strong.
- Type: a strong condensed/grotesque for headlines (e.g. Archivo or Oswald → fallback
  'Arial Narrow', Helvetica, sans-serif), sturdy sans body.
- Palette: high-contrast dark sections, concrete grays, ONE safety accent (amber, signal orange).
- Signature move: big confident headlines, heavy section contrast, blocky cards.

**4. Refined Minimal** — for accounting, legal, premium B2B, anything that should feel quietly expensive.
- Personality: calm, precise, high-end.
- Type: one distinctive humanist sans throughout (e.g. Schibsted Grotesk or Instrument Sans →
  fallback system-ui sans), used with strong hierarchy.
- Palette: monochrome — white/near-white, a single deep neutral, a whisper of one accent.
- Signature move: extreme whitespace, restraint as the statement, impeccable alignment.

## How to choose
Match the direction to the buyer and the vertical (the staffing template's buyer is a busy hiring
manager → usually **Editorial Trust** or **Refined Minimal**). When in doubt, pick the one that
makes the brand feel most credible to *its* customer, then commit fully.
