import type { NextRequest } from "next/server";
import { localImage, productByHandle } from "@/lib/cart";
import { enterMarketFrom } from "@/lib/market";
import { marketProductJs } from "@/lib/market-catalog";

/**
 * `/products/<handle>.js` (rewritten here by src/proxy.ts): Shopify's product JSON. The captured payload is
 * served when we have it, otherwise it is rebuilt from the catalog (/products.json data) in the same shape.
 * Image URLs point at the local copies.
 */

const toLocal = (value: unknown): unknown => {
  if (typeof value === "string") return /cdn\.shopify\.com\/s\/files\//.test(value) ? localImage(value) ?? value : value;
  if (Array.isArray(value)) return value.map(toLocal);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, toLocal(v)]));
  }
  return value;
};

const cents = (n: number | null) => (n == null ? null : Math.round(n * 100));

export async function GET(request: NextRequest, { params }: { params: Promise<{ handle: string }> }) {
  const market = enterMarketFrom(request.headers);
  const { handle } = await params;
  const name = decodeURIComponent(handle).replace(/\.js$/, "");
  const notFound = () => Response.json({ status: 404, message: "Not Found", description: "Not Found" }, { status: 404 });
  // MARKETS: another market answers with its own catalogue and prices (404 for products it does not publish)
  if (!market.isDefault) {
    const js = marketProductJs(name, () => basePayload(name), market);
    return js ? Response.json(js) : notFound();
  }
  const data = basePayload(name);
  return data ? Response.json(data) : notFound();
}

/** The default market's payload: the captured one, else rebuilt from the catalogue in the same shape. */
function basePayload(name: string): Record<string, unknown> | null {
  const product = productByHandle(name);
  if (!product) return null;
  if (product.js && Object.keys(product.js).length) return toLocal(product.js) as Record<string, unknown>;

  const prices = product.variants.map((v) => cents(v.price)!);
  const compares = product.variants.map((v) => cents(v.compareAtPrice) ?? 0);
  const images = product.images.map((i) => i.src);
  const data = {
    id: product.id,
    title: product.title,
    handle: product.handle,
    description: product.bodyHtml,
    vendor: product.vendor,
    type: product.type,
    tags: product.tags,
    price: Math.min(...prices),
    price_min: Math.min(...prices),
    price_max: Math.max(...prices),
    available: product.variants.some((v) => v.available),
    price_varies: Math.min(...prices) !== Math.max(...prices),
    compare_at_price: Math.min(...compares) || null,
    compare_at_price_min: Math.min(...compares),
    compare_at_price_max: Math.max(...compares),
    compare_at_price_varies: Math.min(...compares) !== Math.max(...compares),
    variants: product.variants.map((v) => ({
      id: v.id,
      title: v.title,
      option1: v.options[0] ?? null,
      option2: v.options[1] ?? null,
      option3: v.options[2] ?? null,
      sku: v.sku,
      requires_shipping: true,
      taxable: false,
      featured_image: v.image ? { product_id: product.id, src: v.image, alt: product.title } : null,
      available: v.available,
      name: v.title === "Default Title" ? product.title : `${product.title} - ${v.title}`,
      public_title: v.title === "Default Title" ? null : v.title,
      options: v.options,
      price: cents(v.price),
      weight: 0,
      compare_at_price: cents(v.compareAtPrice),
      inventory_management: "shopify",
      barcode: "",
      requires_selling_plan: false,
      selling_plan_allocations: [],
    })),
    images,
    featured_image: images[0] ?? null,
    options: product.options.map((o, i) => ({ name: o.name, position: i + 1, values: o.values })),
    url: `/products/${product.handle}`,
    media: product.images.map((img, i) => ({
      alt: img.alt,
      id: product.id * 10 + i,
      position: i + 1,
      preview_image: { aspect_ratio: img.width / img.height, height: img.height, width: img.width, src: img.src },
      aspect_ratio: img.width / img.height,
      height: img.height,
      media_type: "image",
      src: img.src,
      width: img.width,
    })),
    requires_selling_plan: false,
    selling_plan_groups: [],
  };
  return data;
}
