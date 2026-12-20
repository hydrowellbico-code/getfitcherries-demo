import "server-only";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { catalog, productByHandle, variantImage, variantPricing } from "@/lib/cart";
import { capturedPages, readSection, templateSections } from "@/lib/sections";
import { currentMarket, marketMoney } from "@/lib/market";
import { registerSectionRenderer } from "./registry";

/**
 * Product pages: the original server-rendered sections plus the app layers the live page shows, rebuilt locally:
 *  - Rio "Variant Image Wizard" gallery: its app block (runtime config) + its local runtime/stylesheet;
 *  - Kaching Bundles deal widget (Buy 1 / Buy 2 Get 2 Free / Buy 3 Get 3 Free, collection breaks, free gifts),
 *    Globo colour swatches and the Judge.me review widget: rendered by public/js/pdp-*.js from the data below,
 *    like the apps render them on the original (client-side), with the apps' own captured styles.
 */

const PDP_DIR = path.join(process.cwd(), "src", "data", "pdp");

type PdpData = {
  rio?: string;
  kaching?: Record<string, unknown> | null;
  kachingCss?: string;
  kachingProduct?: Record<string, unknown>;
  kachingStatic?: string;
  head?: string;
};

const cache = new Map<string, PdpData | null>();
/** MARKETS: a market's own pdp data (src/data/markets/<group>/pdp, prices in its currency) else the default market's. */
function pdpData(handle: string): PdpData | null {
  const market = currentMarket();
  const ckey = market.isDefault ? handle : `${market.group.key}/${handle}`;
  if (!cache.has(ckey)) {
    const own = market.isDefault ? null : path.join(process.cwd(), "src", "data", "markets", market.group.key, "pdp", `${handle}.json.gz`);
    const file = path.join(PDP_DIR, `${handle}.json`);
    const text = own && fs.existsSync(own)
      ? zlib.gunzipSync(fs.readFileSync(own)).toString("utf8")
      : fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    cache.set(ckey, text ? (JSON.parse(text) as PdpData) : null);
  }
  return cache.get(ckey) ?? null;
}
const readJson = <T>(name: string, fallback: T): T => {
  const file = path.join(PDP_DIR, name);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as T) : fallback;
};

const cents = (n: number | null | undefined) => (n == null ? null : Math.round(n * 100));

/** Free-gift products of the deals (gid -> data the widget shows). */
function giftProducts() {
  const out: Record<string, unknown> = {};
  for (const p of catalog) {
    if (p.handle !== "cherries-bra-washing-bag" && p.handle !== "gift-card") continue;
    out[`gid://shopify/Product/${p.id}`] = {
      id: p.id,
      handle: p.handle,
      title: p.title,
      image: p.images[0]?.src ?? null,
      imageAlt: p.images[0]?.alt ?? p.title,
      variants: p.variants.map((v) => {
        // MARKETS: the gift's price in the market currency (shown struck through by the deal widget)
        const pr = variantPricing(p, v);
        return { id: v.id, price: pr ? pr.price : cents(v.price), compareAtPrice: pr ? pr.compareAt || null : cents(v.compareAtPrice) };
      }),
    };
  }
  return out;
}

/** Product data for the Globo swatches (options, variants with availability). */
function swatchProduct(handle: string) {
  const p = productByHandle(handle);
  if (!p) return null;
  return {
    id: p.id,
    options: p.options.map((o) => o.name),
    variants: p.variants.map((v) => ({ id: v.id, options: v.options, available: variantPricing(p, v)?.available ?? false, image: variantImage(p, v)?.src ?? null })),
  };
}

