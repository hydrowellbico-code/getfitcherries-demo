import "server-only";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import pages from "@/data/pages.json";
import { DEFAULT_GROUP, currentMarket } from "@/lib/market";

const DIR = path.join(process.cwd(), "src", "data", "sections");
const MARKETS_DIR = path.join(process.cwd(), "src", "data", "markets");

export type SectionRef = { id: string; type: string; file: string; group: boolean };

/** Captured pages keyed like the reference HTML files: "index", "products__office-elegance-eu", "pages__faq". */
export type CapturedPage = {
  head?: string;
  title: string;
  bodyClass: string;
  mainAttrs: string;
  sections: SectionRef[];
  /** MARKETS: page of the default market reused by another market (not captured there). */
  inherited?: boolean;
};

/**
 * Market data: the default market (NL) is src/data/pages.json + src/data/sections; every other market group has its
 * own captured pages (src/data/markets/<group>/pages.json, section files shared with the default market when
 * identical, else under sections/m/) and `files.json`, the per-group replacement of the fixed chrome files
 * (`_body_tail.html`, `_group__header.html`…) whose markup differs in that market.
 */
type GroupData = { pages: Record<string, CapturedPage>; files: Record<string, string> };
const basePages = pages as Record<string, CapturedPage>;
const groups = new Map<string, GroupData>();

function groupData(): GroupData | null {
  const key = currentMarket().group.key;
  if (key === DEFAULT_GROUP) return null;
  let data = groups.get(key);
  if (!data) {
    const dir = path.join(MARKETS_DIR, key);
    const read = <T>(name: string, fallback: T): T =>
      fs.existsSync(path.join(dir, name)) ? (JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) as T) : fallback;
    const own = read<Record<string, CapturedPage>>("pages.json", {});
    // pages the market capture skips (search, hosted account pages…) are the default market's, flagged `inherited`
    // (their head gets the market's money formats, see shell.ts); product pages are never inherited: a product
    // outside the market's catalogue is a 404 there, like on the live store
    const inherited = Object.fromEntries(
      Object.entries(basePages)
        .filter(([k]) => !(k in own) && !k.startsWith("products__") && !k.startsWith("collections__"))
        .map(([k, v]) => [k, { ...v, inherited: true }]),
    );
    data = { pages: { ...inherited, ...own }, files: read("files.json", {}) };
    groups.set(key, data);
  }
  return data;
}

const pagesNow = () => groupData()?.pages ?? basePages;

/** Captured pages of the current market (a live view: reads go to the market of the request being rendered). */
export const capturedPages = new Proxy({} as Record<string, CapturedPage>, {
  get: (_, key) => (typeof key === "string" ? pagesNow()[key] : undefined),
  has: (_, key) => typeof key === "string" && key in pagesNow(),
  ownKeys: () => Reflect.ownKeys(pagesNow()),
  getOwnPropertyDescriptor: (_, key) => {
    const value = typeof key === "string" ? pagesNow()[key] : undefined;
    return value === undefined ? undefined : { value, enumerable: true, configurable: true, writable: false };
  },
});

/** Original server-rendered HTML of one section (assets already point at /cdn/..., scripts stripped). */
export function readSection(file: string): string {
  const name = groupData()?.files[file] ?? file;
  const full = path.join(DIR, name);
  // market sections (sections/m/*.html.gz) are stored gzipped
  return name.endsWith(".gz") ? zlib.gunzipSync(fs.readFileSync(full)).toString("utf8") : fs.readFileSync(full, "utf8");
}

/** Template sections (not header/footer groups) of a captured page, in order. */
export function templateSections(pageKey: string): SectionRef[] {
  return capturedPages[pageKey]?.sections.filter((s) => !s.group) ?? [];
}
