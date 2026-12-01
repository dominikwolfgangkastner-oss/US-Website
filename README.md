# US – website

Static website for the iPhone app US. Plain HTML and CSS: no scripts, no cookies,
no analytics, no external fonts or CDNs. Hosted free on GitHub Pages (once activated).

## Change a text
1. Edit the fragment in `pages/` (`en/`, `de/`, `legal/`). The first line of each file holds
   the page title and description.
2. Rebuild: `node tools/build.mjs` (writes `site/*.html` – never edit those directly).
3. Check: `node tools/check-links.mjs` (add `--offline` to skip external links).

## Folders
| Path | What |
|---|---|
| `pages/` | page content (source) |
| `site/` | the published website (generated HTML + `assets/`) |
| `site/assets/style.css` | the only stylesheet (edit directly) |
| `tools/make-chart.mjs` | builds graphic 1 `site/assets/chart-28-{en,de}.svg` – the chart text lives here, the image descriptions (`alt`) in `pages/*/home.html` and `pages/*/knowledge.html` |
| `tools/make-icons.cjs` | small icons from the app icon (one-off, needs `sharp`) |
| `deploy/pages.yml` | GitHub Pages workflow – **not active** until moved to `.github/workflows/` |

Node 22 or later, no `npm install` needed.
