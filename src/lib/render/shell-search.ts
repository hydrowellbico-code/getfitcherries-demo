import "server-only";
import fs from "node:fs";
import path from "node:path";
import collections from "@/data/collections.json";
import { capturedPages, readSection, templateSections } from "@/lib/sections";
import { DEFAULT_COUNTRY, currentMarket, marketFor, marketMoney, withMarket } from "@/lib/market";
import { inMarketCatalogue, marketVariant } from "@/lib/market-catalog";

/**
 * Search (owned by the "shell" area): Stiletto quick-search predictive results (`/search/suggest?section_id=
 * predictive-search`), `/search/suggest.json`, and the `/search?q=` results page — all answered from the local catalog
 * with the original markup.
 *
 * Captured live responses are served verbatim for the queries they were captured for ("bra" results pages 1-4, the
 * "bra" / "lace" predictive results, the no-match predictive fallback). Other queries are generated with the same
 * markup: product cards are the store's own product-item cards (harvested from the captured search/collection pages),
 * ordered by a field-weighted match, ties broken by the store's own relevance order for "bra" (covers the published
 * catalogue).
 */

type Variant = { id: number; title: string; price: number; compareAtPrice: number | null; available: boolean };
type Image = { src: string; width: number; height: number; alt: string };
export type Product = {
  id: number;
  handle: string;
  title: string;
  vendor: string;
  type: string;
  tags: string[];
  bodyHtml: string;
  variants: Variant[];
  images: Image[];
};

let catalogCache: Map<string, Product> | null = null;
export function catalog(): Map<string, Product> {
  if (!catalogCache) {
    const file = path.join(process.cwd(), "src", "data", "catalog.json");
    const list = JSON.parse(fs.readFileSync(file, "utf8")) as Product[];
    catalogCache = new Map(list.map((p) => [p.handle, p]));
  }
  return catalogCache;
}

function readOptional(file: string): string | null {
  try {
    return readSection(file);
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ text helpers

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const decode = (s: string) => s.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (e) => ENTITIES[e] ?? e);
export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function words(text: string): string[] {
  return decode(text.replace(/<[^>]+>/g, " "))
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export const queryTokens = (q: string) => words(q);

/** Shopify money format of the market (NL: `€{{amount_with_comma_separator}}`, €1.234,56). */
export function money(eur: number): string {
  return marketMoney(Math.round(eur * 100));
}

/** Shopify's `_psid` / `_sid`: a short hex id per result set. */
function resultId(q: string): string {
  let h = 2166136261;
  for (const c of q) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 9);
}

// ------------------------------------------------------------------ store relevance + visible catalogue

/** Product handles in the order the store ranks them for "bra" (all published products of the NL market). */
const orderCaches = new Map<string, string[]>();
function storeOrder(): string[] {
  const market = currentMarket();
  const cached = orderCaches.get(market.group.key);
  if (cached) return cached;
  if (!market.isDefault) {
    // MARKETS: the market's catalogue in the store's ranking: each ranked product of the default market, or its
    // version in this market's catalogue (same product, other catalogue suffix: -eu -> -us…), then the others
    const base = withMarket(marketFor(DEFAULT_COUNTRY), storeOrder);
    const suffix = market.group.catalogue;
    const order: string[] = [];
    for (const h of base) {
      const alt = h.replace(/-(eu|us|fr|it|au)$/, `-${suffix}`);
      const pick = inMarketCatalogue(h, market) ? h : inMarketCatalogue(alt, market) ? alt : null;
      if (pick && !order.includes(pick)) order.push(pick);
    }
    for (const h of catalog().keys()) if (!order.includes(h) && inMarketCatalogue(h, market) && marketHasCard(h)) order.push(h);
    orderCaches.set(market.group.key, order);
    return order;
  }
  const files = [templateSections("search__q_q-bra")[0]?.file, "_shell_search_bra_p2.html", "_shell_search_bra_p3.html", "_shell_search_bra_p4.html"];
  const pos: [number, string][] = [];
  for (const f of files) {
    const html = f ? readOptional(f) : null;
    if (!html) continue;
    for (const m of html.matchAll(/href="\/products\/([^"?/]+)\?_pos=(\d+)/g)) pos.push([Number(m[2]), m[1]]);
  }
  pos.sort((a, b) => a[0] - b[0]);
  const order = [...new Set(pos.map(([, h]) => h))];
  orderCaches.set(market.group.key, order);
  return order;
}

