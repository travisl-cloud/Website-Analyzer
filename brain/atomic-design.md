# Atomic Design — recreate on a system, not page-by-page

Encodes Brad Frost's Atomic Design. This is *the* method that makes a multi-page recreation
coherent instead of 12 one-off mockups that drift. The whole site is generated from ONE
extracted design system.

## The levels
1. **Tokens** — the raw decisions: color values, type scale, spacing scale, radii, shadows.
2. **Atoms** — buttons, inputs, labels, links, icons, a single heading.
3. **Molecules** — small groups: a nav item + dropdown, a card (image + heading + text + CTA).
4. **Organisms** — full sections: the nav bar, the hero, a services grid, a testimonial band, the footer.
5. **Templates** — page skeletons (home, services, about, contact) made of organisms.
6. **Pages** — templates filled with the real, extracted content.

## How this pipeline uses it
- **Stage 2 (extract)** distills the captured site into ONE `design-system.json`: tokens + a
  component inventory (which organisms the site needs) + the page list + nav structure + brand voice.
- **Stage 3 (generate)** builds every page from that same system. Same nav, same button style, same
  type scale on every page. That shared source of truth is what makes it look like one real site.

## Rules
- Define a component once; reuse it on every page. The nav and footer must be identical across pages.
- A page is content poured into a template — don't reinvent layout per page.
- If a needed component isn't in the inventory, add it to the system, don't one-off it inline.
- Internal navigation links must point to the other generated pages (relative `.html` links).
