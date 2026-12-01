// Small site icons from the app icon; sharp drops all metadata by default.
// Usage: node tools/make-icons.cjs <path-to-sharp-module> <AppIcon-1024.png>
const sharp = require(process.argv[2]);
const src = process.argv[3];
const out = require('path').join(__dirname, '..', 'site', 'assets');
(async () => {
  await sharp(src).resize(180).png({ compressionLevel: 9, palette: true }).toFile(out + '/icon-180.png');
  await sharp(src).resize(32).png({ compressionLevel: 9, palette: true }).toFile(out + '/favicon-32.png');
  await sharp(src).resize(256).webp({ quality: 82 }).toFile(out + '/icon-256.webp');
})();