// ------------------------------------------------------------------ product cards

/** End index (exclusive) of the element whose `<div` opens at `start`, balancing nested divs. */
export function divEnd(html: string, start: number): number {
  const re = /<div(?=[\s>])|<\/div>/g;
  re.lastIndex = start;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return html.length;
}

const CARD_START = /<div\s+class="\s*product-item\s/g;

/** The store's product-item card of every product found in the captured search + collection grids (search first). */
const cardCaches = new Map<string, Map<string, string>>();
const marketHasCard = (handle: string) => cards().has(handle);
function cards(): Map<string, string> {
  const cached = cardCaches.get(currentMarket().group.key);
  if (cached) return cached;
  const map = new Map<string, string>();
  // MARKETS: another market's cards come from its own collection pages (the search captures are the default market's)
  const searchFiles = currentMarket().isDefault
    ? [templateSections("search__q_q-bra")[0]?.file, "_shell_search_bra_p2.html", "_shell_search_bra_p3.html", "_shell_search_bra_p4.html"]
    : [];
  const files = [
    ...searchFiles,
    ...Object.keys(capturedPages)
      .filter((k) => k.startsWith("collections__"))
      .flatMap((k) => templateSections(k).map((s) => s.file)),
  ];
  for (const f of files) {
    const html = f ? readOptional(f) : null;
    if (!html) continue;
    for (const m of html.matchAll(CARD_START)) {
      const card = html.slice(m.index, divEnd(html, m.index));
      const handle = card.match(/href="(?:\/collections\/[^/"]+)?\/products\/([^"?/]+)/)?.[1];
      if (!handle || map.has(handle)) continue;
      // links back to the plain product URL; the result position is added per search
      map.set(handle, card.replace(/href="(?:\/collections\/[^/"]+)?\/products\/([^"?/]+)(?:\?[^"]*)?"/g, 'href="/products/$1"'));
    }
  }
  cardCaches.set(currentMarket().group.key, map);
  return map;
}

const positioned = (card: string, pos: number, sid: string) =>
  card.replace(/href="\/products\/([^"?/]+)"/g, `href="/products/$1?_pos=${pos}&_sid=${sid}&_ss=r"`);

// ------------------------------------------------------------------ matching

type Scored = { handle: string; score: number };

function productScore(p: Product, tokens: string[], titleOnlyFields = false): number {
  const title = words(p.title);
  const meta = words([p.vendor, p.type, ...p.tags, ...p.variants.map((v) => v.title)].join(" "));
  const body = titleOnlyFields ? [] : words(p.bodyHtml);
  let score = 0;
  for (const [i, t] of tokens.entries()) {
    const last = i === tokens.length - 1; // options[prefix]=last
    const hit = (ws: string[]) => ws.some((w) => (last ? w.startsWith(t) : w === t || w === `${t}s`));
    if (hit(title)) score += 10;
    else if (hit(meta)) score += 4;
    else if (hit(body)) score += 1;
    else return 0;
  }
  return score;
}

function matchProducts(q: string, titleOnlyFields = false): string[] {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  const order = storeOrder();
  const rank = new Map(order.map((h, i) => [h, i]));
  const products = catalog();
  const scored: Scored[] = [];
  for (const handle of order) {
    const p = products.get(handle);
    if (!p) continue;
    const score = productScore(p, tokens, titleOnlyFields);
    if (score > 0) scored.push({ handle, score });
  }
  scored.sort((a, b) => b.score - a.score || (rank.get(a.handle) ?? 0) - (rank.get(b.handle) ?? 0));
  return scored.map((s) => s.handle);
}

type PageHit = { url: string; title: string };

