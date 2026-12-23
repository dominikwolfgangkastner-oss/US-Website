// Background graphics (order W2, 21 Dec 2026) as plain SVG, English and German:
//   month-*.svg  A – one month: estrogen, progesterone and the ovulation hormone over 28 days
//   day-*.svg    small – testosterone over one day
//   life-*.svg   B – one life: estrogen and progesterone from childhood to after menopause
//   moods-*.svg  C – moods per phase: the app's ring with its phase faces
// Rules: no abbreviations, y-axis only "more / less", phase colours as in the app
// (src/lib/phases.js in the app repo), sources small on the page and in the SVG.
// Month shapes: typical day-by-day values in Häggström M. (2014), smoothed (as tools/make-chart.mjs).
// Life shapes: schematic after STRAW+10 (Harlow 2012) and NHS (menopause usually between 45 and 55).
// Usage: node tools/make-graphics.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'site', 'assets');
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
const INK = '#1C212E', INK2 = '#4A5262', BG = '#FFFFFF', GRID = '#EBDCCF';
// App phase colours (phases.js) and their soft tints.
const PH = {
  period: ['#EB4759', '#FADBE0'], follicular: ['#F58538', '#FCE6D1'], fertile: ['#33AD8A', '#D6F2E8'],
  luteal: ['#EBB02E', '#FCF0D6'], preperiod: ['#C5772C', '#F5E4D6']
};
// Line colours: dark enough for 4.5:1 on white, and each line also differs by pattern.
const LINE = { e: { c: '#B5174E', d: '' }, p: { c: '#7A4A00', d: '12 7' }, o: { c: '#1D4FC0', d: '3 6' }, t: { c: '#1D4FC0', d: '' } };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = (n) => Math.round(n * 10) / 10;

