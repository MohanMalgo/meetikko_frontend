# MEETIKKO

A cinematic, scroll-driven landing page for a fictional dating / connection app.
React 19 + Vite 6 + GSAP ScrollTrigger + Lenis + Motion, in plain JavaScript.
No Three.js — every 3D effect is canvas-2D perspective projection or CSS 3D.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## Product concept

A mobile connection app for adults (18+) built on interest and vibe matching,
verified profiles, encrypted chat, and voice/video calls, funded by a coin
economy rather than a subscription. Meeting, matching and the first message are
free; coins only buy call minutes.

## Page structure

Pinned cinematic scenes alternate with still sections that answer them in plain
language — the moving parts carry the feeling, the still parts carry the facts.

| # | Section | id | Kind |
|---|---------|-----|------|
| 01 | The Signal — hero, Connection Core, store CTAs, live match card | `top` | pinned canvas |
| 02 | The Constellation — navigable 3D interest map | `constellation` | pinned canvas |
| 03 | The Vibe Matcher — interactive match simulator | `vibe-matcher` | interactive |
| 04 | Personality — contour sculpture morphing across traits | `personality` | pinned canvas |
| 05 | Compatibility — two particle fields converging into a score | `compatibility` | pinned canvas |
| 06 | The First Conversation — camera flight through 3D messages | `conversation` | pinned CSS 3D |
| 07 | Message → Voice → Video → Presence portal | `communication` | pinned canvas |
| 08 | Features — the four things, done properly | `features` | still |
| 09 | Trust — the shield assembling from particles | `trust` | pinned canvas |
| 10 | Safety in detail — pillars and numbers | `safety` | still |
| 11 | How it works — three steps on a drawn path | `how-it-works` | still |
| 12 | Love stories — horizontal cinematic scroll, duotoned photography | `stories` | horizontal pin |
| 13 | Coins — what is free, what costs, coin packs | `coins` | still |
| 14 | Your world gets bigger — 1,500-node network sphere | `network` | pinned canvas |
| 15 | FAQ | `faq` | still |
| 16 | Download — collapse to one point, portal transition | `download` | pinned canvas |

## Architecture

- `src/lib/` — GSAP registration, math/projection helpers, palette, media URLs, global pointer and scroll stores
- `src/hooks/` — `useLenis` (ticker-synced with ScrollTrigger), `useCanvas2D` (DPR sizing, viewport-gated rAF), `useScrollProgress`, media queries
- `src/animations/` — timelines kept out of JSX, each returning its own cleanup
- `src/sections/` — one folder per section, owning its canvas, data and copy
- `src/components/` — preloader, cursor, header, footer, magnetic button, particle field, floating message, store buttons, portal

## Performance and accessibility

Every canvas suspends when scrolled out of view or when the tab is hidden.
Photography is loaded lazily from a CDN at explicit sizes, over a gradient that
holds the frame if it never arrives. `prefers-reduced-motion` disables Lenis and
every scrub, and each scene paints one finished still frame instead of animating.
Every scene also has a screen-reader equivalent in text.

## Scroll budget

Pinned runway totals ~1290vh (down from ~3020vh in the first pass), and Lenis
runs at `wheelMultiplier: 1.25` — roughly half the wheel travel for the same page.

## Note

Meetikko is a fictional brand built as a design study. Legal pages are named in
the footer but not implemented, and no store links are live.