/** Online-store pages of the clone (captured `pages__*`), with their page title. */
function storePages(): PageHit[] {
  return Object.entries(capturedPages)
    .filter(([k]) => k.startsWith("pages__"))
    .map(([k, v]) => ({ url: `/pages/${k.slice("pages__".length)}`, title: v.title.split("\n")[0].trim() }));
}

function matchPages(q: string): PageHit[] {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  return storePages().filter((p) => {
    const ws = words(p.title);
    return tokens.every((t, i) => ws.some((w) => (i === tokens.length - 1 ? w.startsWith(t) : w === t)));
  });
}

type CollectionData = { handle: string; title: string; products: string[] };
const HIDDEN_COLLECTIONS = /^(?:frontpage|pagefly|push-up-lp|1-1|all-products|new-bundles|all$)/;

function matchCollections(q: string): PageHit[] {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  return (collections as CollectionData[])
    .filter((c) => !HIDDEN_COLLECTIONS.test(c.handle) && c.products.length > 0)
    .filter((c) => {
      const ws = words(c.title);
      // a collection title that only matches as a plural/prefix of a single generic word is not suggested ("Bras")
      return ws.length > 1 && tokens.every((t, i) => ws.some((w) => (i === tokens.length - 1 ? w.startsWith(t) : w === t)));
    })
    .map((c) => ({ url: `/collections/${c.handle}`, title: c.title }));
}

// ------------------------------------------------------------------ predictive search (quick search modal)

const UNIT_PRICE = `<dl data-unit-price-container class="unit-price">
  <dt>
    <span class="visually-hidden visually-hidden--inline">Unit price</span>
  </dt>
  <dd class="unit-price__price"><span data-unit-price></span><span aria-hidden="true">/</span
      ><span class="visually-hidden">per&nbsp;</span><span data-unit-base><span data-unit-price-base-unit></span></span>
  </dd>
</dl>`;

const POPULAR = `<div class="quick-popular-searches">
        <h4 class="quick-search__header ff-body fs-body-100">
          <span class="t-subdued">Popular Searches</span>
        </h4>
        <ul class="quick-search__suggested-queries-list list-reset">
          <li class="quick-search__suggested-queries-list-item">
            <a href="/search?q=push+up" class="quick-search__result ff-body fs-body-75">
              <p class="quick-search__result-details quick-search__result-details--query">Push up</p>
            </a>
          </li>
          <li class="quick-search__suggested-queries-list-item">
            <a href="/search?q=wireless" class="quick-search__result ff-body fs-body-75">
              <p class="quick-search__result-details quick-search__result-details--query">Wireless</p>
            </a>
          </li>
          <li class="quick-search__suggested-queries-list-item">
            <a href="/search?q=strapless" class="quick-search__result ff-body fs-body-75">
              <p class="quick-search__result-details quick-search__result-details--query">Strapless</p>
            </a>
          </li>
        </ul>
      </div>`;

const header = (label: string) => `<h4 class="quick-search__header ff-body fs-body-100">
        <span class="t-subdued">${label}</span>
      </h4>`;

const plusQ = (s: string) => encodeURIComponent(s).replace(/%20/g, "+");

/** Query suggestions: phrases of the catalogue titles that contain a word starting with the typed term. */
function suggestedQueries(q: string): string[] {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  const last = tokens[tokens.length - 1];
  const out: string[] = [];
  const add = (s: string) => {
    if (s && !out.includes(s)) out.push(s);
  };
  const products = catalog();
  for (const handle of storeOrder()) {
    const ws = words(products.get(handle)?.title ?? "");
    const i = ws.findIndex((w) => w.startsWith(last));
    if (i < 0) continue;
    if (tokens.length === 1 && ws[i] !== last) add(ws[i]);
    if (i > 0) add(ws.slice(Math.max(0, i - 2), i + 1).join(" "));
    if (out.length >= 3) break;
  }
  return out.slice(0, 3);
}

