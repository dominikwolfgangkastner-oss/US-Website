// Builds the static pages in site/ from the content fragments in pages/.
// Output is plain HTML + CSS: no scripts, no external resources, no cookies.
// Each fragment starts with one line: <!-- title: … | description: … -->
// Usage: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(root, 'site');
// Live address (GitHub Pages, since 10 Dec 2026, order I2). Case matters: /us-website/ is 404.
const BASE = 'https://dominikwolfgangkastner-oss.github.io/US-Website/';
const abs = (path) => BASE + path.replace(/(^|\/)index\.html$/, '$1');

// Same page in both languages: [English path, German path] (relative to site/).
const PAGES = [
  { key: 'home', en: 'index.html', de: 'de/index.html' },
  // Relaunch (order W2, 21 Dec 2026): "Knowledge" became "Background"; FAQ and Support are one page
  // at the support address (App Store Connect and the app link to support.html).
  { key: 'background', en: 'background.html', de: 'de/hintergrund.html' },
  { key: 'privacy', en: 'privacy-by-design.html', de: 'de/privatsphaere.html' },
  { key: 'support', en: 'support.html', de: 'de/support.html' },
  // Privacy policy of the app (order J, 10 Dec 2026): own page per language, not in the menu.
  { key: 'app-privacy', en: 'app-privacy.html', de: 'de/app-datenschutz.html' }
];
// Legal pages: German first with English below (Austrian law), one file each.
const LEGAL = [
  { key: 'impressum', file: 'impressum.html' },
  { key: 'datenschutz', file: 'datenschutz.html' }
];

// Old addresses keep working: a small page that forwards (no script, meta refresh + link).
const REDIRECTS = [
  { from: 'knowledge.html', to: 'background.html', lang: 'en' },
  { from: 'de/wissen.html', to: 'de/hintergrund.html', lang: 'de' },
  { from: 'faq.html', to: 'support.html', lang: 'en' },
  { from: 'de/faq.html', to: 'de/support.html', lang: 'de' }
];

const NAV = {
  en: [['home', 'Home'], ['background', 'Background'], ['privacy', 'Privacy'], ['support', 'FAQ & Support']],
  de: [['home', 'Start'], ['background', 'Hintergrund'], ['privacy', 'Privatsphäre'], ['support', 'Fragen & Support']]
};
// The beta (order W2): TestFlight public link; later replaced by the App Store badge.
const BETA = 'https://testflight.apple.com/join/pq142rdV';
const UI = {
  en: { skip: 'Skip to content', nav: 'Main', switchTo: 'Deutsch', impressum: 'Imprint (Impressum)', privacy: 'Website privacy policy (Datenschutz)', appPrivacy: 'App privacy policy', foot: 'US – together through the cycle. Estimates – not for contraception or planning a pregnancy.' },
  de: { skip: 'Zum Inhalt', nav: 'Hauptmenü', switchTo: 'English', impressum: 'Impressum', privacy: 'Datenschutz Website', appPrivacy: 'Datenschutz App', foot: 'US – zusammen durch den Zyklus. Schätzungen – nicht zur Verhütung oder Schwangerschaftsplanung.' }
};

// The support address: every character as an HTML entity, so simple address harvesters
// do not find it. Order W2 (21 Dec 2026): no hidden ".nospam" decoy any more – without CSS
// (reader view, search previews, text browsers) it showed a wrong address.
const enc = (s) => [...s].map((c) => `&#${c.codePointAt(0)};`).join('');
const USER = 'supportuscycle', HOST = 'gmail.com';
const EMAIL = `<a href="${enc('mailto:')}${enc(USER)}&#64;${enc(HOST)}">${enc(USER)}&#64;${enc(HOST)}</a>`;

const rel = (from, to) => {
  const up = from.split('/').length - 1;
  return '../'.repeat(up) + to;
};

// Order AK (23 Dec 2026): texts that hold only for the beta or only from the App Store launch on.
// In pages/: <!--beta-->…<!--/beta--> and <!--launch-->…<!--/launch--> (also inside a sentence).
// Default build = beta: launch parts are left out completely (not even in the HTML source).
// At launch: LAUNCH=1 node tools/build.mjs – beta parts are left out, launch parts shown.
const LAUNCH = process.env.LAUNCH === '1';
function stage(text) {
  const [drop, keep] = LAUNCH ? ['beta', 'launch'] : ['launch', 'beta'];
  return text
    .replace(new RegExp(`<!--${drop}-->[\\s\\S]*?<!--/${drop}-->\\n?`, 'g'), '')
    .replace(new RegExp(`<!--/?${keep}-->`, 'g'), '');
}

