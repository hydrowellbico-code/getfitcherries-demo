import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import catalogJson from "@/data/catalog.json";
import { currentMarket, marketMoney, marketMoneyWithCurrency } from "@/lib/market";
import { marketVariant } from "@/lib/market-catalog";

/**
 * Local "mini Shopify" cart. State lives in the `gfc_cart` cookie (JSON) so every server-rendered piece
 * (header count, /cart page, drawer) is right on first paint. `cartJson()` answers exactly like Shopify's
 * `/cart.js` (prices in EUR cents), including the two discounts the original store runs:
 *   - Kaching Bundles deals ("Buy 2 Get 2 Free" / "Buy 3 Get 3 Free"): lines carrying the `__kaching_bundles`
 *     property of one deal instance -> the cheapest bras of the deal and its gift lines are free;
 *   - the AMP rewards tiers: 5% OFF from €101.28, 15% OFF from €184.14 (cart-level, allocated across lines).
 */

export const CART_COOKIE = "gfc_cart";
const PUBLIC_DIR = path.join(process.cwd(), "public");

// ---------- catalog ----------

type CatalogVariant = {
  id: number;
  title: string;
  options: string[];
  price: number;
  compareAtPrice: number | null;
  available: boolean;
  sku: string | null;
  image: string | null;
};
type CatalogImage = { src: string; width: number; height: number; alt: string };
type CatalogProduct = {
  id: number;
  handle: string;
  title: string;
  vendor: string;
  type: string;
  tags: string[];
  bodyHtml: string;
  options: { name: string; values: string[] }[];
  variants: CatalogVariant[];
  images: CatalogImage[];
  js: Record<string, unknown>;
};

export const catalog = catalogJson as unknown as CatalogProduct[];
const byVariant = new Map<number, { product: CatalogProduct; variant: CatalogVariant }>();
const byHandle = new Map<string, CatalogProduct>();
for (const product of catalog) {
  byHandle.set(product.handle, product);
  for (const variant of product.variants) byVariant.set(variant.id, { product, variant });
}
export const productByHandle = (handle: string) => byHandle.get(handle);
export const findVariant = (id: number) => byVariant.get(id);

/**
 * MARKETS: price (cents of the market currency), compare-at and availability of a variant in the current market —
 * the live market's prices (src/lib/market-catalog.ts); the default market (NL/EUR) keeps the catalogue prices.
 * Null when the market's catalogue does not publish the product.
 */
export function variantPricing(product: CatalogProduct, variant: CatalogVariant): { price: number; compareAt: number; available: boolean } | null {
  const m = marketVariant(product.handle, variant.id);
  if (m === null) return { price: cents(variant.price), compareAt: cents(variant.compareAtPrice), available: variant.available };
  if (m === "missing") return null;
  return { price: m.price, compareAt: m.compare_at_price ?? 0, available: m.available };
}
const inMarket = (l: StoredLine) => {
  const found = findVariant(Number(l.v));
  return !!found && variantPricing(found.product, found.variant) !== null;
};

function cents(n: number | null | undefined) {
  return n == null ? 0 : Math.round(n * 100);
}

