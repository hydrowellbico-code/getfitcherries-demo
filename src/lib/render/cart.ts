import "server-only";
import { cartCount, cartJson, compareAtOf, moneyWithCurrency, productByHandle, readCart, variantPricing, type CartItem, type CartJson } from "@/lib/cart";
import { readSection } from "@/lib/sections";
import { currentMarket } from "@/lib/market";
import { registerChromePatch } from "./chrome";
import { WALLET_BUTTONS } from "./cart-wallets";
import { registerSectionRenderer } from "./registry";
import {
  CROSS_SELLS,
  FOOTER_BUTTONS,
  FOOTER_END,
  FOOTER_START,
  ICON_DISCOUNT,
  ICON_MINUS,
  ICON_PLUS,
} from "./cart-markup";

/**
 * Cart area render-time pieces:
 *  - header bubble (`[data-js-cart-count]`) from the cookie;
 *  - the AMP "Upsells/rewards" cart drawer runtime (public/js/cart-drawer.js + the app's own cart.css),
 *    mounted into `#amp-theme-extension` (body tail) like the original app embed;
 *  - the /cart page main section (Stiletto cart template) for the current cart, also served through the
 *    Section Rendering API (`/cart?section_id=…__main`) that theme.js uses to refresh it.
 */

const CART_SECTION_ID = "template--31134903468379__main";
const AMP_CSS = "/extensions/01a1c471-7727-7fe5-978e-3a553a535d88/post-purchase-1011/assets/cart.css";

registerChromePatch(
  "header",
  (html, cookie) => {
    const count = cartCount(cookie);
    return html.replace(/<span data-js-cart-count>\d*<\/span>/g, `<span data-js-cart-count>${count}</span>`);
  },
  "cart",
);

registerChromePatch(
  "quick-cart",
  (html) => {
    // MARKETS: rate + money format of the market for the AMP drawer (reward tiers converted from the store currency)
    const g = currentMarket().group;
    const market = `<script>window.__gfcMarket=${JSON.stringify({ rate: Number(g.rate), format: g.moneyFormat })};</script>`;
    return `${html}\n<link rel="stylesheet" href="${AMP_CSS}">\n${market}\n<script src="/js/cart-drawer.js" defer></script>`;
  },
  "cart",
);

/** Currency code of the market (the template prints it on its own line after the amount, e.g. "€29,95 / EUR"). */
const cur = () => currentMarket().group.currency;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function itemImage(item: CartItem) {
  const img = item.featured_image;
  if (!img) return "";
  return `<a href="${esc(item.url)}" class="cart__form-item-link"><div
    class="
      image



      animation--lazy-load
    "
    style=""
  >


<img
  alt="${esc(img.alt ?? "")}"
  class="image__img"
  fetchpriority="high"
  width="${img.width}"
  height="${img.height}"
  src="${esc(img.url)}"

  sizes="120px"
  onload="javascript: this.closest('.image').classList.add('loaded')"
/>

  </div></a>`;
}

const visibleProperties = (item: CartItem) =>
  Object.entries(item.properties).filter(([k, v]) => v && !k.startsWith("_"));

function itemProperties(item: CartItem) {
  if (!Object.keys(item.properties).length) return "";
  const rows = visibleProperties(item)
    .map(([k, v]) => `\n                          <p>${esc(k)}: ${esc(v)}</p>`)
    .join("");
  return `

                      <div class="cart__form-item-properties fs-body-60 t-opacity-80">
                        ${rows}




                      </div>
                    `;
}

function itemDiscounts(item: CartItem) {
  if (!item.line_level_discount_allocations.length) return "";
  const lis = item.line_level_discount_allocations
    .map(
      (a) => `
                          <li class="cart__form-item-discount fs-body-75">${ICON_DISCOUNT}
${esc(a.discount_application.title)} (-${moneyWithCurrency(a.amount).replace(` ${cur()}`, "")})
                          </li>
                        `,
    )
    .join("");
  return `
                      <ul class="cart__form-item-discounts">
                        ${lis}
                      </ul>
                    `;
}

function itemPrice(item: CartItem) {
  const compare = compareAtOf(item.variant_id);
  let inner: string;
  if (item.final_price < item.original_price) {
    inner = `<s class="cart__form-item-price">${moneyWithCurrency(item.original_price).replace(` ${cur()}`, "")}
                        ${cur()}</s><span class="cart__form-item-price sale-price">${moneyWithCurrency(item.final_price).replace(` ${cur()}`, "")}
                          ${cur()}</span>`;
  } else if (compare > item.price) {
    inner = `<s class="cart__form-item-price">${moneyWithCurrency(compare).replace(` ${cur()}`, "")}
                        ${cur()}</s><span class="cart__form-item-price sale-price">${moneyWithCurrency(item.price).replace(` ${cur()}`, "")}
                          ${cur()}</span>`;
  } else {
    inner = `<span class="cart__form-item-price">${moneyWithCurrency(item.price).replace(` ${cur()}`, "")}
                          ${cur()}</span>`;
  }
  return `
                    <div class="cart__form-item-price-wrapper fs-body-75">
                      ${inner}<dl data-unit-price-container class="unit-price">
  <dt>
    <span class="visually-hidden visually-hidden--inline">Unit price</span>
  </dt>
  <dd class="unit-price__price"><span data-unit-price></span><span aria-hidden="true">/</span
      ><span class="visually-hidden">per&nbsp;</span><span data-unit-base><span data-unit-price-base-unit></span></span>
  </dd>
</dl>

                    </div>
`;
}

