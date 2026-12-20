import type { NextRequest } from "next/server";
import {
  CartError,
  addItems,
  cartCookie,
  cartJson,
  findLine,
  readCart,
  setQuantity,
  updateQuantities,
  type AddItem,
  type StoredCart,
} from "@/lib/cart";
import { renderSection } from "@/lib/render/registry";
import "@/lib/render";
import { enterMarketFrom } from "@/lib/market";

/**
 * Shopify AJAX cart API (src/proxy.ts rewrites the storefront URLs here):
 *   GET  /cart.js                -> get       POST /cart/add.js    -> add
 *   POST /cart/change.js         -> change    POST /cart/update.js -> update (GET with ?attributes[..] too)
 *   POST /cart/clear.js          -> clear     POST /cart (form)    -> submit (updates / checkout -> /cart)
 * Bodies: JSON, x-www-form-urlencoded (bracket notation) or multipart FormData, like Shopify accepts.
 * `sections` (+ `sections_url`) returns the re-rendered sections next to the payload (Section Rendering API).
 */

type Body = Record<string, unknown>;

/** `a[b][0][c]=v` bracket notation -> nested objects / arrays. */
function setDeep(target: Body, key: string, value: string) {
  const parts = key.replace(/\]/g, "").split("[");
  let obj: Record<string, unknown> | unknown[] = target;
  parts.forEach((part, i) => {
    const last = i === parts.length - 1;
    const container = obj as Record<string, unknown>;
    const k = part === "" && Array.isArray(obj) ? String(obj.length) : part;
    if (last) {
      if (Array.isArray(obj) && part === "") obj.push(value);
      else container[k] = value;
      return;
    }
    const nextIsArray = parts[i + 1] === "" || /^\d+$/.test(parts[i + 1]);
    if (container[k] == null) container[k] = nextIsArray ? [] : {};
    obj = container[k] as Record<string, unknown>;
  });
}

function fromEntries(entries: Iterable<[string, FormDataEntryValue]>): Body {
  const body: Body = {};
  for (const [k, v] of entries) if (typeof v === "string") setDeep(body, k, v);
  return body;
}

async function readBody(request: NextRequest): Promise<Body> {
  const query = fromEntries(new URLSearchParams(request.nextUrl.search).entries());
  delete query.path;
  if (request.method !== "POST") return query;
  const type = request.headers.get("content-type") ?? "";
  let body: Body = {};
  try {
    if (type.includes("application/json")) body = ((await request.json()) as Body) ?? {};
    else if (type.includes("multipart/form-data")) body = fromEntries((await request.formData()).entries());
    else {
      const text = await request.text();
      if (text.trim().startsWith("{")) body = JSON.parse(text) as Body;
      else body = fromEntries(new URLSearchParams(text).entries());
    }
  } catch {
    body = {};
  }
  return { ...query, ...body };
}

const toItems = (body: Body): AddItem[] => {
  const raw = body.items;
  if (Array.isArray(raw)) return raw as AddItem[];
  if (raw && typeof raw === "object") return Object.values(raw as Record<string, AddItem>);
  return [{ id: Number(body.id), quantity: Number(body.quantity ?? 1), properties: body.properties }];
};

async function withSections(payload: Record<string, unknown>, body: Body, request: NextRequest, cart: StoredCart) {
  const raw = body.sections;
  const ids = (Array.isArray(raw) ? raw.map(String) : typeof raw === "string" ? raw.split(",") : []).map((s) => s.trim()).filter(Boolean);
  if (!ids.length) return payload;
  const url = typeof body.sections_url === "string" ? body.sections_url : new URL(request.headers.get("referer") ?? "/", "http://x").pathname;
  const [pathname, search = ""] = url.split("?");
  const cookieHeader = cartCookie(cart).split(";")[0];
  const sections: Record<string, string | null> = {};
  for (const id of ids) {
    sections[id] = await renderSection({
      sectionId: id,
      type: id.split("__")[1] ?? id,
      path: pathname || "/",
      searchParams: new URLSearchParams(search),
      cookieHeader,
    });
  }
  return { ...payload, sections };
}