/** Shopify CDN URL -> local copy under public/ when we have it (no network to Shopify from the clone). */
export function localImage(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("/cdn/")) return url.split("?")[0];
  const m = url.match(/\/s\/files\/(?:\d+\/)+(files|products)\/([^?#]+)/) ?? url.match(/\/cdn\/shop\/(files|products)\/([^?#]+)/);
  if (!m) return url;
  const rel = `/cdn/shop/${m[1]}/${decodeURIComponent(m[2])}`;
  return fs.existsSync(path.join(PUBLIC_DIR, ...rel.split("/"))) ? rel : url;
}

type ImageInfo = { src: string; width: number; height: number; alt: string };

/** Variant image (the variant's own picture, else the product's first one) with its dimensions. */
export function variantImage(product: CatalogProduct, variant: CatalogVariant): ImageInfo | null {
  const jsVariants = (product.js?.variants ?? []) as { id: number; featured_image?: { src: string; width: number; height: number; alt: string | null } | null }[];
  const fi = jsVariants.find((v) => v.id === variant.id)?.featured_image;
  if (fi?.src) {
    const src = localImage(fi.src) ?? fi.src;
    return { src, width: fi.width, height: fi.height, alt: fi.alt ?? product.title };
  }
  if (variant.image) {
    const img = product.images.find((i) => i.src === variant.image);
    return { src: variant.image, width: img?.width ?? 1200, height: img?.height ?? 1200, alt: img?.alt ?? product.title };
  }
  const first = product.images[0];
  return first ? { src: first.src, width: first.width, height: first.height, alt: first.alt } : null;
}

// ---------- stored state ----------

type StoredLine = { v: number; q: number; p?: Record<string, string>; h: string };
export type StoredCart = { t: string; n: string; a: Record<string, string>; l: StoredLine[] };

const newToken = () => crypto.randomBytes(12).toString("base64url");
const emptyCart = (): StoredCart => ({ t: newToken(), n: "", a: {}, l: [] });

export function parseCookieHeader(cookieHeader: string, name: string): string | null {
  for (const part of cookieHeader.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

export function readCart(cookieHeader: string | null | undefined): StoredCart {
  const raw = parseCookieHeader(cookieHeader ?? "", CART_COOKIE);
  if (!raw) return emptyCart();
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as Partial<StoredCart>;
    // lines of products the current market does not sell are left out (Shopify drops them when the market changes)
    const lines = Array.isArray(data.l) ? data.l.filter((l) => findVariant(Number(l.v)) && l.q > 0 && inMarket(l)) : [];
    return { t: data.t || newToken(), n: data.n ?? "", a: data.a ?? {}, l: lines };
  } catch {
    return emptyCart();
  }
}

export function cartCookie(cart: StoredCart): string {
  return `${CART_COOKIE}=${encodeURIComponent(JSON.stringify(cart))}; Path=/; Max-Age=1209600; SameSite=Lax`;
}

/** Shopify line key: `<variant id>:<32 hex>` — the hex depends on the line properties. */
const propsHash = (props?: Record<string, string>) =>
  crypto.createHash("md5").update(JSON.stringify(props ?? {})).digest("hex");
export const lineKey = (l: StoredLine) => `${l.v}:${l.h}`;

const cleanProps = (props: unknown): Record<string, string> | undefined => {
  if (!props || typeof props !== "object") return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(props as Record<string, unknown>)) {
    if (v == null || v === "") continue;
    out[k] = typeof v === "string" ? v : JSON.stringify(v);
  }
  return Object.keys(out).length ? out : undefined;
};

export class CartError extends Error {
  constructor(public status: number, public description: string) {
    super(description);
  }
}

export type AddItem = { id: number; quantity: number; properties?: unknown };

/** Adds like Shopify: every add goes to the top of the cart; same variant + same properties merges. */
export function addItems(cart: StoredCart, items: AddItem[]): string[] {
  const keys: string[] = [];
  for (const item of items) {
    const id = Number(item.id);
    const found = findVariant(id);
    if (!found) throw new CartError(404, "Cannot find variant");
    const pricing = variantPricing(found.product, found.variant);
    if (!pricing) throw new CartError(404, "Cannot find variant");
    if (!pricing.available) throw new CartError(422, `The product '${found.product.title}' is already sold out.`);
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const p = cleanProps(item.properties);
    const h = propsHash(p);
    const existing = cart.l.find((l) => l.v === id && l.h === h);
    if (existing) {
      existing.q += qty;
      keys.push(lineKey(existing));
    } else {
      const line: StoredLine = { v: id, q: qty, h, ...(p ? { p } : {}) };
      cart.l.unshift(line);
      keys.push(lineKey(line));
    }
  }
  return keys;
}

/** Finds a line by key, variant id or 1-based line number (the /cart/change.js identifiers). */
export function findLine(cart: StoredCart, ref: { id?: unknown; line?: unknown }): StoredLine | undefined {
  if (ref.line != null && ref.line !== "") return cart.l[Number(ref.line) - 1];
  const id = String(ref.id ?? "");
  if (id.includes(":")) return cart.l.find((l) => lineKey(l) === id);
  return cart.l.find((l) => String(l.v) === id);
}

export function setQuantity(cart: StoredCart, line: StoredLine, quantity: number) {
  const q = Math.max(0, Math.floor(quantity));
  if (q === 0) cart.l = cart.l.filter((l) => l !== line);
  else line.q = q;
}

export function updateQuantities(cart: StoredCart, updates: unknown) {
  if (Array.isArray(updates)) {
    const lines = [...cart.l];
    updates.forEach((q, i) => lines[i] && setQuantity(cart, lines[i], Number(q)));
    return;
  }
  if (updates && typeof updates === "object") {
    for (const [ref, q] of Object.entries(updates as Record<string, unknown>)) {
      const line = findLine(cart, { id: ref });
      if (line) setQuantity(cart, line, Number(q));
      else if (Number(q) > 0 && findVariant(Number(ref))) addItems(cart, [{ id: Number(ref), quantity: Number(q) }]);
    }
  }
}

// ---------- discounts ----------

/** Kaching deal bars of the store: bar id -> title and how many items are paid / free. */
const KACHING_DEALS: Record<string, { title: string; paid: number; free: number }> = {
  "7d232164-3859-4941-b9a7-752342f39173": { title: "Buy 2 Get 2 Free", paid: 2, free: 2 },
  "a753df43-b852-4474-9743-8bbf2a5dba0d": { title: "Buy 3 Get 3 Free", paid: 3, free: 3 },
};
/** Kaching quantity-break bars with a percentage discount (crop top "2-Pack": 30% off each item). */
const KACHING_PERCENT: Record<string, { title: string; percent: number; quantity: number }> = {
  XqQC: { title: "2-Pack", percent: 30, quantity: 2 },
};
/** AMP rewards tiers (thresholds in cents, compared to the cart total after line discounts). */
export const REWARD_TIERS = [
  { threshold: 2762, title: "Free Shipping" },
  { threshold: 10128, title: "5% OFF" },
  { threshold: 18414, title: "15% OFF" },
];
/**
 * MARKETS: the tiers are set in the store currency (USD 30 / 110 / 200) and converted with the market's rate
 * (EUR: 30 × 0.920697365 = 27.62…), like the AMP app and Shopify's minimum-subtotal discounts do.
 */
const TIER_BASE_USD = [30, 110, 200];
export const tierThreshold = (i: number) => {
  const m = currentMarket();
  return m.isDefault ? REWARD_TIERS[i].threshold : Math.round(TIER_BASE_USD[i] * Number(m.group.rate) * 100);
};

type KachingProps = { deal?: string; v?: string; bid?: string; main?: boolean; gift?: string; collectionBreaksProduct?: boolean; id?: string };
const kachingOf = (l: StoredLine): KachingProps | null => {
  const raw = l.p?.__kaching_bundles;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as KachingProps;
  } catch {
    return null;
  }
};

type Application = {
  type: string;
  key: string;
  title: string;
  description: null;
  value: string;
  created_at: string;
  value_type: "percentage";
  allocation_method: "each" | "across";
  target_selection: "entitled" | "all";
  target_type: "line_item";
  total_allocated_amount: number;
};
type Allocation = { amount: number; application: Application; cartLevel: boolean };

const appKey = (seed: string) => {
  const h = crypto.createHash("md5").update(seed).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};
const application = (seed: string, title: string, value: number, method: "each" | "across", createdAt: string): Application => ({
  type: "",
  key: appKey(seed),
  title,
  description: null,
  value: value.toFixed(1),
  created_at: createdAt,
  value_type: "percentage",
  allocation_method: method,
  target_selection: method === "each" ? "entitled" : "all",
  target_type: "line_item",
  total_allocated_amount: 0,
});

// ---------- /cart.js ----------

const stripHtml = (html: string) =>
  html
    .replace(/<\/(p|li|h\d|div)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export function cartJson(cart: StoredCart) {
  const createdAt = new Date().toISOString();
  const lines = cart.l.map((l) => {
    const { product, variant } = findVariant(l.v)!;
    return { l, product, variant, price: variantPricing(product, variant)!.price, allocations: [] as Allocation[] };
  });

  // Kaching deals: one group per deal instance (`v`)
  const groups = new Map<string, typeof lines>();
  for (const line of lines) {
    const k = kachingOf(line.l);
    if (!k?.v) continue;
    const g = groups.get(k.v) ?? [];
    g.push(line);
    groups.set(k.v, g);
  }
  // percentage quantity breaks: lines of the same product carrying the bar id
  const percentGroups = new Map<string, typeof lines>();
  for (const line of lines) {
    const k = kachingOf(line.l);
    if (!k?.bid || !KACHING_PERCENT[k.bid]) continue;
    const g = percentGroups.get(`${k.bid}:${line.product.id}`) ?? [];
    g.push(line);
    percentGroups.set(`${k.bid}:${line.product.id}`, g);
  }
  for (const [gk, group] of percentGroups) {
    const deal = KACHING_PERCENT[gk.split(":")[0]];
    if (group.reduce((s, x) => s + x.l.q, 0) < deal.quantity) continue;
    const app = application(`pct:${gk}:${cart.t}`, deal.title, deal.percent, "each", createdAt);
    for (const x of group) {
      const amount = Math.round((x.price * deal.percent) / 100) * x.l.q;
      x.allocations.push({ amount, application: app, cartLevel: false });
      app.total_allocated_amount += amount;
    }
  }
  for (const [v, group] of groups) {
    const main = group.map((x) => kachingOf(x.l)).find((k) => k?.bid && KACHING_DEALS[k.bid]);
    const deal = main?.bid ? KACHING_DEALS[main.bid] : undefined;
    if (!deal) continue;
    const units = group.filter((x) => !kachingOf(x.l)?.gift).flatMap((x) => Array.from({ length: x.l.q }, () => x));
    if (units.length < deal.paid + deal.free) continue;
    const freeUnits = [...units].sort((a, b) => a.price - b.price).slice(0, deal.free);
    const bras = application(`${v}:bras`, deal.title, 100, "each", createdAt);
    for (const unit of freeUnits) {
      const existing = unit.allocations.find((a) => a.application === bras);
      if (existing) existing.amount += unit.price;
      else unit.allocations.push({ amount: unit.price, application: bras, cartLevel: false });
      bras.total_allocated_amount += unit.price;
    }
    for (const gift of group.filter((x) => kachingOf(x.l)?.gift)) {
      const app = application(`${v}:gift:${gift.l.v}`, deal.title, 100, "each", createdAt);
      const amount = gift.price * gift.l.q;
      app.total_allocated_amount = amount;
      gift.allocations.push({ amount, application: app, cartLevel: false });
    }
  }

  const lineLevel = (x: (typeof lines)[number]) => x.allocations.reduce((s, a) => s + a.amount, 0);
  const itemsSubtotal = lines.reduce((s, x) => s + x.price * x.l.q - lineLevel(x), 0);

  // AMP reward tiers: cart-level percentages allocated across lines. The 15% tier is applied by the store as
  // two stacked automatic discounts, "5% OFF" + "10% OFF" (as the live cart shows).
  const cartApps: Application[] = [];
  const tierDiscounts = [
    { threshold: tierThreshold(1), title: "5% OFF", percent: 5 },
    { threshold: tierThreshold(2), title: "10% OFF", percent: 10 },
  ].filter((t) => itemsSubtotal >= t.threshold);
  for (const t of tierDiscounts) {
    const app = application(`tier:${t.title}:${cart.t}`, t.title, t.percent, "across", createdAt);
    const total = Math.round((itemsSubtotal * t.percent) / 100);
    const eligible = lines.filter((x) => x.price * x.l.q - lineLevel(x) > 0);
    let left = total;
    eligible.forEach((x, i) => {
      const base = x.price * x.l.q - lineLevel(x);
      const amount = i === eligible.length - 1 ? left : Math.round((base * total) / itemsSubtotal);
      left -= amount;
      x.allocations.push({ amount, application: app, cartLevel: true });
    });
    app.total_allocated_amount = total;
    cartApps.push(app);
  }

  const items = lines.map(({ l, product, variant, price, allocations }) => {
    const img = variantImage(product, variant);
    const lineDiscount = allocations.filter((a) => !a.cartLevel).reduce((s, a) => s + a.amount, 0);
    const allDiscount = allocations.reduce((s, a) => s + a.amount, 0);
    const finalLine = price * l.q - lineDiscount;
    const finalPrice = Math.round(finalLine / l.q);
    const defaultOnly = variant.title === "Default Title";
    return {
      id: variant.id,
      properties: l.p ?? {},
      quantity: l.q,
      variant_id: variant.id,
      key: lineKey(l),
      title: defaultOnly ? product.title : `${product.title} - ${variant.title}`,
      price,
      original_price: price,
      presentment_price: price / 100,
      discounted_price: finalPrice,
      line_price: finalLine,
      original_line_price: price * l.q,
      total_discount: allDiscount,
      discounts: allocations.map((a) => ({ amount: a.amount, title: a.application.title })),
      sku: variant.sku,
      grams: 0,
      vendor: product.vendor,
      taxable: false,
      product_id: product.id,
      product_has_only_default_variant: defaultOnly,
      gift_card: product.handle === "gift-card",
      final_price: finalPrice,
      final_line_price: finalLine,
      url: `/products/${product.handle}?variant=${variant.id}`,
      featured_image: img
        ? { aspect_ratio: +(img.width / img.height).toFixed(3), alt: img.alt, height: img.height, url: img.src, width: img.width }
        : null,
      image: img?.src ?? null,
      handle: product.handle,
      requires_shipping: true,
      product_type: product.type,
      product_title: product.title,
      product_description: stripHtml(product.bodyHtml),
      variant_title: defaultOnly ? null : variant.title,
      variant_options: variant.options,
      options_with_values: product.options.map((o, i) => ({ name: o.name, value: variant.options[i] })),
      line_level_discount_allocations: allocations
        .filter((a) => !a.cartLevel)
        .map((a) => ({ amount: a.amount, discount_application: a.application })),
      line_level_total_discount: lineDiscount,
      quantity_rule: { min: 1, max: null, increment: 1 },
      has_components: false,
    };
  });

  const original = items.reduce((s, i) => s + i.original_line_price, 0);
  const cartLevelTotal = cartApps.reduce((s, a) => s + a.total_allocated_amount, 0);
  const total = itemsSubtotal - cartLevelTotal;
  return {
    token: cart.t,
    note: cart.n,
    attributes: cart.a,
    original_total_price: original,
    total_price: total,
    total_discount: original - total,
    total_weight: 0,
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    items,
    requires_shipping: items.length > 0,
    currency: currentMarket().group.currency,
    items_subtotal_price: itemsSubtotal,
    cart_level_discount_applications: cartApps,
    discount_codes: [] as { code: string; applicable: boolean }[],
  };
}

export type CartJson = ReturnType<typeof cartJson>;
export type CartItem = CartJson["items"][number];

/** Market money format (NL: `€{{amount_with_comma_separator}}` -> "€29,95"). */
export const money = (amount: number) => marketMoney(amount);
/** Same with the currency code (`money_with_currency_format`, NL -> "€29,95 EUR"). */
export const moneyWithCurrency = (amount: number) => marketMoneyWithCurrency(amount);

/** Item count from the cookie header (header bubble). */
export const cartCount = (cookieHeader: string | null | undefined) =>
  readCart(cookieHeader).l.reduce((s, l) => s + l.q, 0);

/** Compare-at price (cents) of a cart item's variant, 0 when none. */
export const compareAtOf = (variantId: number) => {
  const found = findVariant(variantId);
  return found ? variantPricing(found.product, found.variant)?.compareAt ?? 0 : 0;
};
