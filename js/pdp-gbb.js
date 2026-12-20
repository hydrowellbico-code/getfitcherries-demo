/*
 * Easy Bundle (gift-box-builder) "outfit builder" widget of bundle product pages, app runtime removed.
 * On the original the runtime puts a `.gbbPbWidgetWrapper[data-offer-id]` host in place of the theme's add-to-cart
 * button and fills it with an open shadow root (markup + one
 * adopted stylesheet) and links its inset-bundle.min.css / easy-bundle-min.css. This attaches the same shadow root
 * from the live capture (public/data/gbb/<handle>.json, images localised) and loads the same two stylesheets.
 * Behaviour: the option pickers are native radios (as on the original); "Add to Cart" adds the selected variant of
 * every bundle product to the local cart (/cart/add.js, the AMP drawer opens on it) once every option is picked.
 */
(function () {
  var EXT = "/getfitcherries-demo/extensions/01a1d3e4-0260-7a8b-b872-3370f7215ab5/gift-box-builder-1-520/assets/";
  function handle() {
    try { return JSON.parse(document.getElementById("gfc-pdp-data").textContent).handle; } catch (e) { return ""; }
  }
  function css(href) {
    if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  }
  function variantFor(product, values) {
    return product.variants.filter(function (v) {
      return values.every(function (val, i) { return val == null || v.options[i] === val; });
    })[0];
  }
  function bind(root) {
    var btn = root.querySelector(".gbbPbAddToCartBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var cards = [].slice.call(root.querySelectorAll(".gbbPbProductCard"));
      var picks = cards.map(function (card) {
        var sets = [].slice.call(card.querySelectorAll("fieldset[data-option-position]"));
        var values = sets.map(function (f) {
          var c = f.querySelector("input:checked");
          return c ? c.value : null;
        });
        return { handle: card.getAttribute("data-product-handle"), values: values, complete: values.every(function (v) { return v != null; }) };
      });
      // the live error copy for a missing pick was not captured: nothing is added until every option is picked
      if (picks.some(function (p) { return !p.complete; })) return;
      Promise.all(picks.map(function (p) {
        return fetch("/products/" + p.handle + ".js").then(function (r) { return r.json(); }).then(function (prod) {
          var v = variantFor(prod, p.values);
          return v ? { id: v.id, quantity: 1 } : null;
        });
      })).then(function (items) {
        items = items.filter(Boolean);
        if (!items.length) return;
        return fetch("/cart/add.js", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items }) });
      });
    });
  }
  // the runtime replaces the theme's add-to-cart item (.product-form__item--submit) with the widget host
  // (attributes captured in data.host); the theme button is gone on the original
  function run() {
    var h = handle();
    if (!h) return;
    var item = document.querySelector(".product__meta .product-form__controls-group--submit > .product-form__item--submit");
    if (!item) return;
    fetch("/getfitcherries-demo/data/gbb/" + h + ".json").then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data || !item.parentNode) return;
      var host = document.createElement("div");
      Object.keys(data.host || {}).forEach(function (k) { host.setAttribute(k, data.host[k]); });
      item.parentNode.replaceChild(host, item);
      css(EXT + "inset-bundle.min.css");
      css(EXT + "easy-bundle-min.css");
      var root = host.attachShadow({ mode: "open" });
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(data.css);
      root.adoptedStyleSheets = [sheet];
      root.innerHTML = data.html;
      bind(root);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
