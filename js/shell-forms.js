/*
 * Shell area: local outcome of the store forms (no request leaves the clone). After POST /contact the route redirects
 * back with ?customer_posted=true (footer newsletter) or ?contact_posted=true (contact page), as Shopify does; the
 * theme's form-status block (styled by theme.css .form-status__message--success) is shown at the top of that form.
 */
(function () {
  var params = new URLSearchParams(window.location.search);
  function status(form, message) {
    if (!form || form.querySelector(".form-status")) return;
    var box = document.createElement("div");
    box.className = "form-status";
    box.innerHTML = '<div class="form-status__message form-status__message--success" tabindex="-1" autofocus>' + message + "</div>";
    var hidden = form.querySelectorAll(':scope > input[type="hidden"]');
    var ref = hidden.length ? hidden[hidden.length - 1].nextSibling : form.firstChild;
    form.insertBefore(box, ref);
    try {
      form.scrollIntoView({ block: "center" });
      box.firstChild.focus({ preventScroll: true });
    } catch {
      /* best effort */
    }
  }
  function run() {
    if (params.get("customer_posted") === "true") status(document.getElementById("footer-subscribe"), "Thanks for subscribing");
    if (params.get("contact_posted") === "true")
      status(document.querySelector('form[id^="ContactForm-"]'), "Thanks for contacting us. We'll get back to you as soon as possible.");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
