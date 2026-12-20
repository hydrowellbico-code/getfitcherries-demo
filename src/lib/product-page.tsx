import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { RawHtml } from "@/components/RawHtml";
import { renderProductMain } from "@/lib/render/product";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";

/** Product page body, shared by /products/<h> and /collections/<c>/products/<h>. */
export async function productPage(handle: string) {
  const h = await headers();
  enterMarketFrom(h);
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost"}`;
  const main = renderProductMain(decodeURIComponent(handle), origin);
  if (!main) notFound();
  return <RawHtml html={await renderBody(main)} />;
}

export async function productMetadata(handle: string): Promise<Metadata> {
  enterMarketFrom(await headers());
  const page = capturedPages[`products__${decodeURIComponent(handle)}`];
  return page ? { title: { absolute: page.title } } : {};
}