function highlight(text: string, q: string): string {
  const term = queryTokens(q).join(" ");
  const at = term ? text.indexOf(term) : -1;
  if (at < 0) return `<span>${escapeHtml(text)}</span>`;
  const parts = [text.slice(0, at), text.slice(at, at + term.length), text.slice(at + term.length)];
  return `${parts[0] ? `<span>${escapeHtml(parts[0])}</span>` : ""}<mark>${escapeHtml(parts[1])}</mark>${parts[2] ? `<span>${escapeHtml(parts[2])}</span>` : ""}`;
}

function priceHtml(p: Product): string {
  // MARKETS: the market's prices (the catalogue's in the default market)
  const priced = p.variants.map((v) => {
    const m = marketVariant(p.handle, v.id);
    return m && m !== "missing" ? { price: m.price / 100, compareAtPrice: m.compare_at_price == null ? null : m.compare_at_price / 100 } : v;
  });
  const prices = priced.map((v) => v.price);
  const min = Math.min(...prices);
  const varies = new Set(prices).size > 1;
  const compares = priced.map((v) => v.compareAtPrice ?? 0).filter((c) => c > 0);
  const compareMin = compares.length ? Math.min(...compares) : 0;
  const amount = `${varies ? "from " : ""}${money(min)}`;
  if (compareMin > min) {
    return `<span class="visually-hidden">Regular price</span>
                    <s>${money(compareMin)}</s><span class="sale">${amount}</span>
${UNIT_PRICE}`;
  }
  return `<span class="visually-hidden">Regular price</span>
                    ${amount}
${UNIT_PRICE}`;
}

const WIDTHS = [100, 150, 200, 240, 280, 300, 360, 400, 450, 500, 550, 600, 650, 700, 750, 800];

function predictiveProduct(p: Product, pos: number, q: string, psid: string): string {
  const img = p.images[0];
  const media = img
    ? `<div class="quick-search__result-image-wrapper">
                <div
    class="
      image
      quick-search__result-image
      aspect-ratio--portrait
      animation--lazy-load
    "
    style="--object-fit: cover;"
  >
<img
  alt="${escapeHtml(img.alt || p.title)}"
  class="image__img"
  loading="lazy"
  width="${img.width}"
  height="${img.height}"
  src="${img.src}"
  srcset="${WIDTHS.filter((w) => w <= img.width)
    .map((w) => `${img.src} ${w}w`)
    .join(", ")}"
  sizes="200px"
  onload="javascript: this.closest('.image').classList.add('loaded')"
/>
  </div>
              </div>`
    : "";
  return `<a
            class="quick-search__result quick-search__result--product quick-search__result--columns"
            href="/products/${p.handle}?_pos=${pos}&_psq=${plusQ(q)}&_psid=${psid}&_ss=e"
          >${media}<div class="quick-search__result-details ff-body fs-body-75">
              <div class="quick-search__result-info">
                <div class="quick-search__result-heading fs-product-card-title">${escapeHtml(p.title)}</div></div>
                <span class="quick-search__result-price">
                    ${priceHtml(p)}
</span>
            </div>
          </a>`;
}

const CAPTURED_PREDICTIVE: Record<string, string> = { bra: "_shell_predictive_bra.html", lace: "_shell_predictive_lace.html" };

