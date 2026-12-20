/**
 * Shopify accelerated checkout buttons of the /cart footer (Shop Pay, PayPal, Google Pay), rendered on the original by
 * Shopify's wallet runtime inside `<shopify-accelerated-checkout-cart>` (removed: it loads Shopify / PayPal / Google
 * scripts and iframes). Static rebuild with the same boxes as the live page at 1440 (reference/dims/cart1-1440.live.json:
 * block 290 × 178 under the Checkout button, three 54 px buttons 8 px apart) and the live button faces (colours and
 * logos cropped from a 2× capture of the live buttons, public/img/checkout/*). Styles: src/app/globals.css.
 * The trailing `</div>` closes .cart__footer-inner, as in the original (generated FOOTER_END starts after it).
 * Checkout is out of scope in the clone: each button submits the cart form like "Checkout" (POST /cart → /cart).
 */
const SUBMIT = "var f=this.closest('form');if(f){var b=f.querySelector('[name=checkout]');f.requestSubmit(b||undefined)}";
const wallet = (tag: string, name: string, label: string) =>
  `<${tag} class="gfc-wallet gfc-wallet--${name}" role="button" tabindex="0" aria-label="${label}" onclick="${SUBMIT}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}"></${tag}>`;

export const WALLET_BUTTONS = `<div class="additional-checkout-buttons additional-checkout-buttons--vertical">
                  <div class="dynamic-checkout__content" id="dynamic-checkout-cart" data-shopify="dynamic-checkout-cart"> <shopify-accelerated-checkout-cart>${wallet("shop-pay-wallet-button", "shop-pay", "Shop Pay")}${wallet("shopify-paypal-button", "paypal", "PayPal")}${wallet("shopify-google-pay-button", "google-pay", "Google Pay")}</shopify-accelerated-checkout-cart> </div>
                </div></div>`;
