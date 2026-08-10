# Rifky Nurfaishal — Portfolio

Personal portfolio site for **Rifky Nurfaishal**, Full-Stack Developer & Infrastructure Engineer. Built as a single-page, dark-mode-first site showcasing SaaS bot rental platforms (WhatsApp & Telegram), an AI content studio project, and VPS/infrastructure work.

**Live site:** _(add your deployed URL here once live)_

## Tech Stack

This is a **zero-build** project — no bundler, no `npm install`, no build step. Everything runs directly in the browser via CDN.

| Purpose   | Library                                                                                                                 | Loaded via                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Styling   | [Tailwind CSS v4](https://tailwindcss.com/)                                                                             | `@tailwindcss/browser` CDN (in-browser JIT compiler) |
| Animation | [GSAP 3](https://gsap.com/) + ScrollTrigger                                                                             | jsDelivr CDN                                         |
| Icons     | [Phosphor Icons](https://phosphoricons.com/), [Devicon](https://devicon.dev/), [Simple Icons](https://simpleicons.org/) | unpkg / jsDelivr CDN                                 |
| Fonts     | Bricolage Grotesque, Plus Jakarta Sans                                                                                  | Google Fonts                                         |

No frameworks (React/Vue/etc.), no CSS preprocessor, no package manager. Markup, styles, and behavior live in plain `.html`, `.css`, and `.js` files.

## Project Structure

```
.
├── index.html              # All markup, plus the Tailwind @theme config and component classes
├── css/
│   └── style.css           # Hand-written CSS: animations, liquid-glass effects, marquee, hover states
├── js/
│   ├── main.js              # GSAP entrance animations, ScrollTrigger reveals, marquee logic,
│   │                         # magnetic buttons, mobile menu, active-nav-link tracking
│   └── i18n.js               # Auto EN → ID translation (see below)
├── assets/
│   ├── image/                # Project screenshots (WebP)
│   └── favicon/              # Favicon set + site.webmanifest
└── prd.md                    # Original product requirements doc for this site
```

## Language: Auto EN → ID

The site is authored in **English by default**. If a visitor's browser language or timezone indicates Indonesia, `js/i18n.js` silently swaps the visible text for Indonesian equivalents — no toggle button, no page reload.

**How it works:**

- Every translatable element carries a `data-i18n-id="..."` attribute holding the Indonesian version of its content.
- On page load, `i18n.js` checks `navigator.language` and the browser's IANA timezone (`Asia/Jakarta`, `Asia/Makassar`, etc.). If either matches Indonesia, it replaces each element's `innerHTML` with its `data-i18n-id` value.
- This runs synchronously _before_ GSAP's entrance animations fire, so there's no flash of English text before the swap.

**To edit copy:** update both the visible English text _and_ the matching `data-i18n-id` attribute in `index.html` — they're independent strings, not auto-translated.

## Animation Philosophy: "Rich but Lightweight"

All motion in this site follows one hard rule: **only animate `transform` and `opacity`.** Never `width`, `height`, `margin`, `padding`, `top`, `left`, or `box-shadow` — those trigger layout/paint work that tanks frame rate, especially on lower-end mobile devices.

In practice:

- Scroll reveals (`ScrollTrigger`) fade + translate elements in once, then stop (`once: true`) so they don't keep costing frames after they've played.
- The hero headline uses a masked line-reveal (`overflow: hidden` + `translateY`), not a height animation.
- Project card images pan on hover via `transform: translateY()`, not by resizing.
- The tech-stack marquee is a pure CSS `@keyframes` loop animating `transform: translateX()` — no JavaScript runs per frame. Clicking a pagination arrow hands control to GSAP only for that interaction, then returns it to CSS.
- Card hover states (lift, border glow) animate `transform` and `color`/`border-color` (a composited, cheap property), never geometry.

## Content Notes

- **Project descriptions** (RNFBOT, Nexus Cube, the WhatsApp/Telegram bots) describe real, currently-running systems. If a project's feature set changes, update both the English text and its `data-i18n-id` counterpart.
- **CV button** links to a Google Drive file. Swap the `href` in the "Download CV" button in `index.html` if the CV moves.
- **Contact email / socials** are hardcoded in the Contact section — update directly in `index.html` if they change.

## Deployment

Static site, deploy anywhere that serves plain files: **Vercel**, Netlify, GitHub Pages, Cloudflare Pages, etc. No build command needed — the output directory _is_ the repo root.

For Vercel specifically: import the repo, leave the build command empty, and set the output directory to `.` (root).

## License

Personal project — all rights reserved. Feel free to reference the structure, but the content and branding belong to Rifky Nurfaishal.
