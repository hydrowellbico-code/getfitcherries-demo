/*
 * Cart drawer of the original store = the AMP "Upsells & rewards" cart app (.amp-cart), rebuilt locally:
 * same markup/classes/inline styles as the app renders them (reference/states/amp-cart.json, pc-amp-*.json),
 * the app's own stylesheet (cart.css, linked by the quick-cart chrome patch) and the store's AMP settings
 * (reward tiers, texts, colours, upsells). Data comes from the local Shopify AJAX cart (/cart.js).
 * Like the app it: opens from every link to /cart and after "Add to cart" (product form submit buttons),
 * exposes window.AMP_API (OPEN_CART / CLOSE_CART…) and calls the store's AMP_CART_UPDATED hook (header count).
 * Generated from scripts/product-cart/cart-drawer.src.js by build_cart_drawer.py by the product-cart area (SVGs inlined from the capture).
 */
(function () {
  "use strict";
  if (window.__gfcAmpCart) return;
  window.__gfcAmpCart = true;

  var SVG = {"close": "<svg viewBox=\"0 0 10 10\" width=\"10\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M9.677 8.118a1.102 1.102 0 11-1.559 1.56L5 6.558 1.882 9.677a1.102 1.102 0 11-1.56-1.559L3.442 5 .323 1.882A1.102 1.102 0 111.882.322L5 3.442 8.118.323a1.102 1.102 0 111.56 1.559L6.558 5l3.118 3.118z\" fill=\"#A1A1A1\" fill-rule=\"nonzero\"></path></svg>", "truck": "<svg width=\"32\" height=\"32\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M4.75 4.5C4.33579 4.5 4 4.83579 4 5.25C4 5.66421 4.33579 6 4.75 6H6.83333H8C8.55228 6 9 6.44772 9 7C9 7.55228 8.55228 8 8 8H6.16667H3.25C2.83579 8 2.5 8.33579 2.5 8.75C2.5 9.16421 2.83579 9.5 3.25 9.5H5.66667H6.25C6.66421 9.5 7 9.83579 7 10.25C7 10.6642 6.66421 11 6.25 11H5.16667H3.75C3.33579 11 3 11.3358 3 11.75C3 12.1642 3.33579 12.5 3.75 12.5H4.20802C4.07422 12.8062 4 13.1444 4 13.5C4 14.8807 5.11929 16 6.5 16C7.88071 16 9 14.8807 9 13.5C9 13.4156 8.99582 13.3322 8.98766 13.25H12.0123C12.0042 13.3322 12 13.4156 12 13.5C12 14.8807 13.1193 16 14.5 16C15.8807 16 17 14.8807 17 13.5C17 13.3627 16.9889 13.2279 16.9676 13.0966C17.5763 12.8226 18 12.2108 18 11.5V10.2808C18 9.47776 17.4535 8.77779 16.6744 8.58303L14.9922 8.16247C14.9055 8.1408 14.837 8.07452 14.8125 7.98862L14.3856 6.49452C14.0483 5.31394 12.9692 4.5 11.7414 4.5H4.75ZM7.5 13.5C7.5 14.0523 7.05228 14.5 6.5 14.5C5.94772 14.5 5.5 14.0523 5.5 13.5C5.5 12.9477 5.94772 12.5 6.5 12.5C7.05228 12.5 7.5 12.9477 7.5 13.5ZM15.5 13.5C15.5 14.0523 15.0523 14.5 14.5 14.5C13.9477 14.5 13.5 14.0523 13.5 13.5C13.5 12.9477 13.9477 12.5 14.5 12.5C15.0523 12.5 15.5 12.9477 15.5 13.5Z\" fill=\"#4A4A4A\"></path></svg>", "check": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-check\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"></path></svg>", "badge": "<svg width=\"32\" height=\"32\" viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12.7803 8.28033C13.0732 7.98744 13.0732 7.51256 12.7803 7.21967C12.4874 6.92678 12.0126 6.92678 11.7197 7.21967L7.21967 11.7197C6.92678 12.0126 6.92678 12.4874 7.21967 12.7803C7.51256 13.0732 7.98744 13.0732 8.28033 12.7803L12.7803 8.28033Z\" fill=\"#4A4A4A\"></path><path d=\"M9 8C9 8.55228 8.55228 9 8 9C7.44772 9 7 8.55228 7 8C7 7.44772 7.44772 7 8 7C8.55228 7 9 7.44772 9 8Z\" fill=\"#4A4A4A\"></path><path d=\"M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13Z\" fill=\"#4A4A4A\"></path><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M12.0943 3.51441C11.2723 1.72371 8.72775 1.72371 7.90568 3.51441C7.73011 3.89684 7.28948 4.07936 6.89491 3.93308C5.04741 3.24816 3.24816 5.04741 3.93308 6.89491C4.07936 7.28948 3.89684 7.73011 3.51441 7.90568C1.72371 8.72775 1.72371 11.2723 3.51441 12.0943C3.89684 12.2699 4.07936 12.7105 3.93308 13.1051C3.24816 14.9526 5.04741 16.7519 6.89491 16.0669C7.28948 15.9207 7.73011 16.1032 7.90568 16.4856C8.72775 18.2763 11.2723 18.2763 12.0943 16.4856C12.2699 16.1032 12.7105 15.9207 13.1051 16.0669C14.9526 16.7519 16.7519 14.9526 16.0669 13.1051C15.9207 12.7105 16.1032 12.2699 16.4856 12.0943C18.2763 11.2723 18.2763 8.72775 16.4856 7.90568C16.1032 7.73011 15.9207 7.28948 16.0669 6.89491C16.7519 5.04741 14.9526 3.24816 13.1051 3.93308C12.7105 4.07936 12.2699 3.89684 12.0943 3.51441ZM9.26889 4.14023C9.55587 3.51511 10.4441 3.51511 10.7311 4.14023C11.2341 5.23573 12.4963 5.75856 13.6265 5.33954C14.2715 5.10044 14.8996 5.72855 14.6605 6.3735C14.2415 7.50376 14.7643 8.76597 15.8598 9.26889C16.4849 9.55587 16.4849 10.4441 15.8598 10.7311C14.7643 11.2341 14.2415 12.4963 14.6605 13.6265C14.8996 14.2715 14.2715 14.8996 13.6265 14.6605C12.4963 14.2415 11.2341 14.7643 10.7311 15.8598C10.4441 16.4849 9.55587 16.4849 9.26889 15.8598C8.76597 14.7643 7.50376 14.2415 6.3735 14.6605C5.72855 14.8996 5.10044 14.2715 5.33954 13.6265C5.75856 12.4963 5.23573 11.2341 4.14023 10.7311C3.51511 10.4441 3.51511 9.55587 4.14023 9.26889C5.23573 8.76597 5.75856 7.50376 5.33954 6.3735C5.10044 5.72855 5.72855 5.10044 6.3735 5.33954C7.50376 5.75856 8.76597 5.23573 9.26889 4.14023Z\" fill=\"#4A4A4A\"></path></svg>", "remove": "<svg width=\"9\" viewBox=\"0 0 10 10\"><path d=\"M9.677 8.118a1.102 1.102 0 11-1.559 1.56L5 6.558 1.882 9.677a1.102 1.102 0 11-1.56-1.559L3.442 5 .323 1.882A1.102 1.102 0 111.882.322L5 3.442 8.118.323a1.102 1.102 0 111.56 1.559L6.558 5l3.118 3.118z\" fill=\"#000000bf\" fill-rule=\"nonzero\"></path></svg>", "minus": "<svg aria-hidden=\"true\" width=\"12\" height=\"2\" viewBox=\"0 0 12 2\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M1 1H11\" stroke=\"#BFBFBF\" stroke-width=\"2\" stroke-linecap=\"round\"></path></svg>", "plus": "<svg width=\"12\" aria-hidden=\"true\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M1 6H11\" stroke=\"#BFBFBF\" stroke-width=\"2\" stroke-linecap=\"round\"></path><path d=\"M6 11L6 1\" stroke=\"#BFBFBF\" stroke-width=\"2\" stroke-linecap=\"round\"></path></svg>", "removeDiscounts": "<svg aria-label=\"Remove Discounts\" xmlns=\"http://www.w3.org/2000/svg\" width=\"11\" height=\"11\" viewBox=\"0 0 11 11\" fill=\"none\" class=\"amp-cart__footer-row-discount--remove\"><path d=\"M1 1L9.07104 9.07104\" stroke=\"#ABAAAA\" stroke-width=\"2\" stroke-linecap=\"round\"></path><path d=\"M1 9.07104L9.07104 1\" stroke=\"#ABAAAA\" stroke-width=\"2\" stroke-linecap=\"round\"></path></svg>", "guarantee": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"19\" height=\"18\" viewBox=\"0 0 19 18\" fill=\"none\"><path d=\"M18.025 7.12706C17.8589 6.87124 17.7199 6.59885 17.6102 6.31427C17.5269 6.00586 17.4755 5.68968 17.4569 5.37074C17.4485 4.71091 17.2621 4.06561 16.9172 3.503C16.4856 2.99872 15.9257 2.62043 15.2968 2.40812C15.0021 2.29366 14.72 2.14905 14.455 1.9766C14.2128 1.7784 13.9918 1.55566 13.7955 1.31195C13.3979 0.773434 12.8604 0.354033 12.2414 0.0992028C11.606 -0.0522045 10.9415 -0.0299594 10.3177 0.163608C10.0015 0.245876 9.67783 0.295513 9.35159 0.311739C9.02534 0.295562 8.70162 0.245925 8.38551 0.163608C7.76153 -0.0293635 7.09723 -0.0516031 6.46174 0.0992028C5.843 0.35449 5.30566 0.773803 4.90765 1.31195C4.71086 1.55349 4.48988 1.77426 4.24815 1.97081C3.98344 2.14316 3.70155 2.28756 3.40702 2.40168C2.77772 2.61359 2.21755 2.99194 1.78595 3.49656C1.44146 4.05932 1.25502 4.70453 1.24623 5.3643C1.22731 5.68341 1.17595 5.99977 1.09295 6.30848C0.983617 6.59505 0.844604 6.86941 0.678183 7.12706C0.285728 7.67599 0.051176 8.32195 0 8.9948C0.0505979 9.66876 0.285177 10.3159 0.678183 10.8658C0.844246 11.1216 0.98325 11.394 1.09295 11.6786C1.176 11.987 1.22736 12.3032 1.24623 12.6221C1.25464 13.2819 1.44111 13.9272 1.78595 14.4898C2.21759 14.9941 2.77746 15.3724 3.40637 15.5847C3.70108 15.6992 3.98317 15.8438 4.24815 16.0162C4.49016 16.2134 4.71117 16.4351 4.90765 16.6777C5.30534 17.2163 5.84275 17.6359 6.46174 17.891C7.09714 18.0428 7.76168 18.0205 8.38551 17.8266C8.70163 17.7444 9.02535 17.6947 9.35159 17.6785C9.67783 17.6947 10.0016 17.7443 10.3177 17.8266C10.7121 17.9276 11.1164 17.9857 11.5233 17.9999C11.7668 18.0023 12.0092 17.9662 12.2414 17.893C12.8605 17.637 13.3979 17.2167 13.7955 16.6777C13.9921 16.4361 14.2129 16.2154 14.4544 16.0188C14.7191 15.8464 15.001 15.702 15.2955 15.5879C15.9248 15.376 16.485 14.9977 16.9166 14.493C17.2611 13.9303 17.4475 13.2851 17.4563 12.6253C17.4749 12.3062 17.5263 11.9898 17.6096 11.6811C17.7193 11.3965 17.8583 11.1242 18.0243 10.8683C18.418 10.3178 18.6528 9.66972 18.7032 8.9948C18.652 8.32195 18.4174 7.67599 18.025 7.12706ZM16.9172 10.2127C16.7007 10.5489 16.5223 10.9081 16.3852 11.2837C16.2712 11.6804 16.2008 12.0884 16.1753 12.5004C16.176 12.9308 16.0733 13.3551 15.8758 13.7376C15.5707 14.0469 15.1949 14.2774 14.7809 14.4093C14.3992 14.5591 14.0353 14.7507 13.6957 14.9806C13.3769 15.2297 13.0864 15.513 12.8294 15.8256C12.5739 16.1808 12.2354 16.4682 11.8434 16.6628C11.4251 16.7288 10.9972 16.6948 10.5946 16.5637C10.1879 16.4602 9.77106 16.4015 9.35159 16.3885C8.93204 16.4026 8.51527 16.4622 8.10857 16.5662C7.7056 16.6978 7.27715 16.7318 6.85847 16.6654C6.46684 16.4708 6.12876 16.1834 5.87372 15.8282C5.61642 15.5144 5.32551 15.2297 5.00619 14.9793C4.66633 14.7483 4.30194 14.5556 3.91968 14.4048C3.50585 14.2725 3.13019 14.0421 2.8248 13.7331C2.62748 13.3505 2.52478 12.9263 2.52531 12.4958C2.49995 12.0839 2.42954 11.6759 2.31535 11.2792C2.17829 10.9036 1.99986 10.5444 1.78337 10.2082C1.52068 9.85079 1.35053 9.43394 1.2881 8.9948C1.35109 8.55498 1.52214 8.13764 1.78595 7.78013C2.00244 7.44394 2.18087 7.08471 2.31793 6.70907C2.43201 6.31239 2.50241 5.90444 2.52789 5.49247C2.52718 5.06203 2.62989 4.63771 2.82737 4.25525C3.13209 3.94664 3.50713 3.71657 3.92032 3.58479C4.30203 3.43498 4.66599 3.24339 5.00555 3.01352C5.3253 2.76314 5.61645 2.47825 5.87372 2.16402C6.12932 1.8088 6.4678 1.52139 6.85976 1.32676C7.27803 1.26079 7.70597 1.29478 8.10857 1.42594C8.51531 1.52937 8.93211 1.58811 9.35159 1.60112C9.77113 1.58696 10.1879 1.52736 10.5946 1.42337C10.9976 1.29178 11.426 1.25779 11.8447 1.32418C12.2363 1.51877 12.5744 1.80621 12.8294 2.16145C13.0868 2.47524 13.3777 2.75989 13.697 3.0103C14.037 3.24019 14.4014 3.43177 14.7835 3.58157C15.1973 3.71384 15.573 3.94432 15.8784 4.25332C16.0758 4.63604 16.1785 5.06054 16.1779 5.49118C16.2033 5.90294 16.2737 6.31069 16.3878 6.70714C16.5249 7.08278 16.7033 7.44201 16.9198 7.77819C17.183 8.13652 17.3532 8.55454 17.4151 8.9948C17.3521 9.43462 17.181 9.85196 16.9172 10.2095V10.2127Z\" fill=\"black\"></path><path d=\"M12.1533 6.57383L8.14021 10.013L6.62669 8.19619C6.51737 8.06483 6.36035 7.98228 6.19017 7.9667C6.01999 7.95112 5.85058 8.00378 5.71923 8.1131C5.58787 8.22242 5.50533 8.37945 5.48975 8.54963C5.47417 8.71981 5.52683 8.88921 5.63615 9.02057L7.56829 11.3391C7.62291 11.4048 7.69004 11.459 7.76578 11.4984C7.84152 11.5379 7.92436 11.5619 8.00947 11.5691L8.06357 11.571C8.21715 11.5708 8.36562 11.5158 8.4822 11.4158L12.9905 7.55149C13.0584 7.49767 13.1147 7.43071 13.1561 7.35462C13.1975 7.27852 13.2231 7.19486 13.2314 7.10864C13.2397 7.02242 13.2305 6.93541 13.2044 6.85282C13.1783 6.77022 13.1359 6.69374 13.0795 6.62795C13.0232 6.56216 12.9541 6.50841 12.8765 6.46992C12.7989 6.43143 12.7144 6.40898 12.6279 6.40393C12.5414 6.39888 12.4548 6.41132 12.3733 6.44051C12.2917 6.4697 12.2169 6.51505 12.1533 6.57383Z\" fill=\"black\"></path></svg>", "tag": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 18 18\" width=\"14px\" height=\"14px\"><path d=\"M17.78 3.09C17.45 2.443 16.778 2 16 2h-5.165c-.535 0-1.046.214-1.422.593l-6.82 6.89c0 .002 0 .003-.002.003-.245.253-.413.554-.5.874L.738 8.055c-.56-.953-.24-2.178.712-2.737L9.823.425C10.284.155 10.834.08 11.35.22l4.99 1.337c.755.203 1.293.814 1.44 1.533z\" fill-opacity=\".55\" fill=\"currentColor\"></path><path fill=\"currentColor\" d=\"M10.835 2H16c1.105 0 2 .895 2 2v5.172c0 .53-.21 1.04-.586 1.414l-6.818 6.818c-.777.778-2.036.782-2.82.01l-5.166-5.1c-.786-.775-.794-2.04-.02-2.828.002 0 .003 0 .003-.002l6.82-6.89C9.79 2.214 10.3 2 10.835 2zM13.5 8c.828 0 1.5-.672 1.5-1.5S14.328 5 13.5 5 12 5.672 12 6.5 12.672 8 13.5 8z\"></path></svg>"};
  var PAYMENTS = "/getfitcherries-demo/cdn/shop/files/cherries-payments_86f629e1-aee2-4bc9-bdf7-b7e4e86237e7.svg";
  var ACCENT = "rgb(244, 198, 207)";
  var BLACK = "color: rgb(0, 0, 0);";
  // MARKETS: the AMP tiers are set in the store currency (USD 30 / 110 / 200) and shown converted with the market rate
  // (EUR 0.920697365: 27.62 / 101.28 / 184.14); amounts print with the market's money symbol and 2 decimals
  // (window.__gfcMarket, written by src/lib/render/cart.ts; EUR: "€27.62" as the app shows it).
  var MARKET = window.__gfcMarket || { rate: 0.920697365, format: "€{{amount_with_comma_separator}}" };
  function inMarket(usd) {
    return Math.round(usd * MARKET.rate * 100) / 100;
  }
  var TIERS = [
    { trigger: inMarket(30), title: "Free Shipping", icon: "truck", locked: "Spend {{amount}} more and receive {{reward}}", unlocked: "{{reward}} applied!" },
    { trigger: inMarket(110), title: "5% OFF", icon: "badge", locked: "Spend {{amount}} more and receive {{reward}} off", unlocked: "{{reward}} off applied!" },
    { trigger: inMarket(200), title: "15% OFF", icon: "badge", locked: "Spend {{amount}} more and receive {{reward}} off", unlocked: "{{reward}} off applied!" },
  ];
  // "Buy more & save!" upsells (store AMP settings): the washing bag is recommended with Office Elegance,
  // the Boy Short otherwise; products already in the cart are skipped.
  var UPSELLS = {
    bag: { handle: "cherries-bra-washing-bag", title: "Cherries Bra Washing Bag - Laundry Bag", image: "/getfitcherries-demo/cdn/shop/files/Bag_main.png" },
    short: { handle: "boy-short", title: "Boy Short", image: "/getfitcherries-demo/cdn/shop/files/boy-short-white-0a.jpg" },
  };

  var state = { cart: null, open: false, busy: false };
  var productCache = {};
  var root = null;

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt(amount) {
    return MARKET.format.replace(/\{\{\s*\w+\s*\}\}/, (Math.round(amount * 100) / 100).toFixed(2));
  }
  function fmtCents(c) {
    return fmt(c / 100);
  }
  function tpl(s, vars) {
    return s.replace(/{{ *(\w+) *}}/g, function (_, k) { return vars[k] == null ? "" : vars[k]; });
  }
  function nativeFetch() {
    return window._originalFetch || window.__gfcFetch || window.fetch.bind(window);
  }
  function getJSON(url) {
    return nativeFetch()(url, { credentials: "same-origin", headers: { Accept: "application/json" } }).then(function (r) { return r.json(); });
  }
  function post(url, body) {
    return nativeFetch()(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Requested-With": "XMLHttpRequest" },
      body: JSON.stringify(body),
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, json: j }; }); });
  }
  function product(handle) {
    if (!productCache[handle]) {
      productCache[handle] = getJSON("/products/" + encodeURIComponent(handle) + ".js").catch(function () { return null; });
    }
    return productCache[handle];
  }
  function compareAt(item, products) {
    var p = products[item.handle];
    if (!p) return 0;
    for (var i = 0; i < p.variants.length; i++) if (p.variants[i].id === item.variant_id) return p.variants[i].compare_at_price || 0;
    return 0;
  }

  // ---------- rewards ----------
  function rewards(cart) {
    var spend = cart.total_price / 100;
    var left = spend;
    var prev = 0;
    var tiers = TIERS.map(function (t) {
      var span = t.trigger - prev;
      var done = Math.min(left, span);
      left -= done;
      prev = t.trigger;
      return { t: t, unfulfilled: Number((span - done).toFixed(2)), progress: done / span };
    });
    var progress = Math.min(tiers.reduce(function (s, x) { return s + x.progress; }, 0) / tiers.length, 1) * 100;
    var unlocked = tiers.filter(function (x) { return x.progress === 1; });
    var current = tiers.filter(function (x) { return x.progress < 1; })[0];
    var previous = unlocked[unlocked.length - 1];
    var html = '<div class="amp-cart__rewards" style="background: rgb(239, 239, 239);">';
    if (current) {
      html += '<div class="amp-cart__rewards-current-reward" style="' + BLACK + '">' +
        tpl(current.t.locked, { amount: fmt(current.unfulfilled), reward: current.t.title }) + "</div>";
    }
    html += '<div class="amp-cart__rewards-progress-bar"><div class="amp-cart__rewards-progress-bar-indicator" style="background: ' + ACCENT + "; width: " + progress + '%;"></div><div class="amp-cart__rewards-progress-bar-tiers">';
    tiers.forEach(function (x) {
      var ok = x.progress === 1;
      html += '<div class="amp-cart__rewards-progress-bar-tier"><div class="amp-cart__rewards-progress-bar-line"></div><div class="amp-cart__rewards-progress-bar-tier-marker">' +
        '<div class="amp-cart__rewards-progress-bar-tier-icon amp-cart__rewards-progress-bar-tier-icon--' + (ok ? "fulfilled" : "unfulfilled") +
        '" style="border-color: ' + (ok ? ACCENT : "rgba(0, 0, 0, 0.1)") + ';">' + SVG[x.t.icon] + "</div>" +
        (ok ? '<div class="amp-cart__rewards-progress-bar-tier-check" style="background: ' + ACCENT + ';">' + SVG.check + "</div>" : "") +
        '<div class="amp-cart__rewards-progress-bar-tier-labels"><div class="amp-cart__rewards-progress-bar-tier-trigger-label" style="' + BLACK + '">' + fmt(x.t.trigger) +
        '</div><div class="amp-cart__rewards-progress-bar-tier-milestone-label" style="color: rgb(0, 0, 15);">' + x.t.title + "</div></div></div></div>";
    });
    html += "</div></div>";
    if (previous) html += '<div class="amp-cart__rewards-applied-reward" style="' + BLACK + '">' + tpl(previous.t.unlocked, { reward: previous.t.title }) + "</div>";
    return html + "</div>";
  }

  // ---------- lines ----------
  function line(item, products, index) {
    var discountTotal = (item.discounts || []).reduce(function (s, d) { return s + d.amount; }, 0);
    var original, discounted;
    if (discountTotal > 0) {
      original = item.original_line_price;
      discounted = item.original_line_price - discountTotal;
    } else {
      var compare = compareAt(item, products);
      original = compare > item.price ? compare * item.quantity : 0;
      discounted = item.final_line_price;
    }
    var variants = "";
    if (!item.product_has_only_default_variant) {
      variants = '<div class="amp-cart__cart-line-variant-details">' + (item.options_with_values || []).map(function (o) {
        return '<div class="amp-cart__cart-line-variant-details-item"><div class="amp-cart__cart-line-variant-details-item-key" style="' + BLACK + '">' + esc(o.name) +
          '<span>:</span></div><div class="amp-cart__cart-line-variant-details-item-value" style="' + BLACK + '">' + esc(o.value) + "</div></div>";
      }).join("") + "</div>";
    }
    var seen = {};
    var tags = (item.discounts || []).filter(function (d) { if (seen[d.title]) return false; seen[d.title] = 1; return true; }).map(function (d) {
      return '<div class="amp-cart__cart-line-title--discount" style="' + BLACK + '">' + SVG.tag + esc(d.title) + "</div>";
    }).join("");
    return '<div class="amp-cart__cart-line" data-line="' + (index + 1) + '" data-key="' + esc(item.key) + '"><div class="amp-cart__cart-line-container"><img src="' + esc(item.image) +
      '" class="amp-cart__cart-line-image" alt="product"><div class="amp-cart__cart-line-details"><div class="amp-cart__cart-line-details-top"><div><span class="amp-cart__cart-line-title" style="' + BLACK + '">' +
      esc(item.product_title) + "</span>" + variants + tags + '</div><div class="amp-cart__cart-line-remove">' + SVG.remove +
      '</div></div><div class="amp-cart__cart-line-details-bottom"><div class="amp-cart__line-quantity-selector"><button class="amp-button amp-cart__line-quantity-selector-less false" aria-label="Decrease Quantity">' +
      SVG.minus + '</button><input type="text" inputmode="numeric" class="amp-cart__line-quantity-selector-input" value="' + item.quantity + '" style="' + BLACK +
      '"><button class="amp-button amp-cart__line-quantity-selector-more false" aria-label="Increase Quantity">' + SVG.plus +
      '</button></div><div class="amp-cart__cart-line-price" style="">' +
      (original ? '<div class="amp-cart__cart-line-price--original" style="' + BLACK + '">' + fmtCents(original) + "</div>" : "") +
      '<div class="amp-cart__cart-line-price--discounted" style="' + BLACK + '">' + fmtCents(discounted) + "</div></div></div></div></div></div>";
  }

  // ---------- upsell ----------
  function upsellChoice(cart) {
    var inCart = {};
    cart.items.forEach(function (i) { inCart[i.handle] = 1; });
    // The live pick varies between loads for the same cart (dims audit 2026-11-15, cart = Office Elegance alone:
    // bag at 390, Boy Short at 1440; amp-cart.json capture: bag): keep the most frequent one.
    var first = cart.items[0] && cart.items[0].handle;
    var order = first === "office-elegance-eu" ? [UPSELLS.bag, UPSELLS.short] : [UPSELLS.short, UPSELLS.bag];
    return order.filter(function (u) { return !inCart[u.handle]; })[0] || null;
  }
  function upsell(choice, products) {
    if (!choice) return "";
    var p = products[choice.handle];
    if (!p) return "";
    var v = p.variants.filter(function (x) { return x.available; })[0];
    if (!v) return "";
    var pct = v.compare_at_price > v.price ? Math.round(((v.compare_at_price - v.price) / v.compare_at_price) * 100) : 0;
    return '<div class="amp-cart__upsell amp-cart__upsell--slider" style="background: rgb(255, 255, 255);"><div class="amp-cart__upsell-header" style="' + BLACK +
      '">Buy more &amp; save!</div><div class="amp-cart__upsell-items-container"><div class="amp-cart__upsell-item-container" style="background: rgb(239, 239, 239);"><div class="amp-cart__upsell-item"><img src="' +
      choice.image + '" class="amp-cart__upsell-item-image" alt="product"><div class="amp-cart__upsell-item-details"><div class="amp-cart__upsell-item-title" style="' + BLACK + '">' + esc(choice.title) +
      '</div><div class="amp-cart__upsell-item-star-ratings"></div><div class="amp-cart__upsell-item-prices">' +
      (pct ? '<div class="amp-cart__upsell-item-compare-at-price" style="' + BLACK + '">' + fmtCents(v.compare_at_price) + "</div>" : "") +
      '<div class="amp-cart__upsell-item-price" style="' + BLACK + '">' + fmtCents(v.price) + "</div>" +
      (pct ? '<span class="amp-cart__upsell-item-discount" style="color: rgb(0, 0, 0); background: rgb(239, 239, 239);">' + pct + "% OFF</span>" : "") +
      '</div></div><button class="amp-button amp-cart__upsell-item-button  false" data-variant-id="' + v.id +
      '" style="background: rgb(0, 0, 0); color: rgb(255, 255, 255);">ADD</button></div></div></div></div>';
  }

  // ---------- footer ----------
  function footer(cart, products) {
    var rows = [];
    var byTitle = {};
    cart.items.forEach(function (item) {
      (item.line_level_discount_allocations || []).forEach(function (a) {
        var app = a.discount_application;
        if (byTitle[app.title] == null) {
          byTitle[app.title] = rows.length;
          rows.push({ title: app.title, amount: app.total_allocated_amount });
        }
      });
    });
    (cart.cart_level_discount_applications || []).forEach(function (app) {
      rows.push({ title: app.title, amount: app.total_allocated_amount });
    });
    var total = rows.reduce(function (s, r) { return s + r.amount; }, 0);
    cart.items.forEach(function (item) {
      if ((item.discounts || []).length) return;
      var compare = compareAt(item, products);
      if (compare > item.price) total += (compare - item.price) * item.quantity;
    });
    var html = '<div class="amp-cart__footer" style="background: rgb(239, 239, 239);"><div class="amp-cart__footer-row"><span class="amp-cart__footer-row--shipping-label" style="' + BLACK +
      '">Shipping</span><div class="amp-cart__footer-row--shipping-value">' + (cart.item_count ? "Calculated at checkout" : "Free shipping!") + "</div></div>";
    if (total > 0) {
      html += '<div class="amp-cart__footer-row-discounts-container amp-cart__footer-row-discounts-container--no-breakdown"><div class="amp-cart__footer-row-discounts"><div class="amp-cart__footer-row-discounts-header"><div class="amp-cart__footer-row-discounts-header-title" style="' + BLACK +
        '">Applied discount codes</div>' + SVG.removeDiscounts + "</div>" + rows.map(function (r) {
          return '<div class="amp-cart__footer-row-discount"><div class="amp-cart__footer-row--discount-label"><div class="amp-cart__footer-row--discount-tag" style="color: rgb(0, 0, 0); background: rgba(0, 0, 0, 0.05);">' +
            esc(r.title) + '</div></div><div class="amp-cart__footer-row--discount" style="' + BLACK + '">-' + fmtCents(r.amount) + "</div></div>";
        }).join("") + '</div><div class="amp-cart__footer-row--discount-total" style="' + BLACK + '">-' + fmtCents(total) + "</div></div>";
    }
    html += '<div class="amp-cart__footer-row"><div class="amp-cart__footer-row--subtotal-label-container"><span class="amp-cart__footer-row--subtotal-label" style="' + BLACK +
      '">Subtotal</span></div><div class="amp-cart__footer-row--subtotal" style="' + BLACK + '">' + fmtCents(cart.total_price) +
      '</div></div><button class="amp-button amp-cart__footer-checkout-button false" style="background: rgb(0, 0, 0); color: rgb(255, 255, 255);">Checkout</button>' +
      // store customisation (theme snippet AMP_CART_LOADED): payment icons + guarantee line
      '<div class="amp-custom-container"><img src="' + PAYMENTS + '" alt="icons" style="width:100%; margin-top: 20px"><div class="cart_footer-guarantee">' + SVG.guarantee + " Easy Size Exchanges</div></div></div>";
    return html;
  }

  var SHIPPING_PROTECTION = '<div class="amp-cart__shipping-protection" style="background: rgb(239, 239, 239);"><div class="amp-cart__shipping-protection-details"><div class="amp-cart__shipping-protection-upper-details"><div class="amp-cart__shipping-protection-title" style="color: rgb(0, 0, 0);">Shipping Protection</div><div class="amp-cart__shipping-protection-price" style="color: rgb(86, 86, 86);">' + fmt(inMarket(3.95 / 0.920697365)) + '</div></div><div class="amp-cart__shipping-protection-description" style="color: rgb(0, 0, 0);">Coverage for lost packages</div></div><div class="amp-cart__shipping-protection-enabler"><label class="amp-cart__shipping-protection-switch"><input class="amp-cart__shipping-protection-slider-input" type="checkbox"><span class="amp-cart__shipping-protection-slider"></span></label></div></div>';

  // ---------- render ----------
  function render() {
    if (!root || !state.cart) return Promise.resolve();
    var cart = state.cart;
    var choice = upsellChoice(cart);
    var handles = cart.items.map(function (i) { return i.handle; });
    if (choice) handles.push(choice.handle);
    var products = {};
    return Promise.all(handles.filter(function (h, i) { return handles.indexOf(h) === i; }).map(function (h) {
      return product(h).then(function (p) { products[h] = p; });
    })).then(function () {
      if (cart !== state.cart) return;
      var scroller = root.querySelector(".amp-cart-drawer--scrollable");
      var scrollTop = scroller ? scroller.scrollTop : 0;
      root.innerHTML =
        '<style>\n          .cart-notification {\n            display: none !important;\n          }\n        </style><style>.amp-cart {  }</style>' +
        '<div class="amp-cart ' + (state.open ? "amp-cart--open" : "false") + '"><div class="amp-cart-drawer"><div class="amp-cart-drawer__overlay"></div><div class="amp-cart-drawer__inner" role="dialog" aria-modal="true" aria-labelledby=":r0:" tabindex="-1"><div class="amp-cart-drawer--scrollable">' +
        '<header class="amp-cart__header amp-cart__header--slim" style="background: rgb(255, 255, 255);"><div class="amp-cart__header-content"><span id=":r0:" class="amp-cart__header-title" style="' + BLACK +
        '">Cart</span><span class="amp-cart__header-cart-count" style="color: rgb(86, 86, 86);">' + cart.item_count + '</span></div><button type="button" class="amp-cart__header-close-button" aria-label="Close cart">' + SVG.close + "</button></header>" +
        rewards(cart) +
        '<div class="amp-cart__cart-lines" style="background: rgb(255, 255, 255);">' +
        (cart.items.length ? cart.items.map(function (item, i) { return line(item, products, i); }).join("") : '<div class="amp-cart__empty-cart"></div>') +
        "</div>" + upsell(choice, products) + SHIPPING_PROTECTION + footer(cart, products) +
        "</div><div></div></div></div></div>";
      var next = root.querySelector(".amp-cart-drawer--scrollable");
      if (next) next.scrollTop = scrollTop;
    });
  }

  function refresh() {
    return getJSON("/cart.js").then(function (cart) {
      state.cart = cart;
      try { if (typeof window.AMP_CART_UPDATED === "function") window.AMP_CART_UPDATED(cart, null); } catch { /* store hook */ }
      document.querySelectorAll("[data-js-cart-count]").forEach(function (el) { el.textContent = cart.item_count; });
      refreshCartPage();
      return render();
    });
  }

  /** On /cart, re-render the cart section like theme.js does after a change made from the drawer. */
  function refreshCartPage() {
    var section = document.querySelector('[data-section-type="cart"]');
    if (!section) return;
    var id = section.getAttribute("data-section-id");
    nativeFetch()("/cart?section_id=" + encodeURIComponent(id), { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (text) {
      var doc = new DOMParser().parseFromString(text, "text/html");
      var items = doc.querySelector("[js-cart-items]");
      var sub = doc.querySelector("[js-cart-footer-subtotal-wrapper]");
      var targetItems = section.querySelector("[js-cart-items]");
      var targetSub = section.querySelector("[js-cart-footer-subtotal-wrapper]");
      if (items && targetItems && sub && targetSub) {
        targetItems.innerHTML = items.innerHTML;
        targetSub.outerHTML = sub.outerHTML;
      } else {
        var src = doc.querySelector('[data-section-type="cart"]');
        if (src) section.innerHTML = src.innerHTML;
      }
    });
  }

  function setOpen(open) {
    state.open = open;
    var el = root && root.querySelector(".amp-cart");
    if (el) el.className = "amp-cart " + (open ? "amp-cart--open" : "false");
    // AMP runtime (post-purchase cart.js): body.amp-cart__no-scroll while open (cart.css: overflow hidden)
    document.body.classList.toggle("amp-cart__no-scroll", open);
  }

  function openCart() {
    setOpen(true);
    return refresh();
  }

  // ---------- cart actions ----------
  function change(lineEl, quantity) {
    if (state.busy) return;
    state.busy = true;
    post("/cart/change.js", { line: Number(lineEl.getAttribute("data-line")), quantity: Math.max(0, quantity) })
      .then(function () { return refresh(); })
      .finally(function () { state.busy = false; });
  }

  function addItems(items) {
    return post("/cart/add.js", { items: items }).then(function (res) {
      document.dispatchEvent(new CustomEvent("apps:product-added-to-cart"));
      return res;
    });
  }

  // ---------- events ----------
  function onDrawerClick(e) {
    var t = e.target;
    if (t.closest(".amp-cart__header-close-button") || t.classList.contains("amp-cart-drawer__overlay")) {
      setOpen(false);
      return;
    }
    var lineEl = t.closest(".amp-cart__cart-line");
    if (lineEl) {
      var input = lineEl.querySelector(".amp-cart__line-quantity-selector-input");
      var qty = Number(input && input.value) || 0;
      if (t.closest(".amp-cart__cart-line-remove")) change(lineEl, 0);
      else if (t.closest(".amp-cart__line-quantity-selector-more")) change(lineEl, qty + 1);
      else if (t.closest(".amp-cart__line-quantity-selector-less")) change(lineEl, qty - 1);
      return;
    }
    var add = t.closest(".amp-cart__upsell-item-button");
    if (add) {
      addItems([{ id: Number(add.getAttribute("data-variant-id")), quantity: 1 }]).then(refresh);
      return;
    }
    if (t.closest(".amp-cart__footer-checkout-button")) {
      // checkout is out of scope in the clone: like the cart form's checkout button, POST /cart (-> /cart)
      var f = document.createElement("form");
      f.method = "post";
      f.action = "/cart";
      f.innerHTML = '<input type="hidden" name="checkout" value="">';
      document.body.appendChild(f);
      f.submit();
    }
  }

  function onDrawerChange(e) {
    var input = e.target;
    if (!input.classList || !input.classList.contains("amp-cart__line-quantity-selector-input")) return;
    var lineEl = input.closest(".amp-cart__cart-line");
    var qty = parseInt(input.value, 10);
    if (lineEl && !isNaN(qty)) change(lineEl, qty);
  }

  /** Items to add for a product form: a Kaching deal (PDP widget) or the form's own fields. */
  function formItems(form) {
    if (typeof window.__gfcKachingItems === "function") {
      var deal = window.__gfcKachingItems(form);
      if (Array.isArray(deal)) return deal; // [] = a deal slot still needs a product: nothing is added
    }
    var data = new FormData(form);
    var id = data.get("id");
    if (!id) return [];
    var properties = {};
    data.forEach(function (v, k) {
      var m = /^properties\[(.*?)\]$/.exec(k);
      if (m && typeof v === "string") properties[m[1]] = v;
    });
    return [{ id: Number(id), quantity: Number(data.get("quantity")) || 1, properties: properties }];
  }

  function onDocumentClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var cartLink = t.closest('a[href$="/cart"]');
    if (cartLink && !t.closest(".amp-cart")) {
      e.preventDefault();
      e.stopPropagation();
      openCart();
      return;
    }
    var submit = t.closest("form[action$='/cart/add'] [type='submit']");
    if (submit) {
      var form = submit.closest("form[action$='/cart/add']");
      if (!form || submit.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      var items = formItems(form);
      if (!items.length) return;
      // the app opens the drawer for a shopper's click; a scripted click (the collection quick-add popup
      // triggers its hidden submit button) only adds to the cart, the drawer stays closed (as on the original)
      var open = e.isTrusted;
      submit.classList.add("loading");
      addItems(items).then(function () {
        submit.classList.remove("loading");
        return open ? openCart() : refresh();
      }, function () { submit.classList.remove("loading"); });
    }
  }

  /** The theme's own quick cart (Stiletto) is replaced by the app: close it whenever theme.js opens it. */
  function suppressThemeQuickCart() {
    var wrapper = document.querySelector(".quick-cart__wrapper");
    if (!wrapper) return;
    new MutationObserver(function () {
      if (!wrapper.classList.contains("active")) return;
      var close = document.querySelector(".quick-cart [data-modal-close]");
      if (close) close.click();
      openCart();
    }).observe(wrapper, { attributes: true, attributeFilter: ["class"] });
  }

  /** Cart changes made by other scripts (theme quick add, Kaching gift sync…) refresh the drawer. */
  function watchCartRequests() {
    var base = window.fetch;
    window.__gfcFetch = base.bind(window);
    window.fetch = function (input) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var p = base.apply(this, arguments);
      if (/\/cart\/(add|change|update|clear)(\.js)?/.test(url)) {
        p.then(function () { setTimeout(refresh, 0); }, function () {});
      }
      return p;
    };
    if (window.jQuery) {
      window.jQuery(document).ajaxComplete(function (_e, _xhr, settings) {
        if (settings && /\/cart\/(add|change|update|clear)/.test(settings.url || "")) refresh();
      });
    }
  }

  function init() {
    root = document.getElementById("amp-theme-extension");
    if (!root) {
      root = document.createElement("div");
      root.id = "amp-theme-extension";
      root.setAttribute("data-initial-url", "https://cdn.useamp.com");
      document.body.appendChild(root);
    }
    // app settings: custom CSS of the store's AMP configuration (after the app stylesheet, like the app injects it)
    var css = document.createElement("style");
    css.textContent = ".fa-truck-loading::before, .fa-truck-ramp-box::before { content: \"\"; }\n.amp-cart__rewards-applied-reward { padding: 2px 10px; width: fit-content; border-radius: 4px; margin: 0px auto; letter-spacing: 0.5px; background: linear-gradient(139deg, rgb(244, 198, 207), rgb(255, 156, 169) 48%, rgb(228, 190, 165)); text-shadow: rgb(175, 90, 106) 0px 0px 2px; color: rgb(255, 255, 255) !important; }\n.amp-cart__shipping-protection { display: none !important; }\n.amp-cart__footer-checkout-button { border-radius: 40px !important; }\n.amp-cart__rewards-current-reward { font-weight: 400; }\n.amp-cart { }";
    document.body.appendChild(css);
    root.addEventListener("click", onDrawerClick);
    root.addEventListener("change", onDrawerChange);
    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.open) setOpen(false); });
    suppressThemeQuickCart();
    watchCartRequests();
    window.AMP_API = window.AMP_API || {};
    window.AMP_API.OPEN_CART = openCart;
    window.AMP_API.CLOSE_CART = function () { setOpen(false); };
    window.AMP_API.REFRESH_CART = refresh;
    window.AMP_API.ADD_TO_CART = function (items) { return addItems(items).then(openCart); };
    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
