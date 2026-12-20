import "server-only";
import { headers } from "next/headers";
import { capturedPages, readSection } from "@/lib/sections";
import { pageKeyForPath, pageTypeFor } from "@/lib/pages";
import { applyChrome } from "@/lib/render/chrome";
import { withThemeInlineScripts } from "@/lib/render/theme-inline-scripts";
import { fixLocalSrcset } from "@/lib/render/images";
import { withKachingEmbedStyle } from "@/lib/render/kaching-embed";
import { enterMarketFrom } from "@/lib/market";
import { localizeHeadMoney, localizeOrbe } from "@/lib/render/markets";
import "@/lib/render";

/**
 * The original <head> has one <noscript> stylesheet (Judge.me shopify_v2.css), never applied with JS on; Judge.me's
 * loader appends widget_v3_base.css instead (public/js/shell-jdgm-widgets.js). Head files generated before
 * prepare.py skipped <noscript> still carry that link: drop it.
 */
const withoutNoscriptLinks = (html: string) =>
  html.replace(/<link\b[^>]*judgeme-858\/assets\/shopify_v2\.css[^>]*>\n?/g, "");

/** Header / overlay group sections in original order (footer group comes after <main>). */
const HEADER_GROUP = ["announcement-bar", "header"];
const OVERLAY_GROUP = ["quick-cart", "popup"];
const group = (name: string) => readSection(`_group__${name}.html`);

/**
 * The shared header group file comes from a non-home capture; on the home page Stiletto renders the logo in an
 * <h1 class="header__logo"> instead of a <span> (reference/html/index.html), which also changes its box.
 */
const homeLogo = (html: string) =>
  html.replace(/<span class="header__logo">(\s*<a[\s\S]*?<\/a>\s*)<\/span>/g, '<h1 class="header__logo">$1</h1>');

/**
 * Each template loads its own head assets on the original (home CSS, product_bra.css/js, collection scripts,
 * product.js…). Captured pages use their own head; other URLs use the head of a captured page of the same template.
 */
const HEAD_FALLBACK: Record<string, string> = {
  product: "products__24-7-lift-eu",
  collection: "collections__bhs",
  search: "search",
  "list-collections": "collections",
  cart: "cart",
  blog: "blogs__nieuws",
  article: "blogs__nieuws",
  page: "pages__faq",
};

export function headFileFor(key: string): string {
  const own = capturedPages[key]?.head;
  if (own) return own;
  const fallback = capturedPages[HEAD_FALLBACK[pageTypeFor(key)] ?? "index"]?.head;
  return fallback ?? capturedPages.index?.head ?? "_head.html";
}

/**
 * The whole <body> content as ONE string, in original document order: theme <head> part (styles + Stiletto
 * bootstrap + theme.js), body prelude, header-group, overlay-group, <main>, footer-group, body tail.
 * It is rendered by a single RawHtml so the original markup (not always balanced) can't break React's tree.
 */
export async function renderBody(mainHtml: string): Promise<string> {
  const h = await headers();
  const market = enterMarketFrom(h);
  const cookie = h.get("cookie") ?? "";
  const key = pageKeyForPath(h.get("x-shopify-path") ?? "/", h.get("x-shopify-search") ?? "");
  const head = withThemeInlineScripts(withoutNoscriptLinks(readSection(headFileFor(key))));
  const isHome = pageTypeFor(key) === "index";
  const chrome = (names: string[]) =>
    names.map((n) => applyChrome(n, isHome && n === "header" ? homeLogo(group(n)) : group(n), cookie)).join("\n");
  const body = [
    capturedPages[key]?.inherited ? localizeHeadMoney(head, market) : head,
    readSection("_body_prelude.html"),
    "<!-- BEGIN sections: header-group -->",
    chrome(HEADER_GROUP),
    "<!-- END sections: header-group -->",
    "<!-- BEGIN sections: overlay-group -->",
    chrome(OVERLAY_GROUP),
    "<!-- END sections: overlay-group -->",
    mainHtml,
    "<!-- BEGIN sections: footer-group -->",
    applyChrome("footer", group("footer"), cookie),
    "<!-- END sections: footer-group -->",
    pageTypeFor(key) === "product"
      ? withKachingEmbedStyle(localizeOrbe(readSection("_body_tail.html"), market))
      : localizeOrbe(readSection("_body_tail.html"), market),
  ].join("\n");
  return fixLocalSrcset(body);
}

/** Stylesheet URLs of the page's original <head>, in order (rendered in the real <head> by the root layout). */
export function headStylesheets(key: string): string[] {
  const html = withoutNoscriptLinks(readSection(headFileFor(key)));
  const out: string[] = [];
  for (const m of html.matchAll(/<link[^>]*>/gi)) {
    const tag = m[0];
    if (!/rel=["']?stylesheet/i.test(tag)) continue;
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (href) out.push(href.replace(/&amp;/g, "&"));
  }
  return out;
}
