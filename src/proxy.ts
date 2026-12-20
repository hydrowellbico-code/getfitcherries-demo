import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { visitorCountry } from "@/lib/geo";
import { isMarketCountry, marketFor } from "@/lib/market";

/**
 * Maps the Shopify storefront AJAX endpoints the original theme.js calls onto local route handlers:
 *   /cart.js, /cart/{add,change,update,clear}.js      -> /api/cart/<action>
 *   POST /cart (cart form / checkout button)          -> /api/cart/submit
 *   /products/<handle>.js                              -> /api/products/<handle>
 *   /search/suggest                                    -> /api/search-suggest
 *   /browsing_context_suggestions.json                 -> /api/browsing-context (Shopify geolocation suggestions)
 *   /a/mushdesk_orbe/api/v1/<kind>/                    -> /api/orbe/<kind> (Orbe app proxy: geolocation, metrics)
 *   any page URL with ?section_id= / ?sections=        -> /api/sections (Section Rendering API)
 *
 * MARKETS: like Shopify, the market (country / currency / catalogue) of a request is the `localization` cookie; on a
 * first visit (no cookie) it is the visitor's IP country (src/lib/geo.ts) when the store has a market for it, else the
 * default market (NL), and the cookie is set on the response. The market travels to the app as `x-gfc-country`.
 * Dev only: `?country=XX` simulates a visitor from XX (IP country override cookie `gfc_ip_country` + its market).
 */
const IP_COOKIE = "gfc_ip_country";
const YEAR = 60 * 60 * 24 * 365;

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const path = url.pathname;

  // dev-only market switch for testing: /any/page?country=US
  const forced = url.searchParams.get("country")?.toUpperCase();
  if (process.env.NODE_ENV !== "production" && forced && /^[A-Z]{2}$/.test(forced) && !url.searchParams.has("section_id")) {
    const dest = url.clone();
    dest.searchParams.delete("country");
    const res = NextResponse.redirect(dest, 302);
    res.cookies.set(IP_COOKIE, forced, { path: "/", sameSite: "lax" });
    res.cookies.set("localization", marketFor(forced).country, { path: "/", sameSite: "lax", maxAge: YEAR });
    res.cookies.set("cart_currency", marketFor(forced).group.currency, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 14 });
    return res;
  }

  const cookieCountry = request.cookies.get("localization")?.value?.toUpperCase();
  let country = cookieCountry && isMarketCountry(cookieCountry) ? cookieCountry : null;
  let setCookie = false;
  if (!country) {
    const ipCountry = request.cookies.get(IP_COOKIE)?.value?.toUpperCase() ?? (await visitorCountry(request.headers));
    country = marketFor(ipCountry).country;
    setCookie = true;
  }
  const market = marketFor(country);
  const headers = new Headers(request.headers);
  headers.set("x-gfc-country", market.country);
  headers.set("x-shopify-path", path);
  const finish = (res: NextResponse) => {
    if (setCookie) {
      res.cookies.set("localization", market.country, { path: "/", sameSite: "lax", maxAge: YEAR });
      res.cookies.set("cart_currency", market.group.currency, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 14 });
    }
    return res;
  };

  const to = (pathname: string) => {
    const dest = url.clone();
    dest.pathname = pathname;
    dest.searchParams.set("path", path);
    // the rewritten query string does not reach the route handler (it sees the original query), so the
    // original path also travels as a request header (read by /api/sections and /api/search-suggest)
    return finish(NextResponse.rewrite(dest, { request: { headers } }));
  };

  if (path === "/cart.js") return to("/api/cart/get");
  const cartAction = path.match(/^\/cart\/(add|change|update|clear)(?:\.js)?$/);
  if (cartAction) return to(`/api/cart/${cartAction[1]}`);
  if (path === "/cart" && request.method === "POST") return to("/api/cart/submit");
  const productJs = path.match(/^\/products\/([^/]+)\.js$/);
  if (productJs) return to(`/api/products/${productJs[1]}`);
  if (path.startsWith("/search/suggest")) return to("/api/search-suggest");
  if (path === "/browsing_context_suggestions.json") return to("/api/browsing-context");
  const orbe = path.match(/^\/a\/mushdesk_orbe\/api\/v1\/([a-z_-]+)\/?$/);
  if (orbe) return to(`/api/orbe/${orbe[1]}`);
  if (url.searchParams.has("section_id") || url.searchParams.has("sections")) return to("/api/sections");
  // every page request carries its path so the store layout can pick the template's <body> class
  headers.set("x-shopify-search", url.search);
  return finish(NextResponse.next({ request: { headers } }));
}

export const config = {
  matcher: ["/((?!_next/|api/|cdn/|css/|js/|vendor/|favicon|icon|extensions/).*)"],
};