// Smooth path through points (Catmull-Rom as cubic Béziers).
function smooth(pts) {
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return d;
}
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}"${o.a ? ` text-anchor="${o.a}"` : ''} font-size="${o.s || 15}"${o.w ? ` font-weight="${o.w}"` : ''} fill="${o.c || INK}">${esc(s)}</text>`;
const lines = (x, y, arr, o = {}) => arr.map((s, i) => txt(x, y + i * (o.lh || 17), s, o)).join('');
const svg = (w, h, title, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<rect width="${w}" height="${h}" rx="18" fill="${BG}"/>
${body}
</svg>
`;
// The y-axis: only "more" (top) and "less" (bottom), with an arrow.
const yAxis = (x, top, bottom, t) => `<line x1="${x}" y1="${bottom}" x2="${x}" y2="${top + 6}" stroke="${INK2}" stroke-width="1.5"/>
<path d="M${x - 5},${top + 12} L${x},${top + 2} L${x + 5},${top + 12}" fill="none" stroke="${INK2}" stroke-width="1.5"/>
${txt(x - 10, top + 12, t.more, { a: 'end', s: 14, c: INK2 })}${txt(x - 10, bottom, t.less, { a: 'end', s: 14, c: INK2 })}`;

const T = {
  en: {
    more: 'more', less: 'less',
    month: {
      title: 'One month: three hormones of the cycle',
      desc: 'A simple drawing of 28 days. The coloured band shows the phases as in the app: period, after the period, around ovulation, after ovulation and the days before the period. Estrogen rises before ovulation, falls a little and rises again in the second half. The ovulation hormone has a short, sharp peak just before ovulation. Progesterone stays low until ovulation and is high in the second half. Before the next period, estrogen and progesterone fall. The vertical axis only shows more or less; each line has its own scale. Not a forecast for any one person – not for contraception.',
      phases: [['Period'], ['After the', 'period'], ['Around', 'ovulation'], ['After ovulation'], ['Before the', 'period']],
      names: { e: 'Estrogen', p: 'Progesterone', o: 'Ovulation hormone' },
      ov: 'Ovulation', day: 'Day',
      foot: ['A simple drawing – every body is different. Each line has its own scale. Only about 13 in 100 cycles last exactly 28 days.', 'Not a forecast for any one person – not for contraception or planning a pregnancy.', 'Sources: Häggström 2014 (typical daily values, smoothed); Bull 2019.']
    },
    day: {
      title: 'One day: testosterone in men',
      desc: 'A simple drawing of one day. Testosterone in men is highest in the morning, falls during the day and is lowest in the evening and at night. Then it rises again towards the morning. It looks about the same every day. The vertical axis only shows more or less.',
      ticks: ['midnight', '6 am', 'noon', '6 pm', 'midnight'], hi: 'morning: highest', lo: 'evening: lowest',
      foot: 'Every day about the same. Sources: Brambilla 2009, Diver 2003.'
    },
    life: {
      title: 'One life: estrogen and progesterone over the years',
      desc: 'A simple drawing from childhood to the years after menopause. In childhood both hormones are low. In puberty they rise. In the years with a cycle they go up and down every month. In perimenopause, the years before periods stop, estrogen swings strongly and progesterone falls, because ovulation happens less often. After menopause both stay low. The ages are typical, not fixed: menopause usually comes between 45 and 55. The vertical axis only shows more or less. Not a forecast for any one person.',
      stages: [['Child-', 'hood'], ['Puberty'], ['Years with a cycle', 'up and down every month'], ['Peri-', 'menopause'], ['Menopause', 'and after']],
      names: { e: 'Estrogen', p: 'Progesterone' }, age: 'Age (years)',
      swing: 'big swings', foot: ['Ages vary from person to person. Menopause usually comes between 45 and 55.', 'Not a forecast for any one person. Sources: NHS; Harlow 2012 (stages of reproductive ageing).']
    },
    moods: {
      title: 'Moods across the phases',
      desc: 'A ring like the one in the app, with the phases in their app colours and the app’s face for each phase. Period: many like to take it slow. After the period: energy often comes back. Around ovulation: many feel social. After ovulation: a steadier, calmer pace. Before the period: tired or irritable is okay. In the middle: every body differs – a mood is a reason to ask, not a rule.',
      items: [
        ['period', '😣', 'Period', 'Many like to take it slow'],
        ['follicular', '😊', 'After the period', 'Energy often comes back'],
        ['fertile', '😏', 'Around ovulation', 'Many feel social'],
        ['luteal', '😌', 'After ovulation', 'A steadier, calmer pace'],
        ['preperiod', '😤', 'Before the period', 'Tired or irritable is okay']
      ],
      centre: ['Every body', 'differs'], centre2: ['A mood is a reason', 'to ask – not a rule.']
    }
  },
  de: {
    more: 'mehr', less: 'weniger',
    month: {
      title: 'Ein Monat: drei Hormone des Zyklus',
      desc: 'Eine einfache Zeichnung über 28 Tage. Das farbige Band zeigt die Phasen wie in der App: Periode, nach der Periode, rund um den Eisprung, nach dem Eisprung und die Tage vor der Periode. Östrogen steigt vor dem Eisprung, fällt etwas und steigt in der zweiten Hälfte noch einmal. Das Eisprung-Hormon hat kurz vor dem Eisprung eine kurze, steile Spitze. Progesteron bleibt bis zum Eisprung niedrig und ist in der zweiten Hälfte hoch. Vor der nächsten Periode fallen Östrogen und Progesteron. Die senkrechte Achse zeigt nur mehr oder weniger; jede Linie hat ihre eigene Skala. Keine Vorhersage für einzelne Personen – nicht zur Verhütung.',
      phases: [['Periode'], ['Nach der', 'Periode'], ['Rund um den', 'Eisprung'], ['Nach dem Eisprung'], ['Vor der', 'Periode']],
      names: { e: 'Östrogen', p: 'Progesteron', o: 'Eisprung-Hormon' },
      ov: 'Eisprung', day: 'Tag',
      foot: ['Vereinfacht gezeichnet – jeder Körper ist anders. Jede Linie hat ihre eigene Skala. Nur etwa 13 von 100 Zyklen dauern genau 28 Tage.', 'Keine Vorhersage für einzelne Personen – weder zur Verhütung noch zur Planung einer Schwangerschaft.', 'Quellen: Häggström 2014 (typische Tageswerte, geglättet); Bull 2019.']
    },
    day: {
      title: 'Ein Tag: Testosteron bei Männern',
      desc: 'Eine einfache Zeichnung über einen Tag. Testosteron ist bei Männern am Morgen am höchsten, fällt über den Tag und ist am Abend und in der Nacht am niedrigsten. Gegen Morgen steigt es wieder. Das sieht jeden Tag ungefähr gleich aus. Die senkrechte Achse zeigt nur mehr oder weniger.',
      ticks: ['Mitternacht', '6 Uhr', 'Mittag', '18 Uhr', 'Mitternacht'], hi: 'morgens: am höchsten', lo: 'abends: am niedrigsten',
      foot: 'Jeden Tag ungefähr gleich. Quellen: Brambilla 2009, Diver 2003.'
    },
    life: {
      title: 'Ein Leben: Östrogen und Progesteron über die Jahre',
      desc: 'Eine einfache Zeichnung von der Kindheit bis nach der Menopause. In der Kindheit sind beide Hormone niedrig. In der Pubertät steigen sie. In den Jahren mit Zyklus gehen sie jeden Monat auf und ab. In der Perimenopause, den Jahren, bevor die Periode aufhört, schwankt Östrogen stark und Progesteron sinkt, weil der Eisprung seltener wird. Nach der Menopause bleiben beide niedrig. Die Altersangaben sind typisch, nicht fest: Die Menopause kommt meist zwischen 45 und 55. Die senkrechte Achse zeigt nur mehr oder weniger. Keine Vorhersage für einzelne Personen.',
      stages: [['Kind-', 'heit'], ['Pubertät'], ['Jahre mit Zyklus', 'jeden Monat auf und ab'], ['Peri-', 'menopause'], ['Menopause', 'und danach']],
      names: { e: 'Östrogen', p: 'Progesteron' }, age: 'Alter (Jahre)',
      swing: 'starke Schwankungen', foot: ['Das Alter ist von Person zu Person verschieden. Die Menopause kommt meist zwischen 45 und 55.', 'Keine Vorhersage für einzelne Personen. Quellen: NHS; Harlow 2012 (Stadien des reproduktiven Alterns).']
    },
    moods: {
      title: 'Stimmungen in den Phasen',
      desc: 'Ein Ring wie in der App, mit den Phasen in ihren App-Farben und dem Gesicht der App für jede Phase. Periode: viele lassen es ruhig angehen. Nach der Periode: die Energie kommt oft zurück. Rund um den Eisprung: viele sind gesellig. Nach dem Eisprung: ein ruhigeres, gleichmäßigeres Tempo. Vor der Periode: müde oder gereizt ist okay. In der Mitte: Jeder Körper ist anders – eine Stimmung ist ein Anlass zu fragen, keine Regel.',
      items: [
        ['period', '😣', 'Periode', 'Viele lassen es ruhig angehen'],
        ['follicular', '😊', 'Nach der Periode', 'Die Energie kommt oft zurück'],
        ['fertile', '😏', 'Rund um den Eisprung', 'Viele sind gesellig'],
        ['luteal', '😌', 'Nach dem Eisprung', 'Ruhigeres, gleichmäßigeres Tempo'],
        ['preperiod', '😤', 'Vor der Periode', 'Müde oder gereizt ist okay']
      ],
      centre: ['Jeder Körper', 'ist anders'], centre2: ['Eine Stimmung ist ein', 'Anlass zu fragen.']
    }
  }
};

// ── A: one month ────────────────────────────────────────────────────────────
const MONTH = {
  e: [45, 45, 47, 50, 55, 60, 68, 78, 90, 110, 140, 180, 215, 180, 110, 95, 105, 120, 135, 145, 150, 148, 140, 125, 110, 90, 70, 55],
  p: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.45, 0.5, 0.8, 1.5, 3, 5, 7.5, 9.5, 11, 12, 11.5, 10.5, 9, 7, 4.5, 2.5, 1],
  o: [5, 5, 5, 5, 5, 5, 5, 5, 5.2, 5.5, 6, 9, 25, 45, 20, 9, 7, 6, 5.5, 5, 5, 4.8, 4.6, 4.5, 4.4, 4.2, 4.1, 4]
};
// App fallback days (phases.js): period 1–5, follicular 6–8, ovulatory 9–14, luteal 15–23, pre-period 24–28.
const SEG = [['period', 1, 5], ['follicular', 6, 8], ['fertile', 9, 14], ['luteal', 15, 23], ['preperiod', 24, 28]];

function month(t) {
  const m = t.month, W = 960, H = 560, X0 = 110, X1 = 920, TOP = 130, BOT = 440;
  const x = (day) => X0 + ((day - 0.5) / 28) * (X1 - X0);
  const y = (v, max) => BOT - (v / max) * (BOT - TOP) * 0.92;
  let b = txt(40, 44, m.title, { s: 24, w: 700 });
  // Phase band (like the app ring, stretched out); ovulation as a soft notch in the green section.
  SEG.forEach(([k, a, z], i) => {
    const xa = X0 + ((a - 1) / 28) * (X1 - X0), xz = X0 + (z / 28) * (X1 - X0);
    b += `<rect x="${r1(xa)}" y="66" width="${r1(xz - xa - 2)}" height="46" rx="8" fill="${PH[k][1]}"/><rect x="${r1(xa)}" y="66" width="${r1(xz - xa - 2)}" height="6" rx="3" fill="${PH[k][0]}"/>`;
    b += lines((xa + xz) / 2 - 1, m.phases[i].length > 1 ? 90 : 97, m.phases[i], { a: 'middle', s: 13, w: 600, lh: 15 });
  });
  b += `<line x1="${r1(x(14))}" y1="118" x2="${r1(x(14))}" y2="${BOT}" stroke="${PH.fertile[0]}" stroke-width="2" stroke-dasharray="4 5"/>`;
  b += txt(x(14) + 8, BOT - 10, m.ov, { s: 13, w: 600, c: '#1F6E57' });
  for (let d = 1; d <= 28; d++) if ([1, 7, 14, 21, 28].includes(d)) b += `<line x1="${r1(x(d))}" y1="${BOT}" x2="${r1(x(d))}" y2="${BOT + 6}" stroke="${INK2}"/>` + txt(x(d), BOT + 24, `${m.day} ${d}`, { a: 'middle', s: 14, c: INK2 });
  b += `<line x1="${X0 - 10}" y1="${BOT}" x2="${X1}" y2="${BOT}" stroke="${GRID}" stroke-width="1.5"/>`;
  b += yAxis(X0 - 18, TOP - 8, BOT, t);
  const label = { e: [11.2, -14], p: [21, -14], o: [14, 0] };
  for (const k of ['e', 'p', 'o']) {
    const max = Math.max(...MONTH[k]);
    const pts = MONTH[k].map((v, i) => [x(i + 1), y(v, max)]);
    b += `<path d="${smooth(pts)}" fill="none" stroke="${LINE[k].c}" stroke-width="${k === 'e' ? 3.5 : 3}" stroke-linecap="round"${LINE[k].d ? ` stroke-dasharray="${LINE[k].d}"` : ''}/>`;
    const [ld, dy] = label[k], lv = MONTH[k][Math.round(ld) - 1];
    b += k === 'o' ? txt(x(14.35), y(lv, max) + 22, m.names[k], { s: 15, w: 700, c: LINE[k].c }) : txt(x(ld), y(lv, max) + dy, m.names[k], { a: 'middle', s: 15, w: 700, c: LINE[k].c });
  }
  b += lines(40, 490, m.foot, { s: 13.5, c: INK2, lh: 20 });
  return svg(W, H, m.title, m.desc, b);
}

// ── small: one day of testosterone ─────────────────────────────────────────
function day(t) {
  const m = t.day, W = 960, H = 330, X0 = 110, X1 = 920, TOP = 80, BOT = 250;
  const x = (h) => X0 + (h / 24) * (X1 - X0);
  // Peak about 7 am, lowest about 8 pm–midnight, rising through the night (about 38 % swing as in make-chart).
  const v = (h) => 0.81 + 0.19 * Math.cos(((h - 7.5) / 24) * 2 * Math.PI) + 0.03 * Math.cos(((h - 7.5) / 12) * 2 * Math.PI);
  const y = (val) => BOT - ((val - 0.55) / 0.5) * (BOT - TOP);
  const pts = []; for (let h = 0; h <= 24; h += 1) pts.push([x(h), y(v(h))]);
  let b = txt(40, 44, m.title, { s: 22, w: 700 });
  b += `<line x1="${X0 - 10}" y1="${BOT}" x2="${X1}" y2="${BOT}" stroke="${GRID}" stroke-width="1.5"/>` + yAxis(X0 - 18, TOP - 8, BOT, t);
  m.ticks.forEach((s, i) => { b += `<line x1="${r1(x(i * 6))}" y1="${BOT}" x2="${r1(x(i * 6))}" y2="${BOT + 6}" stroke="${INK2}"/>` + txt(x(i * 6), BOT + 24, s, { a: i === 0 ? 'start' : i === 4 ? 'end' : 'middle', s: 14, c: INK2 }); });
  b += `<path d="${smooth(pts)}" fill="none" stroke="${LINE.t.c}" stroke-width="3.5" stroke-linecap="round"/>`;
  b += `<circle cx="${r1(x(7.5))}" cy="${r1(y(v(7.5)))}" r="5" fill="${LINE.t.c}"/>` + txt(x(7.5) + 12, y(v(7.5)) - 8, m.hi, { s: 15, w: 700, c: LINE.t.c });
  b += `<circle cx="${r1(x(20))}" cy="${r1(y(v(20)))}" r="5" fill="${LINE.t.c}"/>` + txt(x(20), y(v(20)) - 14, m.lo, { a: 'middle', s: 15, w: 700, c: LINE.t.c });
  b += txt(40, 308, m.foot, { s: 13.5, c: INK2 });
  return svg(W, H, m.title, m.desc, b);
}

// ── B: one life ─────────────────────────────────────────────────────────────
function life(t) {
  const m = t.life, W = 960, H = 560, X0 = 110, X1 = 920, TOP = 140, BOT = 430, A0 = 6, A1 = 66;
  const x = (age) => X0 + ((age - A0) / (A1 - A0)) * (X1 - X0);
  const y = (val) => BOT - val * (BOT - TOP);
  const ease = (a, z, v) => (v <= a ? 0 : v >= z ? 1 : (1 - Math.cos(((v - a) / (z - a)) * Math.PI)) / 2);
  // Estrogen: low → puberty rise → monthly ripples → big swings 44–51 → low after.
  const est = (a) => {
    const base = 0.08 + 0.62 * ease(10, 16, a) - 0.58 * ease(49, 54, a);
    const ripple = a > 14 && a < 51 ? 0.05 * Math.sin(a * 2 * Math.PI * 0.55) : 0;
    const swing = 0.17 * ease(43, 46, a) * (1 - ease(50, 52, a)) * Math.sin(a * 2 * Math.PI * 0.7 + 1);
    return base + ripple + swing;
  };
  // Progesterone: only with ovulation – pulses in the years with a cycle, falling from the early 40s.
  const pro = (a) => {
    const level = 0.5 * ease(12, 17, a) * (1 - ease(41, 51, a));
    return 0.05 + level * (0.8 + 0.2 * Math.sin(a * 2 * Math.PI * 0.55 - 1.2));
  };
  const step = 0.05, pe = [], pp = [];
  for (let a = A0; a <= A1 + 1e-9; a += step) { pe.push([x(a), y(est(a))]); pp.push([x(a), y(pro(a))]); }
  const poly = (pts) => 'M' + pts.map(([a, b2]) => `${r1(a)},${r1(b2)}`).join(' L');
  // Stages: childhood, puberty, years with a cycle, perimenopause, menopause and after.
  const ST = [[A0, 11, '#EEF0F4', '#9AA3B5'], [11, 16, PH.follicular[1], PH.follicular[0]], [16, 44, PH.fertile[1], PH.fertile[0]], [44, 51, PH.luteal[1], PH.luteal[0]], [51, A1, PH.preperiod[1], PH.preperiod[0]]];
  let b = txt(40, 44, m.title, { s: 24, w: 700 });
  ST.forEach(([a, z, soft, strong], i) => {
    b += `<rect x="${r1(x(a))}" y="66" width="${r1(x(z) - x(a) - 2)}" height="52" rx="8" fill="${soft}"/><rect x="${r1(x(a))}" y="66" width="${r1(x(z) - x(a) - 2)}" height="6" rx="3" fill="${strong}"/>`;
    const L = m.stages[i];
    b += txt((x(a) + x(z)) / 2 - 1, 93, L[0], { a: 'middle', s: 13, w: 600 });
    if (L[1]) b += txt((x(a) + x(z)) / 2 - 1, 109, L[1], { a: 'middle', s: i === 2 ? 12.5 : 13, w: i === 2 ? 400 : 600, c: i === 2 ? INK2 : INK });
  });
  b += `<line x1="${X0 - 10}" y1="${BOT}" x2="${X1}" y2="${BOT}" stroke="${GRID}" stroke-width="1.5"/>` + yAxis(X0 - 18, TOP - 8, BOT, t);
  for (const a of [10, 20, 30, 40, 50, 60]) b += `<line x1="${r1(x(a))}" y1="${BOT}" x2="${r1(x(a))}" y2="${BOT + 6}" stroke="${INK2}"/>` + txt(x(a), BOT + 24, String(a), { a: 'middle', s: 14, c: INK2 });
  b += txt(X1, BOT + 44, m.age, { a: 'end', s: 14, c: INK2 });
  b += `<path d="${poly(pp)}" fill="none" stroke="${LINE.p.c}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="${LINE.p.d}"/>`;
  b += `<path d="${poly(pe)}" fill="none" stroke="${LINE.e.c}" stroke-width="3" stroke-linejoin="round"/>`;
  b += txt(x(24), y(0.86), m.names.e, { a: 'middle', s: 15, w: 700, c: LINE.e.c });
  b += txt(x(30), y(0.22), m.names.p, { a: 'middle', s: 15, w: 700, c: LINE.p.c });
  b += txt(x(47.5), y(1.04), m.swing, { a: 'middle', s: 13.5, w: 600, c: INK2 });
  b += lines(40, 500, m.foot, { s: 13.5, c: INK2, lh: 20 });
  return svg(W, H, m.title, m.desc, b);
}

