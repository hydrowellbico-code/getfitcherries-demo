import type { NextRequest } from "next/server";
import { visitorGeo } from "@/lib/geo";

/**
 * `{ country }` of the visitor IP, for the product page "Free shipping to <flag> <country>" widget, which asks
 * api.country.is on the original (same answer shape), answered locally from the clone's geo-IP lookup.
 */
export async function GET(request: NextRequest) {
  const geo = await visitorGeo(request.headers);
  return Response.json({ ip: geo?.query ?? "", country: geo?.countryCode ?? "" });
}