const jsonScript = (id: string, data: unknown) =>
  `<script type="application/json" id="${id}">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

/** The product page `<main>` content: captured sections, the main one patched, plus the app layers. */
export function renderProductMain(handle: string, origin: string): string | null {
  const key = `products__${handle}`;
  const page = capturedPages[key];
  if (!page) return null;
  const data = pdpData(handle) ?? {};
  const sections = templateSections(key)
    .map((s) => {
      const html = readSection(s.file);
      if (s.type !== "main") return html;
      // store availability: theme.js requests `${base-url}/variants/<id>/?section_id=store-availability`
      return html.replace(/data-base-url="\/"/g, `data-base-url="${origin}"`);
    })
    .join("\n");

  const kaching = data.kaching
    ? {
        settings: data.kaching,
        product: data.kachingProduct,
        choose: readJson<string[]>("_kaching_choose.json", [])
          .map((h) => pdpData(h)?.kachingProduct)
          .filter(Boolean),
        gifts: giftProducts(),
        staticHtml: data.kachingStatic ?? null,
      }
    : null;
  const client = {
    handle,
    kaching,
    globo: readJson<unknown[]>("_globo.json", []),
    product: swatchProduct(handle),
  };

  const assets = [
    '<link rel="stylesheet" href="/extensions/01a1c8b3-baf3-77e7-bfe5-9a4495849d9a/glo-color-swatch-281/assets/globo.swatch.bundle.base_styles.css">',
    '<link rel="stylesheet" href="/extensions/01a1c8b3-baf3-77e7-bfe5-9a4495849d9a/glo-color-swatch-281/assets/globo.swatch.bundle.product_styles.css">',
    '<link rel="stylesheet" href="/extensions/01a1c8b3-baf3-77e7-bfe5-9a4495849d9a/glo-color-swatch-281/assets/globo.swatch.bundle.product_styles_new.css">',
    '<link rel="stylesheet" href="/css/pdp-globo-swatch.css">',
    ...["base", "main", "media", "form"].map(
      (n) => `<link rel="stylesheet" href="/extensions/01a1ced3-0919-7ad9-b5cd-5f6347f722c5/judgeme-858/assets/widget_v3_${n}.css">`,
    ),
    '<link rel="stylesheet" href="/css/pdp-judgeme.css">',
    kaching ? '<link rel="stylesheet" href="/css/pdp-kaching-bundles.css">' : "",
    kaching ? data.kachingCss ?? "" : "",
    jsonScript("gfc-pdp-data", client),
    '<script src="/js/pdp-product.js" defer></script>',
    '<script src="/js/pdp-reviews.js" defer></script>',
  ].join("\n");

  // the Rio gallery app watches the parser for `.product__media-container` (its block is in the original <head>):
  // it goes before the sections
  const rio = data.rio ? `<script src="/js/pdp-rio-video.js"></script>\n${data.rio}` : "";
  // the product template's own <head> assets (ATC colours, kaching/rio CSS, product.js) come with the page's head
  // (renderBody → per-page head file), so data.head is not injected here
  return `<main ${page.mainAttrs}>${rio}\n${sections}\n${assets}</main>`;
}

/** Store pickup is not offered: the availability section answers empty, as Shopify does without locations. */
registerSectionRenderer((req) => {
  if (req.sectionId !== "store-availability") return null;
  return '<div id="shopify-section-store-availability" class="shopify-section"></div>';
}, "store-availability");

// ---------- recently viewed products (theme.js: `/products/<h>?section_id=recently-viewed-product-item`) ----------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Market money format (NL: €29,95). */
const euro = (c: number) => marketMoney(c);
const B2G2_BANNER = `<div class="custom-product-badge-sale halloween-sale"><img
  src="/cdn/shop/files/blck-frday-b2g2-collection-banner.png"
  alt="Black Friday Buy 2 Get 2 Collection Banner"
  style="display: block; width: 100%; max-width: 100%; height: auto; object-fit: contain;"
/></div>`;

function cardImage(img: { src: string; width: number; height: number; alt: string }, which: "one" | "two") {
  return `<div
    class="
      image
      product-item__image product-item__image--${which}
      aspect-ratio--portrait
      ${which === "one" ? "animation--lazy-load" : ""}
    "
    style="--object-fit: cover;"
  >
<img
  alt="${esc(img.alt)}" 
  class="image__img" 
  loading="lazy" 
  width="${img.width}" 
  height="${img.height}" 
  src="${esc(img.src)}" 
  sizes="(max-width: 720px) calc((90vw - 12px) /2), (max-width: 1400px) calc((93.4vw - (12px * 3)) / 3), 450px"
  onload="javascript: this.closest('.image').classList.add('loaded')"
