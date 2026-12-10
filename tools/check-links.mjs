// Checks every link and image in site/: local files and #anchors must exist,
// external https links must answer (status < 400). No dependencies.
// Also fails on any external resource that a page would load by itself
// (scripts, stylesheets, images, fonts from another host).
// Usage: node tools/check-links.mjs [--offline]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, relative } from 'node:path';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const offline = process.argv.includes('--offline');
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.html')) files.push(p); } })(SITE);

const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const problems = [];
const external = new Map();

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(SITE, file);
  for (const m of html.matchAll(/<(script|iframe)\b/g)) problems.push(`${rel}: <${m[1]}> found (site must not load scripts)`);
  // <link rel="canonical|alternate"> only names an address, the browser loads nothing from it.
  for (const m of html.matchAll(/<(link|img|source)\b[^>]*\s(?:href|src)="(https?:)?\/\/[^"]*"/g)) if (!/\srel="(canonical|alternate)"/.test(m[0])) problems.push(`${rel}: external resource in <${m[1]}>`);
  for (const m of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const url = decode(m[2]);
    if (url.startsWith('mailto:')) { if (!/^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/.test(url)) problems.push(`${rel}: bad mailto ${url}`); continue; }
    if (/^https?:/.test(url)) { if (!external.has(url)) external.set(url, rel); continue; }
    const [path, hash] = url.split('#');
    const target = path ? resolve(dirname(file), path) : file;
    if (!existsSync(target)) { problems.push(`${rel}: missing ${url}`); continue; }
    if (hash && target.endsWith('.html') && !ids(readFileSync(target, 'utf8')).has(hash)) problems.push(`${rel}: missing anchor ${url}`);
  }
}

if (!offline) {
  for (const [url, from] of external) {
    try {
      const res = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (res.status >= 400) problems.push(`${from}: ${res.status} ${url}`);
      else console.log(`ok ${res.status} ${url}`);
    } catch (e) { problems.push(`${from}: ${e.message} ${url}`); }
  }
}

console.log(`${files.length} pages, ${external.size} external links${offline ? ' (not fetched)' : ''}`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('all links ok');