/** `<div id="shopify-section-predictive-search">` markup for a quick-search query. */
export function renderPredictiveSearch(q: string): string {
  const key = queryTokens(q).join(" ");
  // the captured live responses are the default market's (EUR prices, -eu catalogue)
  const isDefault = currentMarket().isDefault;
  const captured = isDefault && CAPTURED_PREDICTIVE[key] ? readOptional(CAPTURED_PREDICTIVE[key]) : null;
  if (captured) return captured;
  const handles = matchProducts(q, true);
  if (!handles.length && isDefault) {
    // nothing matches: Shopify answers with its fallback product list (captured as is)
    const fallback = readOptional("_shell_predictive_fallback.html");
    if (fallback) return fallback.replace(/_psq=[^&"]*/g, `_psq=${plusQ(q)}`);
  }
  const psid = resultId(`p:${key}`);
  const products = catalog();
  const queries = suggestedQueries(q);
  const cols = matchCollections(q).slice(0, 3);
  const pages = matchPages(q).slice(0, 3);
  let html = "";
  if (queries.length) {
    html += `${header("Search suggestions")}
      <ul class="quick-search__suggested-queries-list list-reset">${queries
        .map(
          (s, i) => `<li class="quick-search__suggested-queries-list-item">
            <a href="/search?q=${plusQ(s)}&_pos=${i + 1}&_psq=${plusQ(q)}&_psid=${psid}&_ss=e" class="quick-search__result ff-body fs-body-75">
              <p
                class="quick-search__result-details quick-search__result-details--query"
                aria-label="${escapeHtml(s)}"
              >
                ${highlight(s, q)}
              </p>
            </a>
          </li>`,
        )
        .join("")}</ul>`;
  }
  html += POPULAR;
  if (handles.length) {
    html += header("Products");
    html += handles
      .slice(0, 3)
      .map((h, i) => predictiveProduct(products.get(h) as Product, i + 1, q, psid))
      .join("");
  }
  if (cols.length) {
    html += header("Collections");
    html += cols
      .map(
        (c, i) => `<a class="quick-search__result" href="${c.url}?_pos=${i + 1}&_psq=${plusQ(q)}&_psid=${psid}&_ss=e">
          <div class="quick-search__result-heading ff-body fs-body-75">${escapeHtml(c.title)}</div>
        </a>`,
      )
      .join("");
  }
  if (pages.length) {
    html += header("Pages");
    html += pages
      .map(
        (p, i) => `
          <a class="quick-search__result" href="${p.url}?_pos=${i + 1}&_psq=${plusQ(q)}&_psid=${psid}&_ss=e">
            <div class="quick-search__result-heading ff-body fs-body-75">${escapeHtml(p.title)}</div>
          </a>`,
      )
      .join("");
  }
  return `<div id="shopify-section-predictive-search" class="shopify-section">${html}\n</div>`;
}

/** `/search/suggest.json` (Shopify Predictive Search API) — used by section scripts to resolve product links. */
export function predictiveJson(q: string, limit = 10) {
  const products = catalog();
  const list = matchProducts(q, true)
    .slice(0, limit)
    .map((h) => products.get(h) as Product)
    .map((p) => {
      const prices = p.variants.map((v) => v.price);
      const compares = p.variants.map((v) => v.compareAtPrice ?? 0);
      const img = p.images[0];
      return {
        available: p.variants.some((v) => v.available),
        body: p.bodyHtml,
        compare_at_price_max: Math.max(...compares).toFixed(2),
        compare_at_price_min: Math.min(...compares).toFixed(2),
        handle: p.handle,
        id: p.id,
        image: img?.src ?? null,
        price: Math.min(...prices).toFixed(2),
        price_max: Math.max(...prices).toFixed(2),
        price_min: Math.min(...prices).toFixed(2),
        tags: p.tags,
        title: p.title,
        type: p.type,
        url: `/products/${p.handle}?_pos=1&_psq=${plusQ(q)}&_ss=e&_v=1.0`,
        variants: p.variants.map((v) => ({ available: v.available, id: v.id, price: v.price.toFixed(2), title: v.title })),
        vendor: p.vendor,
      };
    });
  return {
    resources: {
      results: {
        products: list,
        collections: matchCollections(q).map((c) => ({ handle: c.url.split("/").pop(), title: c.title, url: c.url })),
        pages: matchPages(q).map((p) => ({ handle: p.url.split("/").pop(), title: p.title, url: p.url })),
        queries: suggestedQueries(q).map((s) => ({ text: s, styled_text: highlight(s, q), url: `/search?q=${plusQ(s)}` })),
      },
    },
  };
}

// ------------------------------------------------------------------ search results page

export const PER_PAGE = 16;
const AVAILABILITY = "filter.v.availability";
const SORT_LABELS: Record<string, string> = {
  relevance: "Relevance",
  "price-ascending": "Price, low to high",
  "price-descending": "Price, high to low",
};

type Item = { kind: "product"; handle: string } | { kind: "page"; hit: PageHit };

function pageItem(hit: PageHit, pos: number, sid: string): string {
  return `<a
  href="${hit.url}?_pos=${pos}&_sid=${sid}&_ss=r"
  class="
    search-item
    search-item--page
    animation--item
    animation--item-initial
  "
><div class="search-item__meta">
    <h4 class="search-item__title ff-heading fs-heading-5-base fs-heading-4-base-ns">${escapeHtml(hit.title)}</h4>
    <span class="search-item__link btn btn--callout"
      ><span>Read now</span></span
    >
  </div>
  <div class="search-item__type fs-body-75">Page</div>
</a>
`;
}

const CHEVRON = `<span class="icon icon-new icon-chevron ">
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.875 7.438 12 17.563 22.125 7.438" stroke="currentColor" stroke-width="2"/></svg>
</span>`;

function pagination(page: number, pages: number, total: number, href: (n: number) => string): string {
  const hidden = `<li class="pagination__item pagination__item--arrow">
          <span
            class="
              pagination__navigation-button
              pagination__navigation-button--hidden
            "
            aria-hidden="true"
          >
          </span>
        </li>`;
  const arrow = (n: number, dir: "previous" | "next") => `<li class="pagination__item pagination__item--arrow">
          <a
            href="${href(n)}"
            class="
              pagination__navigation-button
              pagination__navigation-button--${dir}
            "
            aria-label="${dir === "next" ? "Next" : "Previous"} page of results"
          >
            ${CHEVRON}
${dir === "previous" ? "\n" : ""}          </a>
        </li>`;
  let list = page > 1 ? arrow(page - 1, "previous") : hidden;
  for (let n = 1; n <= pages; n++) {
    if (n === page) {
      list += `<li class="pagination__item pagination__item--active"><span class="pagination__navigation-button">${n}</span></li>`;
      continue;
    }
    list += `<li class="pagination__item${n === page - 1 ? " pagination__item--previous-page" : ""}"><a
              href="${href(n)}"
              class="pagination__navigation-button"
              aria-label="Page ${n} of results"
            >
              ${n}
            </a></li>`;
  }
  list += page < pages ? arrow(page + 1, "next") : hidden;
  const from = total ? (page - 1) * PER_PAGE + 1 : 0;
  const to = Math.min(total, page * PER_PAGE);
  return `<div class="pagination"><ul class="pagination__list">${list}</ul><p class="pagination__footer fs-body-75" data-pagination-item-count>
      You’re viewing ${from}-${to} of ${total}
      results
    </p></div>`;
}

const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));

