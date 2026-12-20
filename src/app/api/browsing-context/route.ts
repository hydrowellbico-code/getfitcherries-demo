import type { NextRequest } from "next/server";
import { countryName, visitorGeo } from "@/lib/geo";
import { MARKETS, isMarketCountry, marketFor, marketFromHeaders } from "@/lib/market";

/**
 * Shopify `/browsing_context_suggestions.json` (rewritten here by src/proxy.ts): the visitor's detected country
 * (`detected_values`) and, when the store has a market for it that differs from the current one, a suggestion to
 * switch (country + currency parts). Shape as answered by the live store
 * (reference/markets/browsing-context-BJ.json for a country without a market: no suggestion).
 */
export async function GET(request: NextRequest) {
  const geo = await visitorGeo(request.headers);
  const code = geo?.countryCode?.toUpperCase() ?? "";
  if (!code) return Response.json({ detected_values: {}, features: {}, suggestions: [] });
  const name = MARKETS.countries[code]?.name ?? geo?.country ?? countryName(code);
  const current = marketFromHeaders(request.headers);
  const params = request.nextUrl.searchParams;
  const excluded = (params.get("country[exclude]") ?? "").toUpperCase();
  const suggestions: unknown[] = [];
  if (isMarketCountry(code) && code !== current.country && code !== excluded) {
    const m = marketFor(code);
    const parts: Record<string, unknown> = {
      country: { handle: code, name, confidence: 1.0, options: Object.fromEntries(Object.entries(MARKETS.countries).map(([c, v]) => [c, v.name])) },
    };
    if (params.get("currency[enabled]") === "true" && m.group.currency !== current.group.currency) {
      parts.currency = { handle: m.group.currency, name: m.group.currency, symbol: "", confidence: 1.0, options: { [m.group.currency]: m.group.currency } };
    }
    suggestions.push({ parts, url: "/" });
  }
  return Response.json({ detected_values: { country_name: name, country: { handle: code, name } }, features: {}, suggestions });
}
