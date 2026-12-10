// Graphic 1 "28 days: her vs. him" as a plain SVG (English and German).
// Schematic: each curve is drawn on its own scale (0 = low, 1 = its own peak).
// Cycle shapes follow the typical (median) day-by-day values in
// Häggström M. (2014), WikiJournal of Medicine 1(1), doi:10.15347/wjm/2014.001.
// Testosterone: morning peak, evening low (Brambilla et al. 2009; Diver et al. 2003);
// the drawn swing (about 38 % of the peak) is larger than the 20–25 % between 8:00 and
// 16:00 (Brambilla), as the 24 h measurements (Diver) found a larger swing over the whole day.
// Colour-safe: every curve also differs by line pattern and carries a direct label;
// each hormone label has a short plain-words note (order I, 9 Dec 2026).
// Usage: node tools/make-chart.mjs  → site/assets/chart-28-en.svg, chart-28-de.svg
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'site', 'assets');

// Typical values per cycle day 1–28 (ovulation about day 14–15), rounded.
const DATA = {
  e2: [45, 45, 47, 50, 55, 60, 68, 78, 90, 110, 140, 180, 215, 180, 110, 95, 105, 120, 135, 145, 150, 148, 140, 125, 110, 90, 70, 55],
  p4: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.45, 0.5, 0.8, 1.5, 3, 5, 7.5, 9.5, 11, 12, 11.5, 10.5, 9, 7, 4.5, 2.5, 1],
  lh: [5, 5, 5, 5, 5, 5, 5, 5, 5.2, 5.5, 6, 9, 25, 45, 20, 9, 7, 6, 5.5, 5, 5, 4.8, 4.6, 4.5, 4.4, 4.2, 4.1, 4],
  fsh: [7, 7.5, 7.5, 7, 6.5, 6, 5.5, 5.2, 5, 5, 5.2, 6, 9, 12, 8, 5.5, 4.5, 3.8, 3.8, 3.8, 3.8, 3.8, 3.8, 3.8, 4, 4.5, 5.5, 6.5]
};

const T = {
  en: {
    title: '28 days: her vs. him',
    desc: 'A simple chart over 28 days. Top: four hormones of a menstrual cycle rise and fall over the month. Estradiol, a form of estrogen, peaks before ovulation and again in the second half. LH, which triggers ovulation, and FSH, which helps egg sacs grow, peak sharply around ovulation. Progesterone rises in the second half. Bottom: testosterone in men follows a daily rhythm, high in the morning and lower in the evening, and looks the same every day of the month. Each line has its own scale. Not a forecast for any one person – not for contraception.',
    her: 'HER · a menstrual cycle',
    him: 'HIM · testosterone',
    himNote: 'up in the morning, down by evening – every day the same',
    names: { e2: 'Estradiol', p4: 'Progesterone', lh: 'LH', fsh: 'FSH', t: 'Testosterone' },
    notes: { e2: '(estrogen)', p4: 'high after ovulation', lh: 'triggers ovulation', fsh: 'helps egg sacs grow' },
    phases: ['Period', 'First half (follicular)', 'Ovulation (about)', 'Second half (luteal)'],
    day: 'Day',
    yAxis: 'each line on its own scale',
    foot1: 'A simple drawing – every body is different. Each line has its own scale, so heights can’t be compared. 28 days are shown to keep it simple. Only about 13% of cycles last exactly 28 days (Bull 2019).',
    foot2: 'Sources: typical daily values from Häggström 2014, smoothed. Testosterone rhythm simplified from Brambilla 2009 and Diver 2003.',
    foot0: 'Not a forecast for any one person – not for contraception.'
  },
  de: {
    title: '28 Tage: sie vs. er',
    desc: 'Eine einfache Grafik über 28 Tage. Oben: Vier Hormone eines Menstruationszyklus steigen und fallen über den Monat. Östradiol, eine Form von Östrogen, hat vor dem Eisprung einen Gipfel und in der zweiten Hälfte einen zweiten. LH, das den Eisprung auslöst, und FSH, das Eibläschen reifen lässt, haben um den Eisprung eine steile Spitze. Progesteron, das Gelbkörperhormon, steigt in der zweiten Hälfte. Unten: Testosteron bei Männern folgt einem Tagesrhythmus, morgens hoch, abends niedriger, und sieht an jedem Tag des Monats gleich aus. Jede Linie hat ihre eigene Skala. Keine Vorhersage für einzelne Personen – nicht zur Verhütung.',
    her: 'SIE · ein Menstruationszyklus',
    him: 'ER · Testosteron',
    himNote: 'morgens hoch, abends tiefer – jeden Tag gleich',
    names: { e2: 'Östradiol', p4: 'Progesteron', lh: 'LH', fsh: 'FSH', t: 'Testosteron' },
    notes: { e2: '(Östrogen)', p4: '(Gelbkörperhormon)', lh: 'löst den Eisprung aus', fsh: 'lässt Eibläschen reifen' },
    phases: ['Periode', 'Erste Hälfte (Follikelphase)', 'Eisprung (ca.)', 'Zweite Hälfte (Lutealphase)'],
    day: 'Tag',
    yAxis: 'jede Linie auf eigener Skala',
    foot1: 'Vereinfacht gezeichnet – jeder Körper ist anders. Jede Linie hat ihre eigene Skala, die Höhen lassen sich nicht vergleichen. Der Einfachheit halber 28 Tage. Nur etwa 13 % der Zyklen dauern genau 28 Tage (Bull 2019).',
    foot2: 'Quellen: typische Tageswerte nach Häggström 2014, geglättet. Testosteron-Tagesrhythmus vereinfacht nach Brambilla 2009 und Diver 2003.',
    foot0: 'Keine Vorhersage für einzelne Personen – nicht zur Verhütung.'
  }
};

