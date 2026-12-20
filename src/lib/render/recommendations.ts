import "server-only";
import fs from "node:fs";
import path from "node:path";
import { currentMarket } from "@/lib/market";
import { registerSectionRenderer } from "./registry";

/**
 * Shopify product recommendations (`/recommendations/products?section_id=…&product_id=…&limit=…`, called by the
 * theme's "recommended-products" section). Shopify's algorithmic answer cannot be computed locally: the live
 * response is served for the products whose answer was captured (src/data/recommendations/<product_id>.html, the
 * live HTML of the default market with its asset URLs localised). Without it the section answers the captured
 * placeholder and theme.js removes the section, as it does on the original when a product has no recommendation.
 */
const DIR = path.join(process.cwd(), "src", "data", "recommendations");

registerSectionRenderer((req) => {
  if (req.path !== "/recommendations/products") return null;
  const id = (req.searchParams.get("product_id") ?? "").replace(/\D/g, "");
  if (!id || !currentMarket().isDefault) return null;
  const file = path.join(DIR, `${id}.html`);
  if (!fs.existsSync(file)) return null;
  const html = fs.readFileSync(file, "utf8");
  // the captured answer is the section of that product's template: only serve it for that section id
  return html.includes(`id="shopify-section-${req.sectionId}"`) ? html : null;
}, "recommendations");
