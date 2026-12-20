import "server-only";
import fs from "node:fs";
import path from "node:path";
import collections from "@/data/collections.json";
import { capturedPages, readSection, templateSections, type CapturedPage } from "@/lib/sections";
import { registerSectionRenderer } from "./registry";
import { marketVariant } from "@/lib/market-catalog";

/**
 * Collection listing pages (owned by the "collections" area).
 *
 * Two collection templates exist on the original:
 *  - the default "bras" template (section type `collection`: story-icon tabs + product grids + quick-add popups,
 *    all client-side in collection_script.js) — static, the captured markup is served as is;
 *  - the Stiletto `product-grid` template (underwear collections) with the filter bar / filter drawer (availability
 *    filter), sort and pagination text. theme.js re-renders it through `?section_id=<id>&filter.v.availability=…&sort_by=…`
 *    and a full page load with the same query renders the same state server-side. `renderProductGrid` reproduces
 *    Shopify's output for those params from the captured (default state) markup: same product cards, re-ordered and
 *    filtered, with the active-filter state exactly as Shopify renders it (checked to the live site's responses).
 */

type CollectionData = { handle: string; title: string; products: string[] };
const COLLECTIONS = collections as CollectionData[];

type Variant = { id: number; price: number; available: boolean };
type CatalogProduct = { handle: string; title: string; variants: Variant[]; js?: { created_at?: string } };

let catalogCache: Map<string, CatalogProduct> | null = null;
function catalog(): Map<string, CatalogProduct> {
  if (!catalogCache) {
    const file = path.join(process.cwd(), "src", "data", "catalog.json");
    const list = JSON.parse(fs.readFileSync(file, "utf8")) as CatalogProduct[];
    catalogCache = new Map(list.map((p) => [p.handle, p]));
  }
  return catalogCache;
}

/** Captured page used as the template of collections that were not captured (the store's default collection template). */
const DEFAULT_TEMPLATE_KEY = "collections__all";

export type ListingPage = { key: string; page: CapturedPage; main: string };

/** Everything needed to render /collections/<handle>[?query], or null when the store has no such collection. */
export function renderListing(handle: string, searchParams: URLSearchParams): ListingPage | null {
  const key = `collections__${handle}`;
  const captured = capturedPages[key];
  if (captured) {
    const sections = templateSections(key).map((s) => {
      const html = readSection(s.file);
      return s.type === "product-grid" ? renderProductGrid(html, handle, searchParams) : html;
    });
    return { key, page: captured, main: `<main ${captured.mainAttrs}>${sections.join("\n")}</main>` };
  }
  const collection = COLLECTIONS.find((c) => c.handle === handle);
  const template = capturedPages[DEFAULT_TEMPLATE_KEY];
  if (!collection || !template) return null;
  // same template, only the collection-scoped product URLs change (/collections/<handle>/products/<p>)
  const sections = templateSections(DEFAULT_TEMPLATE_KEY).map((s) =>
    readSection(s.file).replaceAll('"/collections/all/products/', `"/collections/${handle}/products/`),
  );
  const page: CapturedPage = { ...template, title: `${collection.title}\n– Cherries` };
  return { key, page, main: `<main ${template.mainAttrs}>${sections.join("\n")}</main>` };
}

// ---------------------------------------------------------------- /collections (list-collections, 12 per page)

const LIST_KEY = "collections";
/** Live responses of /collections?page=N&section_id=<main> (only page 1 is in the page capture). */
const LIST_PAGES_DIR = path.join(process.cwd(), "reference", "states", "collections");