const STYLE = {
  e2: { color: '#B5174E', dash: '', width: 3.5 },
  p4: { color: '#8A5300', dash: '12 7', width: 3 },
  lh: { color: '#1D52C4', dash: '2 6', width: 3.5, cap: 'round' },
  fsh: { color: '#22704F', dash: '14 5 3 5', width: 2.5 },
  t: { color: '#2B3A5C', dash: '', width: 2.5 }
};

const W = 960, H = 640;
const X0 = 70, X1 = 930;            // plot area left/right
const TOP = { y0: 96, y1: 316 };    // her panel (y1 = baseline)
const BOT = { y0: 404, y1: 504 };   // his panel
const dayX = (d) => X0 + ((d - 1) / 27) * (X1 - X0);
const f = (n) => Math.round(n * 10) / 10;

// Catmull-Rom → cubic Bézier through the points (smooth, passes every value).
function smooth(pts) {
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

function herPoints(key) {
  const v = DATA[key], max = Math.max(...v);
  return v.map((x, i) => [dayX(i + 1), TOP.y1 - (x / max) * (TOP.y1 - TOP.y0)]);
}

function hisPoints() {
  // Hourly samples, peak around 07:00, low around 19:00; level relative to the own peak.
  const pts = [];
  for (let h = 0; h <= 27 * 24; h += 1) {
    const level = 0.81 + 0.19 * Math.cos((2 * Math.PI * (h - 7)) / 24);
    pts.push([X0 + (h / (27 * 24)) * (X1 - X0), BOT.y1 - level * (BOT.y1 - BOT.y0)]);
  }
  return pts;
}

function path(d, s) {
  return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''} stroke-linecap="${s.cap ?? 'butt'}" stroke-linejoin="round"/>`;
}

// Name in bold, with a short plain-words note on the line below.
function label(x, y, text, color, anchor = 'start', note = '') {
  const second = note ? `<tspan x="${f(x)}" dy="18" font-size="14" font-weight="500">${note}</tspan>` : '';
  return `<text x="${f(x)}" y="${f(y)}" fill="${color}" font-size="17" font-weight="700" text-anchor="${anchor}">${text}${second}</text>`;
}

function svg(lang) {
  const t = T[lang];
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d" lang="${lang}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">`);
  parts.push(`<title id="t">${t.title}</title><desc id="d">${t.desc}</desc>`);
  parts.push(`<rect width="${W}" height="${H}" rx="20" fill="#FFFFFF"/>`);

  // Phase strip above her panel (text + thin bars; no colour needed to read it).
  const bands = [[1, 5, t.phases[0]], [1, 13, t.phases[1]], [14, 15, t.phases[2]], [15, 28, t.phases[3]]];
  const rows = [44, 66, 44, 66];
  bands.forEach(([a, b, name], i) => {
    const y = rows[i];
    const xa = dayX(a) - (a === 14 ? 6 : 0), xb = dayX(b) + (b === 15 && a === 14 ? 6 : 0);
    parts.push(`<line x1="${f(xa)}" y1="${y + 6}" x2="${f(xb)}" y2="${y + 6}" stroke="#5A6375" stroke-width="2"/>`);
    parts.push(`<line x1="${f(xa)}" y1="${y + 1}" x2="${f(xa)}" y2="${y + 11}" stroke="#5A6375" stroke-width="2"/><line x1="${f(xb)}" y1="${y + 1}" x2="${f(xb)}" y2="${y + 11}" stroke="#5A6375" stroke-width="2"/>`);
    const cx = i === 0 ? xa + 4 : i === 1 ? (dayX(6) + xb) / 2 : (xa + xb) / 2;
    parts.push(`<text x="${f(cx)}" y="${y - 2}" fill="#3B4252" font-size="14" text-anchor="${i === 0 ? 'start' : 'middle'}">${name}</text>`);
  });

  // Her panel.
  parts.push(`<line x1="${X0}" y1="${TOP.y1}" x2="${X1}" y2="${TOP.y1}" stroke="#8A93A6" stroke-width="1.5"/>`);
  parts.push(`<text x="20" y="${(TOP.y0 + TOP.y1) / 2}" fill="#1C212E" font-size="15" font-weight="700" transform="rotate(-90 20 ${(TOP.y0 + TOP.y1) / 2})" text-anchor="middle">${t.her}</text>`);
  parts.push(`<text x="44" y="${(TOP.y0 + TOP.y1) / 2}" fill="#5A6375" font-size="12" transform="rotate(-90 44 ${(TOP.y0 + TOP.y1) / 2})" text-anchor="middle">${t.yAxis}</text>`);
  for (const key of ['fsh', 'lh', 'p4', 'e2']) parts.push(path(smooth(herPoints(key)), STYLE[key]));
  // Direct labels next to each curve's peak.
  parts.push(label(dayX(12.2), TOP.y0 + 4, t.names.e2, STYLE.e2.color, 'end', t.notes.e2));
  parts.push(label(dayX(14.7), TOP.y0 + 4, t.names.lh, STYLE.lh.color, 'start', t.notes.lh));
  parts.push(label(dayX(23.3), TOP.y0 + 12, t.names.p4, STYLE.p4.color, 'start', t.notes.p4));
  parts.push(label(dayX(1.6), TOP.y1 - 0.4 * (TOP.y1 - TOP.y0), t.names.fsh, STYLE.fsh.color, 'start', t.notes.fsh));

  // His panel.
  parts.push(`<line x1="${X0}" y1="${BOT.y1}" x2="${X1}" y2="${BOT.y1}" stroke="#8A93A6" stroke-width="1.5"/>`);
  parts.push(`<text x="${X0}" y="${BOT.y0 - 26}" fill="#1C212E" font-size="15" font-weight="700">${t.him}<tspan fill="#5A6375" font-weight="400"> – ${t.himNote}</tspan></text>`);
  parts.push(path(smooth(hisPoints()), STYLE.t));

  // Shared day axis.
  for (const d of [1, 7, 14, 21, 28]) {
    const x = dayX(d);
    parts.push(`<line x1="${f(x)}" y1="${TOP.y1}" x2="${f(x)}" y2="${TOP.y1 + 6}" stroke="#8A93A6" stroke-width="1.5"/><text x="${f(x)}" y="${TOP.y1 + 24}" fill="#3B4252" font-size="14" text-anchor="middle">${t.day} ${d}</text>`);
    parts.push(`<line x1="${f(x)}" y1="${BOT.y1}" x2="${f(x)}" y2="${BOT.y1 + 6}" stroke="#8A93A6" stroke-width="1.5"/><text x="${f(x)}" y="${BOT.y1 + 24}" fill="#3B4252" font-size="14" text-anchor="middle">${t.day} ${d}</text>`);
  }

  // Footnotes (wrapped by hand to stay inside the frame).
  const wrap = (s, max) => { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w; } out.push(line.trim()); return out; };
  // Line 1: the "not a forecast" note, bold, so the SVG says it even when opened alone (W5).
  let y = 554;
  parts.push(`<text x="${X0 - 40}" y="${y}" fill="#1C212E" font-size="13" font-weight="700">${t.foot0}</text>`); y += 18;
  for (const s of [t.foot1, t.foot2]) for (const l of wrap(s, 118)) { parts.push(`<text x="${X0 - 40}" y="${y}" fill="#4A5262" font-size="13">${l.replace(/&/g, '&amp;')}</text>`); y += 18; }
  parts.push('</svg>');
  return parts.join('\n');
}

for (const lang of ['en', 'de']) writeFileSync(join(out, `chart-28-${lang}.svg`), svg(lang) + '\n');
console.log('chart written');
