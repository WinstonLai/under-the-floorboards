# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Under the Floorboards" is a static explainer site that helps non-technical business stakeholders understand data engineering complexity, trade-offs and decision factors. The audience is execs, PMs, analysts and ops, so copy must stay plain-language and jargon-free (jargon belongs in the glossary). Hosted on GitHub Pages from `main` (root): **merging to `main` publishes the live site** at https://winstonlai.github.io/under-the-floorboards/.

## Commands

There is no build step, package manager, linter or test suite. Plain HTML/CSS/vanilla JS.

```bash
python3 -m http.server 8000          # serve locally, then open http://localhost:8000
for f in assets/js/*.js assets/js/data/*.js; do node --check "$f"; done   # JS syntax check
```

Verify changes in a real browser (check the console for errors, light and dark themes, presenter mode on the home page and deep dives, and phone width around 390px with no horizontal scroll). If a localhost port shows another project's page, the browser has cached it, so use a different port.

## Architecture

**Shared shell injected by JS.** `assets/js/main.js` builds the header, nav, footer and skip link on every page from the `nav` array at its top. Pages contain only `<main>`. Every page's `<body>` must set:
- `data-page`: the id used to highlight the current nav item (e.g. `home`)
- `data-root`: the relative prefix to the site root (`""` for `index.html`, `"../"` for `pages/*` and `tools/*`)

To add a page, create the HTML with those attributes, link `assets/img/favicon.svg` in its `<head>` (prefixed like `data-root`), and add an entry to `nav` in `main.js`. The footer picks it up automatically.

**Script order per page:** Chart.js 4.4.1 (cdnjs, only on pages with charts) → `main.js` → page script. `main.js` exposes `window.UTF`. Page scripts use it, so don't duplicate:
- `store`: localStorage get/set/del wrapped in try/catch
- `toast`, `copyText`: clipboard with a fallback; never use `alert`/`prompt`
- `onVisible`: IntersectionObserver helper
- `themedChart(canvas, factory)` and `lazyChart(...)`: the latter builds the chart only when it scrolls into view
- `palette`, `onTheme`, `reduceMotion`

Page scripts:
- `home.js`: index scenes
- `pages.js`: all four deep dives. It feature-detects elements by id, and builds seesaws from `.seesaw-host` `data-*` attributes.
- `playground.js`, `estimator.js`, `checklist.js`, `glossary.js`: one per tool

**Charts must go through `themedChart`/`lazyChart`.** The `factory(palette)` callback is re-run to rebuild the chart when the theme toggles, so read colours from the `p` argument, never hard-code them. Palette values come from CSS variables and must stay **hex**, because code appends alpha by string concatenation (`p.brick + "22"`). To update data without a rebuild, mutate `holder.chart.data` and call `update()`.

**Theming.** All colours are CSS custom properties at the top of `assets/css/styles.css`. Dark mode is defined **twice**, once under `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])` and once under `:root[data-theme="dark"]`, so keep both blocks in sync. Inline SVG illustrations use `var(--token)` fills so they theme automatically.

**Animation conventions.**
- Add `.reveal` (optional delay classes `.d1`–`.d4`) or `data-inview` to an element; `main.js` adds `.in` when it scrolls into view. Style the end state off `.in`.
- SVG gotcha: a CSS `transform` (including keyframe animations) **overrides** an SVG element's `transform="translate(...)"` attribute. Put the position on an outer `<g>` and the CSS animation on an inner `<g>`.
- `prefers-reduced-motion` is respected globally in CSS and via `UTF.reduceMotion` in JS animations.

**Presenter mode (home page and the four deep dives).** Any page containing `.scene` (home) or `.slide` (deep dives) gets the presenter button; tools and the glossary deliberately have none. Each such element is one slide and needs a direct child `.container` or `.slide-box`, which is the part that gets scaled. `.slide-box` is `display: contents` outside presenter mode, so it never affects the web layout. `.slide` has no styles of its own either: scope slide styling under `body.presenting`. `P` or the header button toggles it (`?present=1` in the URL persists it), and arrow keys move between scenes. Add `.hide-present` to anything too long or decorative for a live walkthrough. Each scene is exactly one window tall: `fitScene` in `main.js` picks the container width and scale that best fill the window, so don't hand-tune font sizes for presenting. The more content a scene has, the smaller it renders. Below 880px wide, or if the scale would drop under 0.6, the scene gets `.scene-flow` and scrolls at natural size. Content that changes while presenting should reserve its largest size (see `.stage-panel`, `#ripple-status`), otherwise the slide rescales mid-talk.

**Editable content lives in data files** so non-developers can change it without touching logic:
- `assets/js/data/glossary-data.js`: `window.GLOSSARY` entries with `term`, optional `aka`, `def`, `ana` (analogy) and `care` (why you should care)
- `assets/js/data/estimator-questions.js`: `window.ESTIMATOR` holds the questions. Each option has `pts` (adds to the score), `work` (adds effort to the categories) and an optional `clarify` item. Size bands are set by cumulative `max` thresholds.
- Playground dials, presets, scoring weights and commentary rules are at the top of `playground.js`. Checklist fields are the `sections` array in `checklist.js`.

**localStorage keys:** `utf-theme`, `utf-playground`, `utf-estimator`, `utf-checklist`. The checklist pre-fills its title from the estimator's saved title.

## Content rules

- Every chart number is **illustrative**: label it with `<span class="illustrative">illustrative</span>` and never present it as an industry statistic or benchmark.
- Keep the house/plumbing metaphor as the main analogy. Deep dives reuse the same blocks: `.analogy`, `.callout.you` ("What this means for you"), `.callout.ask` ("Questions we'll ask you") and `.takeaway` ("Exec takeaway" on home scenes).
- Fictional, generic examples only. Don't reference a real company, and avoid vendor or tool names in the main copy.