function cartItem(item: CartItem) {
  const variant = item.variant_title
    ? `
                      <p class="cart__form-item-variant fs-body-50 t-opacity-60">${esc(item.variant_title)}</p>
                    `
    : "";
  return `<div class="cart__form-item" data-input-item data-id="${item.variant_id}" data-key="${item.key}">
              <div class="cart__form-item-image">
                ${itemImage(item)}
              </div>
              <div class="cart__form-item-details">
                <div class="cart__form-item-info-wrapper">
                  <div class="cart__form-item-info">
                    <h4 class="cart__form-item-title fs-product-card-title">
                      <a href="${esc(item.url)}">${esc(item.product_title)}</a>
                    </h4>

                    ${variant}

                    ${itemProperties(item)}

                    ${itemDiscounts(item)}
                  </div>




                  ${itemPrice(item)}

                </div>

                <div class="cart__form-item-quantity-wrapper">
                  <p class="cart__form-item-error fs-body-50 hidden">You have the maximum number of this product in your cart</p>


<div class="quantity-input">
  <button
    type="button"
    class="quantity-input__button product__quantity-subtract-item"
    data-subtract-quantity
    aria-label="Subtract product quantity"
  >
    ${ICON_MINUS}

  </button>
  <label class="visually-hidden" for="Quantity-Input-${item.variant_id}">Quantity</label>
  <input
    type="number"
    name="updates[]"
    id="Quantity-Input-${item.variant_id}"
    value="${item.quantity}"
    min="1"
    pattern="[0-9]*"
    class="quantity-input__input"
    data-quantity-input
    aria-label="Product quantity"
  >
  <button
    type="button"
    class="quantity-input__button product__quantity-add-item"
    data-add-quantity
    aria-label="Add product quantity"
  >
    ${ICON_PLUS}

  </button>
</div>


                  <div class="cart__form-item-remove-wrapper">
                    <button
                      type="button"
                      data-remove-item
                      class="cart__form-item-remove fs-body-75 t-subdued btn btn--text-link"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>`;
}

function subtotal(cart: CartJson) {
  const apps = cart.cart_level_discount_applications;
  const discounts = apps.length
    ? `<ul class="cart__item-discounts">
                    ${apps
                      .map(
                        (a) => `
                      <li class="cart__item-discount fs-body-75">${ICON_DISCOUNT}
${esc(a.title)} (-${moneyWithCurrency(a.total_allocated_amount).replace(` ${cur()}`, "")})
                      </li>
                    `,
                      )
                      .join("")}
                  </ul>`
    : "";
  return `<div
                class="cart__footer-subtotal-wrapper ${apps.length ? "cart__footer-subtotal-wrapper--has-discount" : ""}"
                js-cart-footer-subtotal-wrapper
              >${discounts}<div class="cart__footer-subtotal">
                  <h3 class="ff-body fs-body-200">Subtotal</h3>
                  <span class="ff-body fs-body-200">${moneyWithCurrency(cart.total_price)}</span>
                </div>
              </div>

              `;
}

/**
 * "Complete the look" cross-sells of the cart page (live markup, default market). MARKETS: in another market each
 * item shows that market's price / compare-at price (`money_with_currency`), from the market's prices.
 */
function crossSells(): string {
  if (currentMarket().isDefault) return CROSS_SELLS;
  return CROSS_SELLS.split('<div class="cross-sells__item ').map((part, i) => {
    if (i === 0) return part;
    const handle = part.match(/href="\/products\/([^"?]+)"/)?.[1];
    const product = handle ? productByHandle(handle) : undefined;
    const pricing = product ? variantPricing(product, product.variants[0]) : null;
    if (!pricing) return '<div class="cross-sells__item ' + part;
    let n = 0;
    const out = part.replace(/€\d+,\d\d EUR/g, () => moneyWithCurrency(n++ === 0 && pricing.compareAt > pricing.price ? pricing.compareAt : pricing.price));
    return '<div class="cross-sells__item ' + out;
  }).join("");
}

/** The /cart page main section for the given cookie (empty state = the captured empty cart). */
export function renderCartSection(cookieHeader: string): string {
  const cart = cartJson(readCart(cookieHeader));
  if (!cart.items.length) return readSection("cart__04_main.html");
  const count = `${cart.item_count} ${cart.item_count === 1 ? "item" : "items"}`;
  return `<section id="shopify-section-${CART_SECTION_ID}" class="shopify-section cart-section"><div
  class="cart page"
  data-section-id="${CART_SECTION_ID}"
  data-section-type="cart"
>
  <div class="cart__container page__inner"><form action="/cart" method="post" data-form novalidate class="cart__form">
        <div class="cart__form-items" js-cart-items>
          <div class="cart__form-header">
            <h1 class="cart__form-title ff-heading fs-heading-1-base">Your cart</h1>
            <span class="cart__form-item-count fs-body-100">${count}</span>
          </div>${cart.items.map(cartItem).join("")}${crossSells()}</div>

        ${FOOTER_START.replace("{{CART_TOTAL}}", String(cart.total_price))}${subtotal(cart)}${FOOTER_BUTTONS}${WALLET_BUTTONS}${FOOTER_END.replace(/\s*<\/main>\s*$/, "\n")}`;
}

registerSectionRenderer((req) => {
  if (req.path.replace(/\/$/, "") !== "/cart") return null;
  if (req.type !== "main" && req.sectionId !== CART_SECTION_ID) return null;
  return renderCartSection(req.cookieHeader);
}, "cart-main");
