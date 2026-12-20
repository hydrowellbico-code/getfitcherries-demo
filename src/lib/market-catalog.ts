import "server-only";
import fs from "node:fs";
import path from "node:path";
import { currentMarket, type Market } from "@/lib/market";

/**
 * Per-market prices / catalogue (src/data/markets/<group>/products.json, built by scripts/prepare.py from the live
 * `/products/<h>.js` of each market): which products the market's catalogue publishes, and every variant's price /
 * compare-at price (cents of the market currency) and availability. The default market (NL) keeps the base data
 * (catalog.json + the captured payloads), so these helpers return null for it and callers keep their own logic.
 */

type VariantPrice = { price: number; compare_at_price: number | null; available: boolean };
type ProductPrices = { product: Record<string, unknown>; variants: Record<string, VariantPrice> };

const DIR = path.join(process.cwd(), "src", "data", "markets");
const cache = new Map<string, Record<string, ProductPrices>>();
const shared = new Map<string, Record<string, unknown> | null>();

function groupProducts(m: Market): Record<string, ProductPrices> | null {
  if (m.isDefault) return null;
  const key = m.group.key;
  if (!cache.has(key)) {
    const file = path.join(DIR, key, "products.json");
    cache.set(key, fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, ProductPrices>) : {});
  }
  return cache.get(key) ?? null;
}

/** Whether the market's catalogue has this product (always true in the default market). */
export function inMarketCatalogue(handle: string, m: Market = currentMarket()): boolean {
  const products = groupProducts(m);
  return !products || handle in products;
}

/** Price data of a variant in a non-default market (null in the default market; `missing` when not published there). */
export function marketVariant(handle: string, variantId: number, m: Market = currentMarket()): VariantPrice | "missing" | null {
  const products = groupProducts(m);
  if (!products) return null;
  return products[handle]?.variants[String(variantId)] ?? "missing";
}

/**
 * `/products/<h>.js` payload of a non-default market: the payload captured in a market (shared, else `fallback`, the
 * default market's) with this market's prices. Null when the market's catalogue does not publish the product (404).
 */
export function marketProductJs(handle: string, fallback: () => Record<string, unknown> | null, m: Market = currentMarket()): Record<string, unknown> | null {
  const prices = groupProducts(m)?.[handle];
  if (!prices) return null;
  if (!shared.has(handle)) {
    const file = path.join(DIR, "product-js", `${handle}.json`);
    shared.set(handle, fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>) : null);
  }
  const base = shared.get(handle) ?? fallback();
  if (!base) return null;
  const variants = (base.variants as Record<string, unknown>[]).map((v) => ({ ...v, ...(prices.variants[String(v.id)] ?? {}) }));
  return { ...base, ...prices.product, variants };
}
