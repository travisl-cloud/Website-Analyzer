# Quality Rubric — how a page is scored

Modeled on the Awwwards judging dimensions, adapted for a clean-and-modern business site.
Used by the visual critique loop (Stage 4) and by Sloan (the design reviewer). Each dimension
is scored 1–5. A page is "demo-ready" at an average ≥ 4.0 with no dimension below 3 and no
hard QA failure.

## Dimensions

**1. Design & craft (taste)**
- 5: Deliberate type hierarchy, restrained cohesive palette, generous whitespace, looks like a
  real studio made it.
- 3: Clean but generic.
- 1: AI slop — purple gradient hero, flat hierarchy, crowded, mismatched radii.

**2. Hierarchy & focus**
- 5: One clear focal point per section; eye flows top to bottom; primary CTA obvious.
- 1: Everything competes; no clear path.

**3. Responsiveness**
- 5: Clean at 375 / 768 / 1440px; no overflow, no tiny tap targets.
- 1: Breaks or overflows on mobile.

**4. Content & conversion**
- 5: Outcome-led headlines, one clear CTA per page, scannable, social proof near asks, no filler.
- 1: Company-centric, no CTA, wall of text.

**5. Accessibility**
- 5: AA contrast, semantic HTML, alt text, visible focus states.
- 1: Low contrast, divs-for-everything, no alt text.

**6. Consistency across pages**
- 5: Identical nav/footer/buttons/type on every page (the design system held).
- 1: Each page looks like a different site.

## How the critic uses it
For each page screenshot, name the lowest-scoring dimensions, list the *specific* defects
(element + problem), and return corrected HTML. Stop when every dimension is ≥ 4 or after 2 passes.
