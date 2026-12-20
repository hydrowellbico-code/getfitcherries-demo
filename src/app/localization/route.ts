import type { NextRequest } from "next/server";
import { isMarketCountry, marketFor } from "@/lib/market";

/**
 * Shopify `/localization` (country selector forms: Orbe footer selector, Orbe "We don't ship" modal): stores the
 * chosen country in the `localization` cookie (+ `cart_currency`) and returns to `return_to`, where the page renders in
 * that market (currency, prices, catalogue). An unknown country leaves the market unchanged, like Shopify.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const returnTo = String(form.get("return_to") ?? "/");
  const safe = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  const headers = new Headers({ location: new URL(safe, request.url).toString() });
  const code = String(form.get("country_code") ?? "").toUpperCase();
  if (isMarketCountry(code)) {
    const m = marketFor(code);
    headers.append("set-cookie", `localization=${m.country}; Path=/; Max-Age=31536000; SameSite=Lax`);
    headers.append("set-cookie", `cart_currency=${m.group.currency}; Path=/; Max-Age=1209600; SameSite=Lax`);
  }
  return new Response(null, { status: 303, headers });
}
