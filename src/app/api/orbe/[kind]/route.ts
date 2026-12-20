import type { NextRequest } from "next/server";
import { visitorGeo } from "@/lib/geo";

/**
 * Orbe geolocation app proxy (`/a/mushdesk_orbe/api/v1/<kind>/?plan=plus`, rewritten here by src/proxy.ts), called by
 * the original Orbe runtime (orbe.min.js) with `mdApp_MAIN_URL` pointing at the clone:
 *   geolocation -> `{ meta, geolocation }` exactly like the app (its geolocation object is ip-api.com's answer for
 *                  the visitor IP; see reference/markets/orbe-geolocation-BJ.network-response);
 *   metrics     -> `{ status: "success" }` (nothing is recorded).
 */
async function handle(request: NextRequest, kind: string) {
  if (kind !== "geolocation") return Response.json({ status: "success" });
  const geo = await visitorGeo(request.headers);
  if (!geo) return Response.json({ error: "geolocation unavailable" }, { status: 503 });
  return Response.json(
    {
      meta: { fromCache: true, ip: geo.query, path: "/api/v1/geolocation/", timestamp: new Date().toISOString(), plan: "plus", shop: "jnfbni-st.myshopify.com" },
      geolocation: geo,
    },
    { headers: { "access-control-allow-origin": "*", "cache-control": "private, no-store" } },
  );
}

type Ctx = { params: Promise<{ kind: string }> };
export async function GET(request: NextRequest, { params }: Ctx) {
  return handle(request, (await params).kind);
}
export async function POST(request: NextRequest, { params }: Ctx) {
  return handle(request, (await params).kind);
}
