import { capturedPages } from "@/lib/sections";

/** URL segments -> key of the captured page ("products/office-elegance-eu" -> "products__office-elegance-eu"). */
export function pageKeyFor(segments: string[] = [], query?: string): string {
  if (segments.length === 0) return "index";
  // /collections/<c>/products/<p> renders the product page
  if (segments[0] === "collections" && segments[2] === "products" && segments[3]) return `products__${segments[3]}`;
  const key = segments.join("__");
  if (key === "search" && query) return capturedPages["search__q_q-bra"] ? "search__q_q-bra" : key;
  return key;
}

export function pageKeyForPath(path: string, search = ""): string {
  const q = new URLSearchParams(search).get("q") ?? undefined;
  return pageKeyFor(path.split("/").filter(Boolean).map(decodeURIComponent), q);
}

/** Shopify template name of each page (body class `template-<name>`). */
export function pageTypeFor(key: string): string {
  if (key === "index") return "index";
  if (key.startsWith("products__")) return "product";
  if (key === "collections") return "list-collections";
  if (key.startsWith("collections__")) return "collection";
  if (key.startsWith("blogs__")) return key.split("__").length > 2 ? "article" : "blog";
  if (key.startsWith("search")) return "search";
  if (key === "cart") return "cart";
  if (key.startsWith("account__")) return "customers/login";
  if (key.startsWith("policies__")) return "policy";
  return "page";
}
