import type { Metadata } from "next";
import { headers } from "next/headers";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderCartSection } from "@/lib/render/cart";
import { renderBody } from "@/lib/shell";
import { enterMarketFrom } from "@/lib/market";

export const metadata: Metadata = { title: { absolute: capturedPages.cart?.title ?? "Your Shopping Cart – Cherries" } };

/** /cart: the Stiletto cart template rendered for the cart in the `gfc_cart` cookie. */
export default async function CartPage() {
  enterMarketFrom(await headers());
  const cookie = (await headers()).get("cookie") ?? "";
  const main = `<main ${capturedPages.cart.mainAttrs}>${renderCartSection(cookie)}</main>`;
  return <RawHtml html={await renderBody(main)} />;
}
