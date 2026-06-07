# Refactoring UI — the house design brain

Encodes the principles of *Refactoring UI* (Adam Wathan & Steve Schoger). This is the #1
reference for making output look professionally designed. The generator and the critic both
read this file. When in doubt, follow these rules.

## Start with a feature, not a layout
Design a real component with real content first (a hero, a service card), not an empty wireframe.
Never use lorem ipsum — use the actual extracted copy from the site.

## Hierarchy is everything
- De-emphasize, don't just emphasize. Make secondary text gray, not just smaller.
- Establish hierarchy with **font weight + color**, not size alone. Two weights (e.g. 400 + 600)
  and two-to-three text colors (near-black, gray-600, gray-400) carry most of the work.
- Don't use a `<h1>`-sized everything. One clear focal point per section.

## Use a system, limit choices
- **Spacing:** pick from a fixed scale (4, 8, 12, 16, 24, 32, 48, 64, 96px). Never eyeball arbitrary values.
- **Type scale:** ~6 sizes total (e.g. 12, 14, 16, 18, 24, 30, 36, 48). Don't invent in-between sizes.
- **Color:** ONE confident accent color + a full gray ramp + white. Avoid a rainbow.
- Line-height: tight on big headings (1.1), relaxed on body (1.5–1.6). Body max-width ~65–70ch.

## Whitespace
- Start with too much, remove if needed. Generous section padding (py-16 to py-24 desktop).
- Give elements room to breathe; crowding reads as cheap.

## Color
- Greys are not all the same — use a true ramp (50→900). Text is rarely pure black (#111827 is better).
- Backgrounds: white cards on a soft gray (#f9fafb) section, or vice versa, for gentle separation.
- The accent color is for ONE job: the primary action. Don't spray it everywhere.
- Always meet WCAG AA contrast (4.5:1 body text).

## Depth & edges
- Prefer subtle shadows over heavy borders for separation. Soft, low shadows (not hard drop shadows).
- Rounded corners consistently (e.g. rounded-lg / rounded-xl), not mixed radii.

## Images & empty states
- If a real image isn't available, use a tasteful solid color block or simple SVG shape — never a
  broken hotlink and never a random stock photo.

## The "is it AI slop?" test (avoid these)
- Generic fonts as a crutch (Inter/Roboto/Arial everywhere with no intent).
- Purple-gradient-on-white hero (the #1 tell of generated design).
- Even, flat spacing with no hierarchy; every card identical; centered everything.
Pick deliberate type, a cohesive palette, and clear hierarchy instead.
