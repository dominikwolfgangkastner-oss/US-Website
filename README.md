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

## Decisions
- **her/him on the website stays (W4, owner 7 Dec 2026, confirmed 10 Dec 2026).** The website is
  advertising and speaks about one common kind of couple; the home page says that US works for
  every couple where one partner has a cycle. The app itself stays neutral (rules in the app repo).
- **Graphic note (W5, 10 Dec 2026):** the chart SVG itself says "Not a forecast for any one
  person – not for contraception", so it holds even when the image is opened on its own.