/** Port of scripts/capture.py ASSET_RE / asset_key: original asset URL -> local /cdn/... path when the file exists. */
const ASSET_RE =
  /(?:https?:)?(?:\/\/(?:(?:www.)?getfitcherries.com|cdn\.shopify\.com))?\/(?:cdn\/(?:shop|shopifycloud|fonts)|s\/files|extensions|cdn\/s)\/[^"'\s)>\\,]+/g;

function localAsset(raw: string): string {
  const url = new URL(raw.replaceAll("&amp;", "&"), "https://getfitcherries.com");
  let rel = url.pathname.replace(/^\//, "");
  const files = url.pathname.match(/^\/s\/files\/(?:\d+\/)+(files|products|t\/\d+\/assets)\/(.+)$/);
  if (files) rel = `cdn/shop/${files[1]}/${files[2]}`;
  return fs.existsSync(path.join(process.cwd(), "public", ...rel.split("/"))) ? `/${rel}` : raw;
}

/** /collections[?page=N]: the captured page 1, pages 2+ from the live section responses (assets made local). */
export function renderCollectionsList(pageNumber: number): ListingPage | null {
  const page = capturedPages[LIST_KEY];
  if (!page) return null;
  const ref = templateSections(LIST_KEY)[0];
  let main = ref ? readSection(ref.file) : "";
  if (pageNumber > 1) {
    const file = path.join(LIST_PAGES_DIR, `list-collections-page${pageNumber}.html`);
    if (!fs.existsSync(file)) return null;
    main = fs.readFileSync(file, "utf8").replace(ASSET_RE, localAsset);
  }
  return { key: LIST_KEY, page, main: `<main ${page.mainAttrs}>${main}</main>` };
}

// ---------------------------------------------------------------- product-grid (Stiletto collection section)

const AVAILABILITY = "filter.v.availability";

const AVAILABILITY_VALUES: Record<string, { label: string; dataFilter: string }> = {
  "1": { label: "In stock", dataFilter: "filter-in-stock" },
  "0": { label: "Out of stock", dataFilter: "filter-out-of-stock" },
};

const CLOSE_SMALL_ICON = `<span class="icon icon-new icon-close-small ">
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.717 1.975 3.347.605.604 3.346l1.37 1.37 2.742-2.74zm14.566 20.05 1.37 1.37 2.742-2.741-1.37-1.37-2.742 2.74zm2.742-17.308 1.37-1.37L20.654.604l-1.37 1.37 2.74 2.742zM1.975 19.283l-1.37 1.37 2.741 2.742 1.37-1.37-2.74-2.742zm0-14.566 8.654 8.654 2.742-2.742-8.654-8.654-2.742 2.742zm11.396 8.654 8.654-8.654-2.742-2.742-8.654 8.654 2.742 2.742zm-2.742-2.742-8.654 8.654 2.742 2.741 8.654-8.653-2.742-2.742zm0 2.742 8.654 8.653 2.742-2.74-8.654-8.655-2.742 2.742z" fill="currentColor"/></svg>
</span>
`;

/** End index (exclusive) of the element whose `<div` opens at `start`, balancing nested divs. */
function divEnd(html: string, start: number): number {
  const re = /<div(?=[\s>])|<\/div>/g;
  re.lastIndex = start;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return html.length;
}

type Card = { html: string; handle: string };

/** The product cards of the section, the markup around them and the original whitespace between two cards. */
function splitCards(html: string): { before: string; cards: Card[]; gap: string; after: string } | null {
  const starts: number[] = [];
  const re = /<div\s+class="\s*product-item\s/g;
  for (let m = re.exec(html); m; m = re.exec(html)) starts.push(m.index);
  if (!starts.length) return null;
  const ends = starts.map((start) => divEnd(html, start));
  const cards = starts.map((start, i) => {
    const card = html.slice(start, ends[i]);
    return { html: card, handle: card.match(/\/products\/([^"?/]+)/)?.[1] ?? "" };
  });
  const gap = starts.length > 1 ? html.slice(ends[0], starts[1]) : "\n";
  return { before: html.slice(0, starts[0]), cards, gap, after: html.slice(ends[ends.length - 1]) };
}

/** MARKETS: a variant's price / availability in the current market (the catalogue's in the default market). */
const priceOf = (p: CatalogProduct, v: Variant) => {
  const m = marketVariant(p.handle, v.id);
  return m && m !== "missing" ? m.price / 100 : v.price;
};
const availableIn = (p: CatalogProduct, v: Variant) => {
  const m = marketVariant(p.handle, v.id);
  return m && m !== "missing" ? m.available : v.available;
};
const minPrice = (p?: CatalogProduct) => (p?.variants.length ? Math.min(...p.variants.map((v) => priceOf(p, v))) : 0);

function sortCards(cards: Card[], sortBy: string): Card[] {
  const products = catalog();
  const by = (fn: (a: Card, b: Card) => number) => [...cards].sort(fn); // Array#sort is stable
  const title = (c: Card) => products.get(c.handle)?.title ?? c.handle;
  const created = (c: Card) => Date.parse(products.get(c.handle)?.js?.created_at ?? "") || 0;
  switch (sortBy) {
    case "title-ascending":
      return by((a, b) => title(a).localeCompare(title(b)));
    case "title-descending":
      return by((a, b) => title(b).localeCompare(title(a)));
    case "price-ascending":
      return by((a, b) => minPrice(products.get(a.handle)) - minPrice(products.get(b.handle)));
    case "price-descending":
      return by((a, b) => minPrice(products.get(b.handle)) - minPrice(products.get(a.handle)));
    case "created-ascending":
      return by((a, b) => created(a) - created(b));
    case "created-descending":
      return by((a, b) => created(b) - created(a));
    default:
      return cards; // manual / most-relevant / best-selling: the collection's own order (as captured)
  }
}

/** Card for a filtered listing: Shopify links the first variant matching the filter when it isn't the default one. */
function filteredCard(card: Card, values: string[]): Card | null {
  const product = catalog().get(card.handle);
  if (!product || !values.length) return card;
  const match = product.variants.find((v) => values.includes(availableIn(product, v) ? "1" : "0"));
  if (!match) return null;
  if (match.id === product.variants[0]?.id) return card;
  const html = card.html
    .replace(/(href="\/collections\/[^"]+\/products\/[^"?]+)"/g, `$1?variant=${match.id}"`)
    .replace(/(product-item__image--one[\s\S]*?<img\s+alt=)"[^"]*"/, '$1""');
  return { ...card, html };
}

function query(params: [string, string][]): string {
  return params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
}

export function renderProductGrid(captured: string, handle: string, searchParams: URLSearchParams): string {
  const html = captured.replace(/\r\n/g, "\n"); // captured fragments mix CRLF / LF line endings
  const sortParam = searchParams.get("sort_by");
  const active = [...new Set(searchParams.getAll(AVAILABILITY))].filter((v) => v in AVAILABILITY_VALUES);
  if (!sortParam && !active.length) return captured;

  const parts = splitCards(html);
  if (!parts) return html;
  const cards = sortCards(parts.cards, sortParam ?? "")
    .map((c) => filteredCard(c, active))
    .filter((c): c is Card => c != null);
  let out = parts.before + cards.map((c) => c.html).join(parts.gap) + parts.after;
  const count = cards.length;

  // ---- sort state
  if (sortParam) {
    const label = out.match(new RegExp(`value="${sortParam}"[\\s\\S]*?<span class="filter-item__label">([^<]*)</span>`))?.[1];
    if (label) {
      out = out.replace(/(<span data-sort-label>)Sort: [^<]*(<\/span>)/, `$1Sort: ${label}$2`);
      // desktop list: move the bare `checked`; mobile drawer list: `checked="checked"` on the chosen value
      out = out.replace(/(name="sort_by"\s+data-sort-item-input\s+)checked\s+/, "$1");
      out = out.replace(
        new RegExp(`(name="sort_by"\\s+data-sort-item-input\\s+)(value="${sortParam}")`),
        `$1checked\n                        $2`,
      );
      out = out.replace(
        new RegExp(`(name="sort_by"\\s+)(value="${sortParam}"[^>]*id="[^"]*--mobile")`),
        `$1checked="checked"\n                        $2`,
      );
    }
  }

  // ---- result counts
  out = out.replace(/data-collection-products-count="\d+"/, `data-collection-products-count="${count}"`);
  out = out.replace(/(You’re viewing )\d+-\d+ of \d+/, `$1${count ? 1 : 0}-${count} of ${count}`);
  out = out.replace(/(data-results-count>\s*)\d+ Results?/, `$1${count} ${count === 1 ? "Result" : "Results"}`);

  if (!active.length) return out;

  // ---- active filter state (availability group)
  const n = active.length;
  const values = ["1", "0"].filter((v) => active.includes(v)); // Shopify's order of the availability values
  const valueLabels = values.map((v) => AVAILABILITY_VALUES[v].label).join(", ");
  const otherParams = (without: string): [string, string][] => [
    ...values.filter((v) => v !== without).map((v): [string, string] => [AVAILABILITY, v]),
    ...(sortParam ? [["sort_by", sortParam] as [string, string]] : []),
  ];
  const pills = values
    .map((v) => {
      const q = query(otherParams(v));
      return `<a
        href="/collections/${handle}${q ? `?${q}` : ""}"
        class="active-filters__active-filter fs-body-75 no-transition"
        data-remove-filter
        data-filter="${AVAILABILITY_VALUES[v].dataFilter}"
        data-name="${AVAILABILITY}"
        data-value="${v}"
        data-value-escaped="${v}"
      >${AVAILABILITY_VALUES[v].label}
${CLOSE_SMALL_ICON}</a>`;
    })
    .join("");

  out = out
    // filter bar form + drawer panel get `filters-active`
    .replace(/(filter-bar--sticky\n)\s*\n(\s*animation--filter-bar)/, `$1    filters-active\n$2`)
    .replace(/(filter-drawer__panel\n)\s*\n(\s*animation\n\s*animation--filter-drawer\n\s*"\s*data-filter-modal="__tags")/, `$1          filters-active\n$2`)
    // the filters dropdown of the filter bar is open
    .replace(/(data-dropdown-toggle="filter-bar-filters"[\s\S]*?aria-expanded=)"false"/, '$1"true"')
    .replace(/(data-dropdown="filter-bar-filters"\s*aria-hidden=)"true"(\s*style=)"display: none"/, '$1"false"$2"display: block"')
    // counts
    .replace(/(Filter\n<\/span>)(<span class="icon icon-new icon-chevron-small ">)/, `$1<span class="filter-bar__button-count" data-active-filter-count>${n}</span>$2`)
    .replace(
      /(aria-controls="beschikbaarheid"\s*>\s*Beschikbaarheid\n)(<span class="icon)/,
      `$1<span class="filter-group__label-count" data-group-active-count>${n}</span>$2`,
    )
    .replace(/(filter-group__values-active-values fs-body-50">)0 selected/, `$1${valueLabels}`)
    .replace(/(class="btn btn--text-link fs-body-50 filter-group__reset)"/, '$1 active"')
    .replace(/(data-tags-dropdown[\s\S]*?Filter\n)(<\/button>)/, `$1<span class="mobile-filters__button-count">${n}</span>$2`)
    .replace(/(data-filter-drawer-title\s*>\s*Filter\n)(<\/h2>)/, `$1<span class="filter-drawer__title-count ff-body fs-body-100">${n}</span>$2`)
    .replace(
      /(<span class="filter-drawer__group-toggle-label">\s*Beschikbaarheid\n)(<\/span>)(<\/span>)/,
      `$1<span class="filter-drawer__group-toggle-count fs-body-50" data-group-active-count>${n}</span>$2<span class="filter-drawer__group-toggle-active-values fs-body-50">${valueLabels}</span>$3`,
    )
    // active filter pills (filter bar + drawer footer)
    .replaceAll(/(<div class="active-filters" data-active-filters>)\n/g, `$1${pills}\n`);

  // checked filter inputs (top bar + drawer)
  for (const v of values) {
    out = out.replaceAll(
      new RegExp(`(data-filter="${AVAILABILITY}=${v}"\\s+data-value-escaped="${v}"\\s+id="[^"]*")`, "g"),
      "$1\n      checked",
    );
  }
  return out;
}

// Section Rendering API: theme.js fetches `<collection url>?section_id=<id>&<filters/sort>`
registerSectionRenderer((req) => {
  if (req.type !== "product-grid") return null;
  const handle = req.path.match(/^\/collections\/([^/]+)\/?$/)?.[1];
  if (!handle) return null;
  const key = `collections__${decodeURIComponent(handle)}`;
  const ref = capturedPages[key]?.sections.find((s) => s.type === "product-grid");
  if (!ref) return null;
  return renderProductGrid(readSection(ref.file), decodeURIComponent(handle), req.searchParams);
}, "listing:product-grid");
