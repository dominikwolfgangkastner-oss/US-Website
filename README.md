# US – website

Static website for the iPhone app US. Plain HTML and CSS: no scripts, no cookies,
no analytics, no external fonts or CDNs. Hosted free on GitHub Pages.

## Change a text
1. Edit the fragment in `pages/` (`en/`, `de/`, `legal/`). The first line of each file holds
   the page title and description.
2. Rebuild: `node tools/build.mjs` (writes `site/*.html` – never edit those directly).
3. Check: `node tools/check-links.mjs` (add `--offline` to skip external links).

## Beta and launch texts (order AK, 23 Dec 2026)
Some texts hold only now (beta) or only from the App Store launch on (US Plus, export, German app).
In `pages/` they are marked, also inside a sentence:
- `<!--beta-->…<!--/beta-->` – shown now, left out at launch.
- `<!--launch-->…<!--/launch-->` – prepared, left out now (not even in the HTML source).

`node tools/build.mjs` builds the beta site (default). At launch: `LAUNCH=1 node tools/build.mjs`, check,
then remove the markers (and the beta parts) from `pages/` in one commit.

## Folders
| Path | What |
|---|---|
| `pages/` | page content (source) |
| `site/` | the published website (generated HTML + `assets/`) |
| `site/assets/style.css` | the only stylesheet (edit directly) |
| `tools/make-graphics.mjs` | Background graphics (month, day, life, moods + upright moods for phones), EN/DE |
| `tools/make-chart.mjs` | (old, not used since W2) builds graphic 1 `site/assets/chart-28-{en,de}.svg` – the chart text lives here, the image descriptions (`alt`) in `pages/*/home.html` and `pages/*/knowledge.html` |
| `tools/make-icons.cjs` | small icons from the app icon (one-off, needs `sharp`) |
| `.github/workflows/pages.yml` | GitHub Pages workflow: every push to `main` publishes `site/` |

Node 22 or later, no `npm install` needed.

## Decisions
- **Neutral for all couples (relaunch W2, 21 Dec 2026)** – replaces the earlier "her/him stays" (W4):
  visible texts and image descriptions say "you / your partner" or "the other person".
- **Relaunch W2:** pages Home · Background · Privacy · FAQ & Support. Old addresses (`knowledge.html`,
  `faq.html`, `de/wissen.html`, `de/faq.html`) forward; `support.html` stays the support address
  (App Store Connect, app). Graphics: `node tools/make-graphics.mjs`; widget pictures:
  `node tools/make-images.cjs <sharp> <render dir>`. No price and no "free" anywhere.
- **Graphic note (W5, 10 Dec 2026):** the chart SVG itself says "Not a forecast for any one
  person – not for contraception", so it holds even when the image is opened on its own.
