// Removes media files of out/ that no exported HTML / JS / CSS / JSON references (by file name).
import fs from "node:fs";
import path from "node:path";
const OUT = path.resolve(process.argv[2] ?? "out");
const MEDIA = /\.(jpe?g|png|webp|gif|avif|svg|mp4|webm|mov|m4v|m3u8|woff2?|ttf|otf|eot|ico|pdf)$/i;
const TEXT = /\.(html|js|mjs|css|json|txt|xml|webmanifest|svg)$/i;
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : files.push(f); } })(OUT);
const names = new Set();
const re = /[^\s"'()<>,\\/=?#]+\.(?:jpe?g|png|webp|gif|avif|svg|mp4|webm|mov|m4v|m3u8|woff2?|ttf|otf|eot|ico|pdf)/gi;
for (const f of files) {
  if (!TEXT.test(f)) continue;
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(re)) { names.add(m[0]); try { names.add(decodeURIComponent(m[0])); } catch {} }
}
let removed = 0, bytes = 0; const big = [];
for (const f of files) {
  if (!MEDIA.test(f)) continue;
  const base = path.basename(f);
  const size = fs.statSync(f).size;
  if (!names.has(base) && !names.has(encodeURIComponent(base))) { fs.rmSync(f); removed++; bytes += size; continue; }
  if (size > 50 * 1024 * 1024) big.push([f, size]);
}
console.log(JSON.stringify({ removed, mb: Math.round(bytes / 1048576), big }));