const json = (data: unknown, cart?: StoredCart, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...(cart ? { "set-cookie": cartCookie(cart) } : {}) },
  });

const errorJson = (e: unknown) => {
  const status = e instanceof CartError ? e.status : 422;
  const description = e instanceof Error ? e.message : "Cart Error";
  return json({ status, message: "Cart Error", description }, undefined, status === 404 ? 404 : 422);
};

/**
 * A plain HTML form posted to /cart/add, /cart/change… (no `.js`, not an XHR): Shopify applies it and
 * redirects to /cart instead of answering JSON.
 */
function isPlainFormPost(request: NextRequest) {
  const original = request.headers.get("x-shopify-path") ?? "";
  if (request.method !== "POST" || original.endsWith(".js")) return false;
  if (request.headers.get("x-requested-with")) return false;
  const type = request.headers.get("content-type") ?? "";
  const accept = request.headers.get("accept") ?? "";
  return (type.includes("form") || type === "") && !accept.includes("application/json");
}

const redirectToCart = (cart: StoredCart) =>
  new Response(null, { status: 302, headers: { location: "/cart", "set-cookie": cartCookie(cart) } });

function applyAttributes(cart: StoredCart, body: Body) {
  if (body.attributes && typeof body.attributes === "object") {
    for (const [k, v] of Object.entries(body.attributes as Record<string, unknown>)) {
      if (v == null || v === "") delete cart.a[k];
      else cart.a[k] = String(v);
    }
  }
  if (typeof body.note === "string") cart.n = body.note;
}

async function handle(request: NextRequest, action: string) {
  const cart = readCart(request.headers.get("cookie"));
  const body = await readBody(request);
  try {
    switch (action) {
      case "get":
        return json(cartJson(cart));
      case "add": {
        const items = toItems(body);
        const keys = addItems(cart, items);
        if (isPlainFormPost(request)) return redirectToCart(cart);
        const all = cartJson(cart).items;
        const added = keys.map((k) => all.find((i) => i.key === k)!);
        const payload = Array.isArray(body.items) || (body.items && typeof body.items === "object") ? { items: added } : added[0];
        return json(await withSections(payload as Record<string, unknown>, body, request, cart), cart);
      }
      case "change": {
        const line = findLine(cart, { id: body.id, line: body.line });
        if (!line) throw new CartError(400, "no valid id or line parameter");
        if (body.properties && typeof body.properties === "object") line.p = body.properties as Record<string, string>;
        if (body.quantity != null) setQuantity(cart, line, Number(body.quantity));
        applyAttributes(cart, body);
        if (isPlainFormPost(request)) return redirectToCart(cart);
        return json(await withSections(cartJson(cart), body, request, cart), cart);
      }
      case "update": {
        if (body.updates != null) updateQuantities(cart, body.updates);
        applyAttributes(cart, body);
        if (isPlainFormPost(request)) return redirectToCart(cart);
        return json(await withSections(cartJson(cart), body, request, cart), cart);
      }
      case "clear":
        cart.l = [];
        cart.n = "";
        if (isPlainFormPost(request)) return redirectToCart(cart);
        return json(await withSections(cartJson(cart), body, request, cart), cart);
      case "submit": {
        if (body.updates != null) updateQuantities(cart, body.updates);
        applyAttributes(cart, body);
        // checkout is out of scope: the cart form (update / checkout) comes back to /cart
        return new Response(null, { status: 303, headers: { location: "/cart", "set-cookie": cartCookie(cart) } });
      }
      default:
        return new Response("Not found", { status: 404 });
    }
  } catch (e) {
    return errorJson(e);
  }
}

type Ctx = { params: Promise<{ action: string }> };

export async function GET(request: NextRequest, { params }: Ctx) {
  enterMarketFrom(request.headers);
  return handle(request, (await params).action);
}

export async function POST(request: NextRequest, { params }: Ctx) {
  enterMarketFrom(request.headers);
  return handle(request, (await params).action);
}

export const dynamic = "force-dynamic";