/>
  </div>`;
}

function ratingOf(handle: string): { avg: string; count: string } | null {
  const main = templateSections(`products__${handle}`).find((s) => s.type === "main");
  if (!main) return null;
  const m = readSection(main.file).match(/class='jdgm-prev-badge' data-average-rating='([\d.]+)' data-number-of-reviews='(\d+)'/);
  return m ? { avg: m[1], count: m[2] } : null;
}

/** Stiletto `product-item` card inside the recently-viewed item section (markup of the live section). */
export function renderRecentlyViewedItem(handle: string): string | null {
  const p = productByHandle(handle);
  if (!p) return null;
  const imgs = p.images.slice(0, 2);
  // MARKETS: prices of the current market (null when its catalogue does not sell the product)
  const priced = p.variants.map((v) => ({ v, pr: variantPricing(p, v) })).filter((x) => x.pr);
  if (!priced.length) return null;
  const prices = priced.map((x) => x.pr!.price);
  const min = Math.min(...prices);
  const varies = min !== Math.max(...prices);
  const first = priced.find((x) => x.pr!.price === min) ?? priced[0];
  const compare = first.pr!.compareAt;
  const priceHtml = varies
    ? `<span class="sale">from ${euro(min)}</span>`
    : compare > min
      ? `<s class="t-subdued">${euro(compare)}</s>\n                <span class="sale">${euro(min)}</span>`
      : `<span>${euro(min)}</span>`;
  const sizeIndex = p.options.findIndex((o) => /^size$/i.test(o.name));
  const sizes = sizeIndex >= 0 ? p.options[sizeIndex].values : [];
  const rating = ratingOf(handle);
  const bra = Boolean(pdpData(handle)?.kaching && (pdpData(handle)?.kaching as { collectionBreaksEnabled?: boolean }).collectionBreaksEnabled);
  const ratingHtml = rating
    ? `<a href="/products/${handle}" class="product-item__rating-link">
      <div class="jdgm-widget jdgm-preview-badge jdgm--done-setup" data-auto-install="false">
        <div class='jdgm-prev-badge' data-average-rating='${rating.avg}' data-number-of-reviews='${rating.count}' data-number-of-questions='0'> <span class='jdgm-prev-badge__stars' data-score='${rating.avg}' tabindex='0' aria-label='${rating.avg} stars' role='button'> <span class='jdgm-star jdgm--on'></span><span class='jdgm-star jdgm--on'></span><span class='jdgm-star jdgm--on'></span><span class='jdgm-star jdgm--on'></span><span class='jdgm-star jdgm--${Number(rating.avg) >= 4.75 ? "on" : "half"}'></span> </span> <span class='jdgm-prev-badge__text'>  <span>(<span class="cnt">${rating.count}</span>)</span> </span> </div>
      </div>
    </a>`
    : "";
  const chips = sizes.length
    ? `
          <h5 class="ff-body fs-body-50 product-item__swatch-count">
            ${sizes.length} sizes
          </h5>
      </div><div class="product-item__variant-info">
<div class="product-chips-options">
  <ul class="product-chips-options__list ff-body fs-body-50">${sizes
    .map((s) => `<li class="product-chips-options__item product-chips-options__item--chip">\n        ${esc(s)}\n      </li>`)
    .join("")}</ul>
</div>
</div></div>`
    : `
      </div></div>`;
  return `<div id="shopify-section-recently-viewed-product-item" class="shopify-section"><div
    data-section-type="recently-viewed-item"
    data-recently-viewed-item
  >
    <div
      class="recently-viewed__product-item recently-viewed-products__slide carousel__slide swiper-slide"
      data-slide
    >
<div
  class="
    product-item
    ${sizes.length ? "product-item--with-hover-chips" : ""}
    animation
    animation--item
  "
  style="--z-index-item: ;"
>
  <div class="product-item__inner">
    <div class="product-item__media${imgs.length > 1 ? " product-item__media--multiple-images" : ""}">
      <a class="product-item__image-link" href="/products/${handle}" aria-label="${esc(p.title)}">${imgs[0] ? cardImage(imgs[0], "one") : ""}
${imgs[1] ? cardImage(imgs[1], "two") : ""}
      </a>
<div
  class="
    product-badges
    product-badges--position-top
    product-badges--position-left
  "
>
  ${bra ? B2G2_BANNER : ""}
</div>
    </div>
    <div class="product-item__meta">
      <div class="product-item__text ta-c ">
        <h4 class="ff-body product-item__product-title fs-product-card-title"><a href="/products/${handle}">${esc(p.title)}</a></h4>
        <!-- Start of Judge.me code -->
        ${ratingHtml}
        <!-- End of Judge.me code -->
          <p class="product-item__price">
              <span class="visually-hidden">Regular price</span>
${priceHtml}
            <dl data-unit-price-container class="unit-price">
  <dt>
    <span class="visually-hidden visually-hidden--inline">Unit price</span>
  </dt>
  <dd class="unit-price__price"><span data-unit-price></span><span aria-hidden="true">/</span
      ><span class="visually-hidden">per&nbsp;</span><span data-unit-base><span data-unit-price-base-unit></span></span>
  </dd>
</dl>
          </p>${chips}
    <div class="product-item__hover-container"></div>
  </div>
</div>
    </div>
  </div></div>`;
}

registerSectionRenderer((req) => {
  if (req.sectionId !== "recently-viewed-product-item") return null;
  const m = req.path.match(/\/products\/([^/?#]+)/);
  return m ? renderRecentlyViewedItem(decodeURIComponent(m[1])) : null;
}, "recently-viewed-product-item");