function readFragment(path) {
  const raw = stage(readFileSync(join(root, 'pages', path), 'utf8'));
  const m = raw.match(/^<!--\s*title:\s*(.*?)\s*\|\s*description:\s*(.*?)\s*-->\r?\n/);
  if (!m) throw new Error(`missing header line in pages/${path}`);
  return { title: m[1], description: m[2].replaceAll('"', '&quot;'), body: raw.slice(m[0].length).replaceAll('{{EMAIL}}', EMAIL).replaceAll('{{BETA}}', BETA) };
}

function layout({ lang, file, other, otherLang, current, title, description, body }) {
  const ui = UI[lang];
  const pageOf = (key) => PAGES.find((p) => p.key === key)[lang];
  const nav = NAV[lang].map(([key, label]) => `<li><a href="${rel(file, pageOf(key))}"${key === current ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<!doctype html>
<!-- generated by tools/build.mjs from pages/ – edit there, not here -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#FFF6EE">
<link rel="canonical" href="${abs(file)}">
${other ? `<link rel="alternate" hreflang="${lang}" href="${abs(file)}">
<link rel="alternate" hreflang="${otherLang}" href="${abs(other)}">
<link rel="alternate" hreflang="x-default" href="${abs(lang === 'en' ? file : other)}">
` : ''}<link rel="icon" href="${rel(file, 'assets/favicon-32.png')}" type="image/png">
<link rel="apple-touch-icon" href="${rel(file, 'assets/icon-180.png')}">
<link rel="stylesheet" href="${rel(file, 'assets/style.css')}">
</head>
<body>
<a class="skip" href="#main">${ui.skip}</a>
<header class="top">
<div class="wrap">
<a class="brand" href="${rel(file, pageOf('home'))}"><img src="${rel(file, 'assets/icon-180.png')}" alt="" width="36" height="36">US</a>
<nav aria-label="${ui.nav}"><ul class="nav">${nav}</ul></nav>
${other ? `<a class="lang" href="${rel(file, other)}" hreflang="${otherLang}" lang="${otherLang}">${ui.switchTo}</a>` : ''}
</div>
</header>
<main id="main" class="wrap">
${body.trim()}
</main>
<footer class="foot">
<div class="wrap">
<p>${ui.foot}</p>
<a href="${rel(file, 'impressum.html')}">${ui.impressum}</a>
<a href="${rel(file, pageOf('app-privacy'))}">${ui.appPrivacy}</a>
<a href="${rel(file, 'datenschutz.html')}">${ui.privacy}</a>
</div>
</footer>
</body>
</html>
`;
}

function write(file, html) {
  mkdirSync(dirname(join(SITE, file)), { recursive: true });
  writeFileSync(join(SITE, file), html);
}

for (const p of PAGES) {
  for (const lang of ['en', 'de']) {
    const otherLang = lang === 'en' ? 'de' : 'en';
    const frag = readFragment(`${lang}/${p.key}.html`);
    write(p[lang], layout({ lang, file: p[lang], other: p[otherLang], otherLang, current: p.key, ...frag }));
  }
}
for (const l of LEGAL) {
  const frag = readFragment(`legal/${l.key}.html`);
  write(l.file, layout({ lang: 'de', file: l.file, other: null, current: null, ...frag }));
}
for (const r of REDIRECTS) {
  const to = rel(r.from, r.to);
  write(r.from, `<!doctype html>
<!-- generated by tools/build.mjs – this address moved (order W2) -->
<html lang="${r.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${r.lang === 'de' ? 'Weitergeleitet' : 'Moved'} – US</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${abs(r.to)}">
<meta http-equiv="refresh" content="0; url=${to}">
</head>
<body>
<p><a href="${to}">${r.lang === 'de' ? 'Diese Seite ist umgezogen – hier weiter.' : 'This page has moved – continue here.'}</a></p>
</body>
</html>
`);
}
console.log(`built ${PAGES.length * 2 + LEGAL.length} pages, ${REDIRECTS.length} forwards`);
