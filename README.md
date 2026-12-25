# Under the Floorboards

**You see the tap. We build the plumbing.**

🔗 **Live site: https://winstonlai.github.io/under-the-floorboards/**

A visual, interactive guide that helps business users, stakeholders and other non-technical colleagues understand the complexity, trade-offs and decisions behind data engineering. The goal is that both sides can agree on data work with a shared understanding.

## What's inside

| Page | Purpose |
|---|---|
| `index.html` | A 5-minute illustrated story: the hidden work, the journey of a number, definitions, trade-offs, life after launch, why we ask questions. Includes **presenter mode** (press `P` or click the screen icon) for live meetings, also available on the four deep dives in `pages/`. |
| `pages/lifecycle.html` | Deep dive: source → ingest → clean → model → serve → monitor (restaurant supply-chain analogy). |
| `pages/tradeoffs.html` | Deep dive: freshness vs cost, speed vs quality, build vs buy, flexibility vs governance. Interactive seesaws. |
| `pages/quality.html` | Deep dive: six data-quality checks, metric definitions, the "ripple effect" lineage demo, cost of late fixes. |
| `pages/operations.html` | Deep dive: cloud cost meter, incident anatomy, security levels, technical debt. |
| `tools/playground.html` | Trade-off playground: sliders → effort / cost / risk / upkeep chart with plain-language commentary. |
| `tools/estimator.html` | Request-to-reality estimator: 10 questions → size (S/M/L/XL), hidden-work breakdown, "clarify first" list. |
| `tools/checklist.html` | Requirements brief: fill in, autosave locally, copy as Markdown or print to PDF with sign-off lines. |
| `tools/glossary.html` | 30+ jargon terms with plain definitions, everyday analogies and "why you should care". |

All numbers in charts are **illustrative**. They show the shape of a trade-off, not a benchmark.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Host anywhere static: GitHub Pages (Settings → Pages → deploy from `main`, root), Netlify, S3, or an internal web server.

The only external dependencies are Google Fonts and Chart.js 4.4.1 from cdnjs. Pages still work offline, but without charts and with fallback fonts.

## Customise

- **Glossary terms:** `assets/js/data/glossary-data.js`
- **Estimator questions, weights, size bands:** `assets/js/data/estimator-questions.js`
- **Playground weights and commentary:** top of `assets/js/playground.js`
- **Checklist questions:** `sections` array in `assets/js/checklist.js`
- **Navigation, header, footer:** `assets/js/main.js` (injected on every page)
- **Colours, fonts, dark mode:** CSS variables at the top of `assets/css/styles.css`

## Structure

```
index.html
pages/      deep-dive pages
tools/      interactive tools
assets/css/styles.css
assets/js/  main.js (shared), home.js, pages.js, playground.js, estimator.js, checklist.js, glossary.js
assets/js/data/  editable content
```

Accessibility: semantic HTML, keyboard-navigable controls, ARIA labels on charts and illustrations, `prefers-reduced-motion` respected, light/dark themes.
