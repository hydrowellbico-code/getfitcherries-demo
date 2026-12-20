/**
 * Visitor country from the request, like Shopify / Orbe geolocate the buyer's IP:
 *   1. CDN geo headers (Cloudflare `cf-ipcountry`, Vercel `x-vercel-ip-country`, `x-country-code`, CloudFront…);
 *   2. otherwise a geo-IP lookup of the client IP (ip-api.com, the provider whose answer format Orbe's geolocation
 *      endpoint returns), cached in memory. A private / loopback client IP (local dev) is looked up as the machine's
 *      public IP, so the clone behaves on this machine like the live site does for its user.
 * Used by src/proxy.ts (market of a first visit) and by the local Orbe / browsing-context endpoints.
 */

export type GeoInfo = {
  as: string;
  city: string;
  country: string;
  countryCode: string;
  currency?: string;
  isp: string;
  lat: number;
  lon: number;
  org: string;
  query: string;
  region: string;
  regionName: string;
  status: string;
  timezone: string;
  zip: string;
};

const CDN_HEADERS = ["cf-ipcountry", "x-vercel-ip-country", "x-country-code", "cloudfront-viewer-country", "x-appengine-country", "fastly-geo-country"];
const cache = new Map<string, Promise<GeoInfo | null>>();

export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (fwd || headers.get("x-real-ip") || headers.get("cf-connecting-ip") || "").replace(/^::ffff:/, "");
}

export function isPrivateIp(ip: string): boolean {
  if (!ip || ip === "::1" || ip === "localhost") return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(ip)) return true;
  const m = ip.match(/^172\.(\d+)\./);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  return /^(fc|fd|fe80)/i.test(ip);
}

/** ip-api.com lookup ("" = the caller's own public IP), cached per IP for the life of the server. */
export function lookupIp(ip: string): Promise<GeoInfo | null> {
  const key = isPrivateIp(ip) ? "" : ip;
  let hit = cache.get(key);
  if (!hit) {
    hit = fetch(`http://ip-api.com/json/${encodeURIComponent(key)}?fields=status,country,countryCode,region,regionName,city,zip,lat,lon,timezone,currency,isp,org,as,query`, {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    })
      .then((r) => (r.ok ? (r.json() as Promise<GeoInfo>) : null))
      .then((g) => (g && g.status === "success" ? g : null))
      .catch(() => null);
    cache.set(key, hit);
    // a failed lookup (offline…) is retried on a later request
    hit.then((g) => g || cache.delete(key));
  }
  return hit;
}

/** ISO country of the visitor: CDN header first, else geo-IP. Null when unknown. */
export async function visitorCountry(headers: Headers): Promise<string | null> {
  for (const name of CDN_HEADERS) {
    const v = headers.get(name)?.toUpperCase();
    if (v && /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1") return v;
  }
  return (await lookupIp(clientIp(headers)))?.countryCode?.toUpperCase() ?? null;
}

/** English country name of an ISO code ("BJ" -> "Benin"). */
export const countryName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

/**
 * Full geolocation of the visitor (ip-api.com shape). The dev override cookie `gfc_ip_country` (set by `?country=XX`,
 * see src/proxy.ts) replaces the country of the real lookup.
 */
export async function visitorGeo(headers: Headers): Promise<GeoInfo | null> {
  const forced = (headers.get("cookie") ?? "").match(/(?:^|;\s*)gfc_ip_country=([A-Za-z]{2})/)?.[1]?.toUpperCase();
  let cdn: string | null = null;
  for (const name of CDN_HEADERS) {
    const v = headers.get(name)?.toUpperCase();
    if (v && /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1") cdn = v;
  }
  const code = forced ?? cdn;
  const geo = await lookupIp(clientIp(headers));
  if (!code) return geo;
  if (geo?.countryCode === code) return geo;
  return {
    as: "", city: "", country: countryName(code), countryCode: code, isp: "", lat: 0, lon: 0, org: "",
    query: geo?.query ?? "", region: "", regionName: "", status: "success", timezone: "", zip: "",
  };
}
