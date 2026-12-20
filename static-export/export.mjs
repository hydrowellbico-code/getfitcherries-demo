#!/usr/bin/env node
/**
 * Static export for GitHub Pages.
 *
 * The clone is a server-rendered Next.js app with a Shopify-compatible backend (src/app/api, src/proxy.ts), which a
 * static host cannot run. This script pre-renders it: with `next start` running, it requests every page of the store
 * (default market Netherlands / EUR), the product JSON (/products/<h>.js) and the section fragments the theme asks for
 * at runtime (recently viewed, predictive search, collection sort / availability), writes them under out/, moves every
 * root-relative URL under the repository base path, drops the Next.js client runtime (the pages are plain server HTML,
 * driven by the original theme JavaScript), and injects static-export/shim.js, which plays the backend in the browser
 * (localStorage cart with the same /cart.js answers, Section Rendering API, disabled checkout and forms).
 *
 * Usage:  npx next build && npx next start -p 3977 &  node static-export/export.mjs http://localhost:3977 /getfitcherries-demo
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ORIGIN = process.argv[2] ?? "http://localhost:3977";
const BASE = process.argv[3] ?? "/getfitcherries-demo";
const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const PUB = path.join(ROOT, "public");
const S = path.join(OUT, "_static");
const HEADERS = { cookie: "localization=NL; cart_currency=EUR", "cf-ipcountry": "NL", "x-forwarded-for": "145.0.0.1" };

const pages = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/pages.json"), "utf8"));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/catalog.json"), "utf8"));
const collections = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/collections.json"), "utf8"));

const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};
const short = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 16);

async function get(url, { allow404 = false } = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(ORIGIN + url, { headers: HEADERS, redirect: "manual" });
      if (res.status === 200) return await res.text();
      if (res.status === 404 && allow404) return null;
      if (res.status >= 300 && res.status < 400) return null;
      if (res.status === 404) return null;
    } catch (e) {
      if (attempt === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

// ---------------------------------------------------------------- HTML / text rewriting
function prefixHtml(html) {
  // absolute URLs of the local server (e.g. data-base-url of the product form)
  let out = html.split(ORIGIN).join("");
  // product links inside collections -> the product page (only /products/<h> is exported)
  out = out.replace(/(["'(\s,=])\/collections\/[^/"'?#\s]+\/products\//g, "$1/products/");
  // /collections?page=N pagination -> exported page folders
  out = out.replace(/(href=["'])\/collections\?page=(\d+)/g, (_, a, n) => (n === "1" ? `${a}/collections/` : `${a}/collections/page-${n}/`));
  // attribute values starting with "/" (not "//"), inline CSS url(/…), srcset candidates
  out = out.replace(/(=\s*["'])\/(?!\/)/g, `$1${BASE}/`);
  out = out.replace(/(=\s*\\["'])\/(?!\/)/g, `$1${BASE}/`);
  out = out.replace(/(url\(\s*["']?)\/(?!\/)/g, `$1${BASE}/`);
  out = out.replace(/(srcset=["'][^"']*)/gi, (m) => m.replace(/(,\s*)\/(?!\/)/g, `$1${BASE}/`));
  // string literals of local asset folders inside inline scripts / JSON
  out = prefixAssetStrings(out);
  // undo double prefixes
  out = out.split(`${BASE}${BASE}/`).join(`${BASE}/`);
  return out;
}
const ASSET_DIRS = ["cdn", "js", "css", "data", "img", "static", "extensions", "weglot", "rio-store", "me.judge.public-static-assets"];
function prefixAssetStrings(text) {
  const re = new RegExp(`(["'\`])\\/(${ASSET_DIRS.map((d) => d.replace(/\./g, "\\.")).join("|")})\\/`, "g");
  return text.replace(/(url\(\s*["']?)\/(?!\/)/g, `$1${BASE}/`).replace(re, `$1${BASE}/$2/`).replace(new RegExp(`(\\\\")\\/(${ASSET_DIRS.map((d) => d.replace(/\./g, "\\.")).join("|")})\\/`, "g"), `$1${BASE}/$2/`).split(`${BASE}${BASE}/`).join(`${BASE}/`);
}
function stripNext(html) {
  return html
    .replace(/<script[^>]*\ssrc="[^"]*\/_next\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/<link[^>]*rel="preload"[^>]*as="script"[^>]*>/g, "")
    .replace(/<link[^>]*as="script"[^>]*rel="preload"[^>]*>/g, "")
    .replace(/<script>\s*\(?self\.__next_[\s\S]*?<\/script>/g, "")
    .replace(/<script[^>]*>\s*\(?self\.__next_[\s\S]*?<\/script>/g, "")
    .replace(/<link[^>]*rel="modulepreload"[^>]*\/_next\/[^>]*>/g, "");
}
function finishPage(html) {
  let out = stripNext(html);
  out = prefixHtml(out);
  out = out.replace(/<head>/, `<head><script src="${BASE}/_static/shim.js"></script>`);
  return out;
}

// ---------------------------------------------------------------- page list
const urls = new Set(["/", "/cart", "/collections", "/search", "/account", "/account/login", "/account/register"]);
for (const key of Object.keys(pages)) {
  if (key === "index" || key.startsWith("search__")) continue;
  urls.add("/" + key.split("__").join("/"));
}
for (const p of catalog) urls.add(`/products/${p.handle}`);
for (const c of collections) urls.add(`/collections/${c.handle}`);

const pageFile = (url) => path.join(OUT, ...url.split("/").filter(Boolean).map(decodeURIComponent), "index.html");

async function pool(items, n, fn) {
  const queue = [...items];
  const workers = Array.from({ length: n }, async () => {
    while (queue.length) await fn(queue.shift());
  });
  await Promise.all(workers);
}

const stats = { pages: 0, missing: [] };
async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(S, { recursive: true });

  // 1. pages
  await pool([...urls], 3, async (url) => {
    const html = await get(url);
    if (!html) return stats.missing.push(url);
    write(pageFile(url), finishPage(html));
    stats.pages++;
  });
  for (let n = 2; n < 20; n++) {
    const html = await get(`/collections?page=${n}`);
    if (!html || !/collection-item|list-collections|collection-list/.test(html)) break;
    write(path.join(OUT, "collections", `page-${n}`, "index.html"), finishPage(html));
  }
  const notFound = await fetch(ORIGIN + "/this-page-does-not-exist", { headers: HEADERS }).then((r) => r.text());
  write(path.join(OUT, "404.html"), finishPage(notFound));

  // 2. product JSON (/products/<h>.js) + per-product cart data for the shim
  const variantIndex = {};
  await pool(catalog, 4, async (p) => {
    const js = await get(`/products/${p.handle}.js`);
    if (js) write(path.join(OUT, "products", `${p.handle}.js`), prefixAssetStrings(js));
    write(path.join(S, "v", `${p.handle}.json`), JSON.stringify(productData(p)));
    for (const v of p.variants) variantIndex[v.id] = p.handle;
  });
  write(path.join(S, "v", "index.json"), JSON.stringify(variantIndex));

  // 3. section fragments
  //    recently viewed product cards
  await pool(catalog, 4, async (p) => {
    const html = await get(`/products/${p.handle}?section_id=recently-viewed-product-item`);
    if (html) write(path.join(S, "rv", `${p.handle}.html`), prefixHtml(html));
  });
  //    recommendations (captured live answers)
  const recoDir = path.join(ROOT, "src/data/recommendations");
  for (const f of fs.readdirSync(recoDir)) write(path.join(S, "reco", f), prefixHtml(fs.readFileSync(path.join(recoDir, f), "utf8")));
  //    predictive search: one answer per catalogue word, the shim picks the closest word to the query
  const words = new Set(["bra", "bh", "thong", "lace", "bikini", "push", "push-up", "strapless", "seamless", "lounge", "gift", "set", "bundle", "string", "short", "wireless"]);
  for (const p of catalog) for (const w of p.title.toLowerCase().split(/[^a-z0-9/-]+/)) if (w.length >= 3 && !/^\d+$/.test(w)) words.add(w);
  for (const c of collections) for (const w of c.title.toLowerCase().split(/[^a-z0-9-]+/)) if (w.length >= 3) words.add(w);
  const ps = {};
  await pool([...words, "__none__"], 4, async (w) => {
    const q = w === "__none__" ? "zzqxw" : w;
    const html = await get(`/search/suggest?q=${encodeURIComponent(q)}&section_id=predictive-search`);
    if (!html) return;
    const id = short(w);
    write(path.join(S, "ps", `${id}.html`), prefixHtml(html));
    ps[w] = id;
  });
  write(path.join(S, "ps", "index.json"), JSON.stringify(ps));
  //    collection grids: sort orders and availability filter
  const grid = {};
  const jobs = [];
  for (const [key, page] of Object.entries(pages)) {
    if (!key.startsWith("collections__")) continue;
    const ref = page.sections.find((s) => s.type === "product-grid");
    if (!ref) continue;
    const handle = key.slice("collections__".length);
    const html = fs.readFileSync(pageFile(`/collections/${handle}`), "utf8");
    const sorts = [...new Set([...html.matchAll(/name="sort_by"[^>]*value="([^"]+)"/g)].map((m) => m[1]))];
    const variants = [...sorts.map((s) => [["sort_by", s]]), [["filter.v.availability", "1"]], [["filter.v.availability", "0"]]];
    for (const params of variants) jobs.push({ handle, id: ref.id, params });
  }
  await pool(jobs, 4, async ({ handle, id, params }) => {
    const qs = new URLSearchParams(params);
    const html = await get(`/collections/${handle}?section_id=${encodeURIComponent(id)}&${qs}`);
    if (!html) return;
    const sorted = new URLSearchParams([...qs.entries()].sort());
    const k = `/collections/${handle}?${sorted}`;
    const file = short(k);
    write(path.join(S, "grid", `${file}.html`), prefixHtml(html));
    grid[k] = file;
  });
  write(path.join(S, "grid", "index.json"), JSON.stringify(grid));

  // 4. geolocation answers (Orbe app proxy, Shopify browsing context, free-shipping widget) for the default market
  for (const [url, file] of [
    ["/a/mushdesk_orbe/api/v1/geolocation", "orbe/geolocation.json"],
    ["/browsing_context_suggestions.json", "browsing_context_suggestions.json"],
    ["/api/visitor-country", "visitor-country.json"],
  ]) {
    const body = await get(url);
    // no visitor IP in the published answers
    if (body) write(path.join(S, file), body.replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "0.0.0.0"));
  }

  // 5. shim, static assets
  write(path.join(S, "shim.js"), fs.readFileSync(path.join(ROOT, "static-export/shim.js"), "utf8").replace(/__BASE__/g, BASE));
  copyNextCss();
  copyPublic();
  write(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
  write(path.join(OUT, ".nojekyll"), "");
  console.log(JSON.stringify({ pages: stats.pages, missing: stats.missing, ps: Object.keys(ps).length, grid: Object.keys(grid).length }));
}

// ---------------------------------------------------------------- data for the browser cart (port of src/lib/cart.ts helpers)
function localImage(url) {
  if (!url) return null;
  if (url.startsWith("/cdn/")) return url.split("?")[0];
  const m = url.match(/\/s\/files\/(?:\d+\/)+(files|products)\/([^?#]+)/) ?? url.match(/\/cdn\/shop\/(files|products)\/([^?#]+)/);
  if (!m) return url;
  const rel = `/cdn/shop/${m[1]}/${decodeURIComponent(m[2])}`;
  return fs.existsSync(path.join(PUB, ...rel.split("/"))) ? rel : url;
}
function variantImage(product, variant) {
  const fi = (product.js?.variants ?? []).find((v) => v.id === variant.id)?.featured_image;
  let img = null;
  if (fi?.src) img = { src: localImage(fi.src) ?? fi.src, width: fi.width, height: fi.height, alt: fi.alt ?? product.title };
  else if (variant.image) {
    const i = product.images.find((x) => x.src === variant.image);
    img = { src: variant.image, width: i?.width ?? 1200, height: i?.height ?? 1200, alt: i?.alt ?? product.title };
  } else if (product.images[0]) img = { ...product.images[0] };
  if (img && img.src.startsWith("/")) img.src = BASE + img.src;
  return img;
}
const stripHtml = (html) =>
  (html ?? "").replace(/<\/(p|li|h\d|div)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
function productData(p) {
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    vendor: p.vendor,
    type: p.type,
    options: p.options.map((o) => o.name),
    desc: stripHtml(p.bodyHtml).slice(0, 400),
    variants: p.variants.map((v) => ({
      id: v.id,
      title: v.title,
      options: v.options,
      price: Math.round((v.price ?? 0) * 100),
      compareAt: Math.round((v.compareAtPrice ?? 0) * 100),
      available: v.available,
      sku: v.sku,
      image: variantImage(p, v),
    })),
  };
}

// ---------------------------------------------------------------- assets
function walk(dir, fn) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, fn);
    else fn(f);
  }
}
function copyNextCss() {
  const dir = path.join(ROOT, ".next", "static");
  walk(dir, (f) => {
    const rel = path.relative(dir, f);
    if (!/\.(css|woff2?|ttf|otf|svg|png|jpg)$/.test(f)) return;
    const dest = path.join(OUT, "_next", "static", rel);
    if (f.endsWith(".css")) write(dest, rewriteCss(fs.readFileSync(f, "utf8")));
    else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(f, dest);
    }
  });
}
function rewriteCss(css) {
  return css.replace(/(url\(\s*["']?)\/(?!\/)/g, `$1${BASE}/`).split(`${BASE}${BASE}/`).join(`${BASE}/`);
}
const TEXT_EXT = /\.(js|mjs|json|css|html|txt|svg|xml|webmanifest)$/i;
function copyPublic() {
  walk(PUB, (f) => {
    const rel = path.relative(PUB, f);
    const dest = path.join(OUT, rel);
    if (fs.existsSync(dest)) return; // exported files win (e.g. products/<h>.js)
    if (/\.map$/.test(f)) return;
    if (TEXT_EXT.test(f) && !/\.svg$/i.test(f) && fs.statSync(f).size < 20 * 1024 * 1024) {
      let t = fs.readFileSync(f, "utf8");
      if (/\.css$/i.test(f)) t = rewriteCss(t);
      else if (/\.html$/i.test(f)) t = prefixHtml(t);
      else t = prefixAssetStrings(t);
      write(dest, t);
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(f, dest);
    }
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
