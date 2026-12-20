import { AsyncLocalStorage } from "node:async_hooks";
import { cache } from "react";
import marketsIndex from "@/data/markets/index.json";
import { formatMoney } from "@/lib/money";

/**
 * Shopify Markets of the store (captured from the live site, see scripts/markets.py + scripts/prepare.py):
 * every country of the Orbe selector belongs to a price group = (catalogue, currency). The NL group ("eu-EUR") is the
 * clone's base data (src/data/sections, catalog.json…); other groups have their own captured pages / prices under
 * src/data/markets/<group>/.
 *
 * The market of a request is the `localization` cookie (Shopify's; set from the visitor IP on the first visit by
 * src/proxy.ts, changed by the country selector POST /localization), passed by the proxy as `x-gfc-country`.
 * Server code reads it synchronously through an AsyncLocalStorage entered at each entry point (`enterMarket`).
 */

export type MarketGroup = {
  key: string;
  catalogue: string;
  currency: string;
  rate: string;
  moneyFormat: string;
  moneyWithCurrencyFormat: string;
  /** Country whose pages were captured for this group. */
  representative: string;
  /** Whether the group's pages were captured (scripts/capture.py --market); if not, the default market's data serves it. */
  captured: boolean;
};
export type MarketCountry = { name: string; group: string };
type MarketsIndex = {
  defaultCountry: string;
  defaultGroup: string;
  countries: Record<string, MarketCountry>;
  groups: Record<string, MarketGroup>;
};

export const MARKETS = marketsIndex as MarketsIndex;
export const DEFAULT_COUNTRY = MARKETS.defaultCountry;
export const DEFAULT_GROUP = MARKETS.defaultGroup;

export type Market = {
  /** Market country (Shopify.country / localization). */
  country: string;
  countryName: string;
  group: MarketGroup;
  isDefault: boolean;
};

/** Country -> market. Countries without a market get the store's default market (Shopify's fallback). */
export function marketFor(country: string | null | undefined): Market {
  const code = (country ?? "").toUpperCase();
  const entry = MARKETS.countries[code];
  const c = entry ? code : DEFAULT_COUNTRY;
  const info = MARKETS.countries[c];
  const own = MARKETS.groups[info.group];
  // a market group not captured yet is served with the default market's pages and prices (country kept)
  const group = own?.captured ? own : MARKETS.groups[DEFAULT_GROUP];
  return { country: c, countryName: info.name, group, isDefault: group.key === DEFAULT_GROUP };
}

export const isMarketCountry = (country: string | null | undefined) => !!country && !!MARKETS.countries[country.toUpperCase()];

/**
 * Two carriers: an AsyncLocalStorage (route handlers: entered at the top of the handler) and a request-scoped React
 * `cache` holder (server components: layout, page and generateMetadata of one request share it, whatever the async
 * frames they run in). Outside a request, the default market.
 */
const store = new AsyncLocalStorage<Market>();
const requestHolder = cache((): { market?: Market } => ({}));

function heldMarket(): Market | undefined {
  try {
    return requestHolder().market;
  } catch {
    return undefined;
  }
}

/** Market of the request being rendered (default market outside a request). */
export function currentMarket(): Market {
  return store.getStore() ?? heldMarket() ?? marketFor(DEFAULT_COUNTRY);
}

/** Market of a request from its headers (`x-gfc-country` set by the proxy, else the `localization` cookie). */
export function marketFromHeaders(h: Headers): Market {
  const header = h.get("x-gfc-country");
  if (header) return marketFor(header);
  const cookie = h.get("cookie") ?? "";
  const loc = cookie.match(/(?:^|;\s*)localization=([A-Za-z]{2})/)?.[1];
  return marketFor(loc);
}

/** Enter the request's market for the rest of this async flow (pages, layouts, route handlers call it first). */
export function enterMarketFrom(h: Headers): Market {
  const m = marketFromHeaders(h);
  store.enterWith(m);
  try {
    requestHolder().market = m;
  } catch {
    // not in a React render (route handler): the AsyncLocalStorage carries it
  }
  return m;
}

/** Run `fn` inside a given market (route handlers). */
export function withMarket<T>(m: Market, fn: () => T): T {
  return store.run(m, fn);
}

/** Amount in cents with the market's `money_format` (`€29,95`, `$39.95`, `169,00 kr`). */
export const marketMoney = (cents: number, m: Market = currentMarket()) => formatMoney(cents, m.group.moneyFormat);
/** Same with `money_with_currency_format` (`€29,95 EUR`). */
export const marketMoneyWithCurrency = (cents: number, m: Market = currentMarket()) =>
  formatMoney(cents, m.group.moneyWithCurrencyFormat);
