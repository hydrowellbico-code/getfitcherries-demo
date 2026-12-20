import type { Metadata } from "next";
import { headers } from "next/headers";
import { shopifyGlobalsFor } from "@/lib/document";
import { enterMarketFrom } from "@/lib/market";
import { capturedPages } from "@/lib/sections";
import { pageKeyForPath, pageTypeFor } from "@/lib/pages";
import { headStylesheets } from "@/lib/shell";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Cherries", template: "%s – Cherries" },
  description: "Cherries – push-up bras designed for small chests (AA–C). Front-end recreation.",
  icons: { icon: "/cdn/shop/files/Ontwerp_zonder_titel_6.png" },
  robots: { index: false, follow: false },
};

/** Portfolio notice shown above the store header (normal flow, the sticky header keeps working). */
const PORTFOLIO_BANNER = `<div id="portfolio-banner" style="position:relative;z-index:2147483000;background:#111;color:#fff;font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;text-align:center;padding:7px 12px;">Reproduction réalisée pour mon portfolio — ce n'est pas le site officiel de la marque. Aucun achat possible. <a href="https://github.com/hydrowellbico-code/getfitcherries-demo" style="color:#f4c6cf;text-decoration:underline;margin-left:8px;">Voir le code</a> <a href="https://hydrowellbico-code.github.io/" style="color:#f4c6cf;text-decoration:underline;margin-left:8px;">← Portfolio</a></div>`;

/**
 * Root layout: <html> + <body class="template-…">. Pages render the whole body content (chrome + <main>)
 * through `renderBody()` (src/lib/shell.ts) inside one RawHtml.
 * The page's original head stylesheets are also linked here, in the real <head>, so they block rendering/parsing
 * like on the original (scripts that measure layout at init — e.g. the Rio product gallery — then see the final
 * grid). The same links stay at their original place in the body copy, so the cascade order is unchanged.
 */
export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const h = await headers();
  const market = enterMarketFrom(h);
  const key = pageKeyForPath(h.get("x-shopify-path") ?? "/", h.get("x-shopify-search") ?? "");
  const bodyClass = capturedPages[key]?.bodyClass || `template-${pageTypeFor(key).replace("/", "-")}`;
  return (
    <html lang="en" className="no-js" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: shopifyGlobalsFor(market) }} />
        {headStylesheets(key).map((href) => <link key={href} rel="stylesheet" href={href} />)}
      </head>
      <body className={bodyClass} suppressHydrationWarning>
        <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: PORTFOLIO_BANNER }} />
        {children}
      </body>
    </html>
  );
}
