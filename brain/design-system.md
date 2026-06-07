# Design System

Defaults the generator uses unless the blueprint clearly calls for something else.
Edit this file to change the "house style" of every redesign you produce.

## Type
- Type is set by the chosen design direction (see design-directions.md) — pick distinctive,
  intentional fonts, NOT the generic defaults (avoid Inter/Roboto/Arial used with no point of view).
- Every font MUST have a strong web-safe fallback stack so the page looks intentional offline
  (serif → `Georgia, serif`; sans → `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`).
- Tight leading on big headlines. Body 16–18px, line-height ~1.6, measure ~65–70ch.

## Color
- Pick a 2–3 color palette anchored on ONE confident brand color + neutrals.
- If the current site has a usable brand color in its blueprint `colors`, build around it.
- Neutrals: near-black text (#111827), soft gray backgrounds (#f9fafb), white cards.
- Always meet WCAG AA contrast.

## Layout
- Max content width ~1200px, centered, with comfortable horizontal padding.
- Section vertical padding generous (py-16 to py-24 on desktop).
- Cards: subtle border or soft shadow, rounded-xl, never heavy drop shadows.

## Components
- Primary button: solid brand color, rounded-lg, clear hover state.
- Secondary button: outline or ghost.
- Sticky top nav that collapses to a hamburger on mobile.

## Imagery (offline-safe)
- Build visuals from CSS (gradients, color fields, shapes) and inline SVG. Do NOT hot-link external
  images (`<img src="https://…">`) — they break the moment the wifi does, and stock looks generic.
- Logo: a clean text logo or simple inline SVG mark — never a trademarked logo.

## Motion
- Keep it subtle: a little hover lift, smooth scroll. No autoplay carousels, no parallax gimmicks.

## Voice in placeholder copy
- Professional and human. Short sentences. Lead with the customer's outcome, not the company's history.
- No corporate filler (synergy, leverage, unlock, world-class, cutting-edge).
