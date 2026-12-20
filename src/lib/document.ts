/** Theme asset folder (local copies of the original Stiletto 3.2.1 bundle, theme t/137). */
export const THEME_ASSETS = "/cdn/shop/t/137/assets";

import type { Market } from "@/lib/market";

/**
 * Minimal `window.Shopify` the theme and section scripts read (routes, currency); no analytics.
 * Currency rate = the one every captured NL page prints (`Shopify.currency = {"active":"EUR","rate":"0.920697365"}`,
 * shop currency USD): theme.js converts the free-shipping threshold with it (50 × 0.9207 → €46,00, live /cart).
 */
export const shopifyGlobals = `var Shopify = window.Shopify || {};
window.Shopify = Shopify;
Shopify.shop = "getfitcherries.myshopify.com";
Shopify.locale = "en";
Shopify.currency = {"active":"EUR","rate":"0.920697365"};
Shopify.country = "NL";
Shopify.theme = {"name":"Cherries","id":203593384283,"schema_name":"Stiletto","schema_version":"3.2.1","role":"main"};
Shopify.routes = Shopify.routes || {};
Shopify.routes.root = "/";
/* product-cart: the platform "features" loader (Plyr video UI, model viewer) is not loaded from Shopify's CDN;
   product media videos keep the native <video> element (theme.js Media() needs these two to exist). */
Shopify.loadFeatures = Shopify.loadFeatures || function (features, cb) { if (cb) setTimeout(function () { cb(); }, 0); };
Shopify.Plyr = Shopify.Plyr || function (video) {
  var self = this; this.media = video;
  this.on = function (name, fn) { if (video && video.addEventListener) video.addEventListener(name, fn); };
  this.play = function () { if (video && video.play) video.play(); };
  this.pause = function () { if (video && video.pause) video.pause(); };
  this.destroy = function () {}; return self;
};`;

/**
 * `window.Shopify` of a market: the active currency / rate and country the live storefront prints for it
 * (the default market keeps the globals above unchanged).
 */
export function shopifyGlobalsFor(market: Market): string {
  const country = shopifyGlobals.replace('Shopify.country = "NL";', `Shopify.country = ${JSON.stringify(market.country)};`);
  // countries of the default market group share its globals (same currency and prices), only the country differs
  if (market.isDefault) return country;
  return country
    .replace('Shopify.currency = {"active":"EUR","rate":"0.920697365"};', `Shopify.currency = ${JSON.stringify({ active: market.group.currency, rate: market.group.rate })};`);
}