// ── C: moods across the phases ─────────────────────────────────────────────
// tall = upright version for phones (design review W2): ring on top, the phases as a list below.
function moods(t, tall = false) {
  const m = t.moods, W = tall ? 400 : 960, H = tall ? 720 : 620, CX = W / 2, CY = tall ? 220 : 330, R = tall ? 120 : 150, SW = tall ? 30 : 34;
  const days = { period: 5, follicular: 3, fertile: 6, luteal: 9, preperiod: 5 };
  const pt = (ang, r) => [CX + r * Math.sin(ang), CY - r * Math.cos(ang)];
  let b = txt(W / 2, 46, m.title, { a: 'middle', s: tall ? 21 : 24, w: 700 });
  let start = 0;
  for (const [k, face, name, line] of m.items) {
    const span = (days[k] / 28) * 2 * Math.PI, a0 = start + 0.025, a1 = start + span - 0.025, mid = start + span / 2;
    const [sx, sy] = pt(a0, R), [ex, ey] = pt(a1, R);
    b += `<path d="M${r1(sx)},${r1(sy)} A${R},${R} 0 ${span > Math.PI ? 1 : 0} 1 ${r1(ex)},${r1(ey)}" fill="none" stroke="${PH[k][0]}" stroke-width="${SW}" stroke-linecap="round"/>`;
    const [fx, fy] = pt(mid, R);
    b += `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="21" fill="#FFFFFF"/>` + txt(fx, fy + 9, face, { a: 'middle', s: 26 });
    if (tall) {
      const i = m.items.findIndex((it) => it[0] === k), ry = 400 + i * 62;
      b += `<rect x="24" y="${ry - 26}" width="${W - 48}" height="54" rx="12" fill="${PH[k][1]}"/><rect x="24" y="${ry - 26}" width="6" height="54" rx="3" fill="${PH[k][0]}"/>`;
      b += txt(46, ry + 9, face, { s: 24 }) + txt(84, ry - 3, name, { s: 16, w: 700 }) + txt(84, ry + 17, line, { s: 14.5, c: INK2 });
      start += span;
      continue;
    }
    // Label outside the ring, anchored by side.
    const [lx, ly] = pt(mid, R + 62), side = Math.sin(mid) > 0.25 ? 'start' : Math.sin(mid) < -0.25 ? 'end' : 'middle';
    const dy = Math.cos(mid) > 0.6 ? -18 : Math.cos(mid) < -0.6 ? 22 : 0;
    b += txt(lx, ly + dy, name, { a: side, s: 16, w: 700 }) + txt(lx, ly + dy + 20, line, { a: side, s: 14.5, c: INK2 });
    start += span;
  }
  b += lines(CX, CY - 22, m.centre, { a: 'middle', s: tall ? 17 : 19, w: 700, lh: 21 });
  b += lines(CX, CY + 26, m.centre2, { a: 'middle', s: tall ? 12.5 : 13.5, c: INK2, lh: 17 });
  return svg(W, H, m.title, m.desc, b);
}

for (const lang of ['en', 'de']) {
  const t = T[lang];
  writeFileSync(join(out, `month-${lang}.svg`), month(t));
  writeFileSync(join(out, `day-${lang}.svg`), day(t));
  writeFileSync(join(out, `life-${lang}.svg`), life(t));
  writeFileSync(join(out, `moods-${lang}.svg`), moods(t));
  writeFileSync(join(out, `moods-tall-${lang}.svg`), moods(t, true));
}
console.log('10 graphics');
