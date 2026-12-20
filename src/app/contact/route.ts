import type { NextRequest } from "next/server";

/**
 * Shopify `/contact` form endpoint (shell area): footer newsletter (`form_type=customer`) and contact page
 * (`form_type=contact`). Nothing is sent anywhere: like Shopify, a valid submission redirects back to the page with
 * `?customer_posted=true` / `?contact_posted=true` and the form's anchor; public/js/shell-forms.js then shows the
 * theme's success status in that form.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const type = String(form.get("form_type") ?? "");
  const email = String(form.get("contact[email]") ?? "").trim();
  const referer = request.headers.get("referer");
  const back = referer ? new URL(referer) : new URL("/", request.url);
  const target = new URL(back.pathname, request.url);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (type === "customer") {
    target.searchParams.set(valid ? "customer_posted" : "customer_error", "true");
    target.hash = "footer-subscribe";
  } else {
    target.searchParams.set(valid ? "contact_posted" : "contact_error", "true");
    // the contact form scrolls itself into view (shell-forms.js): its anchor is the section-specific form id
  }
  return Response.redirect(target, 303);
}