export type SearchResult = { html: string; count: number };

/**
 * The search template's main section for `q` (+ `page`, `sort_by`, `filter.v.availability`), in the original markup.
 * Returns null when there is no query (the empty search page is the captured one).
 */
export function renderSearchMain(q: string, params: URLSearchParams): SearchResult | null {
  const term = q.trim();
  if (!term) return null;
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const sortBy = params.get("sort_by") ?? "";
  const avail = [...new Set(params.getAll(AVAILABILITY))].filter((v) => v === "1" || v === "0");
  const key = queryTokens(term).join(" ");
  const template = readOptional(templateSections("search__q_q-bra")[0]?.file ?? "");
  if (!template) return null;

  // the store's own responses for "bra" (default sort, no filter)
  if (currentMarket().isDefault && key === "bra" && term.toLowerCase() === "bra" && !avail.length && (!sortBy || sortBy === "relevance")) {
    if (page === 1) return { html: template, count: 57 };
    const captured = page <= 4 ? readOptional(`_shell_search_bra_p${page}.html`) : null;
    if (captured) return { html: captured, count: 57 };
  }

  const products = catalog();
  const pool = cards();
  let handles = matchProducts(term).filter((h) => pool.has(h));
  if (sortBy === "price-ascending") handles = [...handles].sort((a, b) => minPrice(products.get(a) as Product) - minPrice(products.get(b) as Product));
  if (sortBy === "price-descending") handles = [...handles].sort((a, b) => minPrice(products.get(b) as Product) - minPrice(products.get(a) as Product));
  const inStock = handles.filter((h) => products.get(h)?.variants.some((v) => v.available)).length;
  const outOfStock = handles.filter((h) => products.get(h)?.variants.some((v) => !v.available)).length;
  if (avail.length) {
    handles = handles.filter((h) => products.get(h)?.variants.some((v) => avail.includes(v.available ? "1" : "0")));
  }
  const items: Item[] = [
    ...handles.map((handle): Item => ({ kind: "product", handle })),
    ...(avail.length || sortBy.startsWith("price") ? [] : matchPages(term).map((hit): Item => ({ kind: "page", hit }))),
  ];
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pages);
  const sid = resultId(`s:${key}`);
  const slice = items.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const itemsHtml = slice
    .map((it, i) => {
      const pos = (current - 1) * PER_PAGE + i + 1;
      return it.kind === "product" ? `${positioned(pool.get(it.handle) as string, pos, sid)}\n` : pageItem(it.hit, pos, sid);
    })
    .join("");

  let html = template;
  // result grid
  const gridStart = html.search(/<div\s+class="\s*search__results\s+search__infinite-container/);
  if (gridStart >= 0) {
    const open = html.indexOf(">", gridStart) + 1;
    const end = divEnd(html, gridStart);
    const openTag = html
      .slice(gridStart, open)
      .replace(/search__infinite-container\s*\n\s*"/, total ? 'search__infinite-container\n                      \n                    "' : 'search__infinite-container\n                        search__results--no-products\n                    "');
    html = `${html.slice(0, gridStart)}${openTag}\n\n\n\n${itemsHtml}</div>${html.slice(end)}`;
  }
  // pagination
  const pagStart = html.indexOf('<div class="pagination">');
  if (pagStart >= 0) {
    const qs = (n: number) => {
      const p = new URLSearchParams();
      p.set("page", String(n));
      p.set("q", term);
      for (const v of avail) p.append(AVAILABILITY, v);
      if (sortBy) p.set("sort_by", sortBy);
      return `/search?${p.toString()}`;
    };
    html = html.slice(0, pagStart) + (pages > 1 ? pagination(current, pages, total, qs) : "") + html.slice(divEnd(html, pagStart));
  }
  const esc = escapeHtml(term);
  html = html
    .replace(/data-search-item-count="\d+"/, `data-search-item-count="${total}"`)
    .replace(/data-search-results-count="\d+"/, `data-search-results-count="${total}"`)
    .replace(/\d+ results for “bra”/, `${total} ${total === 1 ? "result" : "results"} for “${esc}”`)
    .replace(/(data-results-count>\s*)\d+ Results/, `$1${total} ${total === 1 ? "Result" : "Results"}`)
    .replace(/value="bra"/g, `value="${esc}"`)
    .replace(/\?q=bra&/g, `?q=${encodeURIComponent(term)}&`)
    .replace(/(In stock\s*<\/span>\s*<span class="filter-item__count fs-body-75">)\(\d+\)/g, `$1(${inStock})`)
    .replace(/(Out of stock\s*<\/span>\s*<span class="filter-item__count fs-body-75">)\(\d+\)/g, `$1(${outOfStock})`);
  // sort state
  if (sortBy && SORT_LABELS[sortBy]) {
    html = html
      .replace(/(<span data-sort-label>)Sort: [^<]*/, `$1Sort: ${SORT_LABELS[sortBy]}`)
      .replace(/\bchecked(="checked")?\s+(value="relevance")/g, "$2")
      .replace(new RegExp(`(name="sort_by"[^>]*?)(value="${sortBy}")`, "g"), `$1checked\n                      $2`);
  }
  // availability filter state: checked inputs
  for (const v of avail) {
    html = html.replace(new RegExp(`(data-filter="${AVAILABILITY}=${v}"\\s+data-value-escaped="${v}"\\s+id="[^"]*")`, "g"), "$1\n      checked");
  }
  return { html, count: total };
}

export function searchTitle(q: string, count: number): string {
  return `Search results:\n        ${count} ${count === 1 ? "result" : "results"} for “${q.trim()}”\n– Cherries`;
}
