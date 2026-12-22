// Website pictures from real widget renders of the app (order W2, 21 Dec 2026).
// Source: the store render set of order L (Simulator "iPhone 18 Pro Max", example name "Mia",
// cycle day 21, seasons as phase words – the app default). sharp drops all metadata by default.
// Usage: node tools/make-images.cjs <path-to-sharp-module> <widget render dir>
const sharp = require(process.argv[2]);
const dir = process.argv[3];
const out = require('path').join(__dirname, '..', 'site', 'assets');
const JOBS = [
  ['5-luteal_tracker_18ProMax_medium', 'w-tracker-medium', 728],
  ['5-luteal_partner_18ProMax_medium', 'w-partner-medium', 728],
  ['5-luteal_tracker_18ProMax_small', 'w-tracker-small', 340],
  ['5-luteal_partner_18ProMax_small', 'w-partner-small', 340]
];
(async () => {
  for (const [src, name, w] of JOBS) {
    await sharp(`${dir}/${src}.png`).resize(w).webp({ quality: 86, alphaQuality: 90 }).toFile(`${out}/${name}.webp`);
  }
  console.log(`${JOBS.length} pictures`);
})();
