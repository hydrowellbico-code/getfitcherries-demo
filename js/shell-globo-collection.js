/*
 * Globo Color Swatch on product cards (collection grids, search, carousels), Globo runtime removed.
 * Reproduces what the app renders on the original (live DOM captured in reference/dims/comfort-cards-live.json):
 *  - <html> classes gsw-swatch-installed gsw-theme-stiletto gsw-theme-store-id-1621;
 *  - its stylesheets: bundle CSS files (local copies of the extension assets) + the <style> blocks it injects into
 *    <head> (public/css/globo-collection.css) and the shop custom CSS appended to <body> (public/css/globo-custom.css);
 *  - every `.product-item__inner` gets `globo-swatch-product-item` + product-selector (the custom CSS then hides the
 *    theme's swatch count / variant chips), and, for products whose "Color" option has 2+ values (shop settings:
 *    Color enable_collection, display style 2 = variant image, circle, medium, tooltip, cross-out sold out, limit 5),
 *    the `.swatches-globo--list` block (variant-image swatches, hidden price block, hidden price list + selector).
 * Behaviour as on the original: picking a swatch shows that colour's image in the card's second image, points the
 * card links to ?variant=<first variant of the colour> and shows that variant's price.
 * Data: the local Shopify endpoint /products/<handle>.js (the same one the Globo runtime fetches).
 */
(function () {
  var EXT = "/getfitcherries-demo/extensions/01a1c8b3-baf3-77e7-bfe5-9a4495849d9a/glo-color-swatch-281/assets/";
  var CSS = [
    EXT + "globo.swatch.bundle.base_styles.css",
    EXT + "globo.swatch.bundle.collection_styles.css",
    EXT + "globo.swatch.bundle.product_groups_styles.a58b540cfdd5a812f745.css",
    EXT + "globo.swatch.bundle.collection_styles_new.335ce551e728aec7e9d0.css",
    "/getfitcherries-demo/css/globo-collection.css",
  ];
  var LIMIT = 5;
  var CROSS = "background:linear-gradient(to right top, transparent calc(50% - 1px), #b5b5b5 50%, transparent calc(50% + 1px))";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function money(cents) {
    var fmt = (window.theme && window.theme.moneyFormat) || "€{{amount_with_comma_separator}}";
    var n = (cents / 100).toFixed(2);
    var parts = n.split(".");
    var withSep = function (thousands, dec) {
      return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousands) + dec + parts[1];
    };
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, function (_, k) {
      if (k === "amount_with_comma_separator") return withSep(".", ",");
      if (k === "amount_no_decimals") return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      if (k === "amount_no_decimals_with_comma_separator") return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      if (k === "amount_with_apostrophe_separator") return withSep("'", ".");
      if (k === "amount_with_space_separator") return withSep(" ", ",");
      if (k === "amount_with_period_and_space_separator") return withSep(" ", ".");
      return withSep(",", ".");
    });
  }
  function handleOf(inner) {
    var a = inner.querySelector("a[href*='/products/']");
    var m = a && a.getAttribute("href").match(/\/products\/([^/?#]+)/);
    return m ? m[1] : null;
  }

  function block(p, index) {
    var ci = -1;
    p.options.forEach(function (o, i) { if (o.name === "Color" && ci < 0) ci = i; });
    var v0 = p.variants[0];
    var head = '<div class="swatches-globo--list" globo-product-swatch-id="' + p.id + '"><div class="swatches-globo" product-swatch-id="' + p.id +
      '" product-swatch-index="' + index + '" product-swatch-url="/products/' + p.handle + '" product-swatch-title="' + esc(p.title) +
      '" data-gsw-parent-attr-set="true"><div class="globo-align-content-center">\n        <div class="globo-collection-swatch-price">\n        <span class="gsw-product_price-container">\n        <span class="globo-cs-product_price">' +
      money(v0.price) + "</span>\n        " + (v0.compare_at_price > v0.price ? '<span class="globo-cs-product_oldprice">' + money(v0.compare_at_price) + "</span>\n        " : "") +
      "</span>\n        </div>\n        ";
    var list = "";
    var order = [];
    if (ci >= 0 && p.options[ci].values.length > 1) {
      var key = "option" + (ci + 1);
      var values = p.options[ci].values.slice(0, LIMIT);
      list = '<div class="globo-swatch-list globo-swatch-list-use-js"><div class="swatch--gl clearfix" data-option-index="' + ci +
        '" data-display-style="2"><ul class="ul-swatches-list value g-variant-color " data-use-variant-image-collection="true">';
      values.forEach(function (val) {
        var vs = p.variants.filter(function (v) { return v[key] === val; });
        if (!vs.length) return;
        order = order.concat(vs);
        var first = vs[0];
        var img = (first.featured_image && first.featured_image.src) || p.featured_image || "";
        var id = "swatch-collection-" + first.id + "-" + (ci + 1) + "-0-" + index;
        var avail = vs.some(function (v) { return v.available; });
        list += '<li productid="' + p.id + '" productimage="' + esc(img) + '" class="swatches-options globo-sold-out-cross-out gcw-sold-out-cross-v2 ' +
          (avail ? "available" : "soldout") + '"><input id="' + id + '" type="radio" name="option-' + (ci + 1) + "-0-" + p.id + "-" + index +
          '" value="' + esc(val) + '" aria-label="' + esc(val) + '" data-gsw-change-image-bound="1" data-gsw-swatch-change-bound="1"><label for="' + id +
          '" class="swatch-anchor swatch-other globo-border-color-swatch globo-style-circle globo-size-medium globo-border-style-single globo-hover-effects-none  " style="display: block; background-size: cover; background-position: center; background-repeat: no-repeat; background-image: url(' +
          esc(img + (img.indexOf("?") < 0 ? "?" : "&") + "width=150&height=150") + ')"><span class="attr-title-hover">' + esc(val) +
          '</span><span class="gcw-sold-out-cross-overlay" style="' + CROSS + '"></span></label></li>';
      });
      list += "</ul></div></div>";
    }
    // no swatch option: the app still appends its empty block (live recommended card "Date Night Bundle": 15 px tall
    // through .swatches-globo's bottom margin)
    if (!list) {
      return '<div class="swatches-globo--list" globo-product-swatch-id="' + p.id + '"><div class="swatches-globo" product-swatch-id="' + p.id +
        '" product-swatch-index="' + index + '" product-swatch-url="/products/' + p.handle + '" product-swatch-title="' + esc(p.title) +
        '" data-gsw-parent-attr-set="true"></div></div>';
    }
    p.variants.forEach(function (v) { if (order.indexOf(v) < 0) order.push(v); });
    var prices = '<ul class="globo-swatch-lists-price" style="display: none;">' + order.map(function (v) {
      return '<li data-value="' + v.id + '"><span class="gw-li-price">' + money(v.price) + "</span>" +
        (v.compare_at_price ? '<span class="gw-li-compareprice">' + money(v.compare_at_price) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
    var select = '<select name="idGlobo" class="globo-selector-all">' + p.variants.map(function (v) {
      var attrs = v.options.map(function (o, i) { return " data-option" + (i + 1) + '="' + esc(o) + '"'; }).join("");
      return '<option value="' + v.id + '"' + attrs + ' data-available="' + v.available + '" data-price="' + money(v.price) +
        '" data-compare-price="' + (v.compare_at_price ? money(v.compare_at_price) : "") + '">' + esc(v.title) + " - " + money(v.price) + "</option>";
    }).join("") + "</select>";
    return head + list + "</div>" + prices + select + "</div></div>";
  }

  function bind(inner, p) {
    inner.addEventListener("change", function (e) {
      var input = e.target;
      if (!input.matches || !input.matches(".swatches-globo input[type=radio]")) return;
      var li = input.closest("li");
      var vid = (input.id.match(/^swatch-collection-(\d+)-/) || [])[1];
      var img = li && li.getAttribute("productimage");
      var target = inner.querySelector(".product-item__image--two img") || inner.querySelector(".product-item__image--one img");
      if (img && target) {
        var src = img + (img.indexOf("?") < 0 ? "?" : "&") + "width=720";
        target.setAttribute("src", src);
        target.setAttribute("srcset", src);
      }
      if (vid) {
        inner.querySelectorAll("a[href*='/products/']").forEach(function (a) {
          var u = new URL(a.getAttribute("href"), location.origin);
          a.setAttribute("href", u.origin + u.pathname + "?variant=" + vid);
        });
        var v = p.variants.filter(function (x) { return String(x.id) === vid; })[0];
        var price = inner.querySelector(".product-item__price");
        if (v && price) price.textContent = money(v.price);
      }
    });
  }

  function cards() {
    return [].slice.call(document.querySelectorAll(".product-item__inner")).filter(function (i) {
      return !i.classList.contains("globo-swatch-product-item") && handleOf(i);
    });
  }

  var cache = {};
  function product(h) {
    if (!cache[h]) cache[h] = fetch("/products/" + h + ".js").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return cache[h];
  }
  var index = 0;
  function run() {
    var list = cards();
    if (!list.length) return;
    list.forEach(function (inner) {
      var i = index++;
      inner.classList.add("globo-swatch-product-item");
      var link = inner.querySelector(".product-item__image-link");
      if (link) {
        link.setAttribute("data-globoswatch-product-collection-index", String(i));
        link.setAttribute("data-globoswatch-loaded", "true");
      }
      product(handleOf(inner)).then(function (p) {
        if (!p) return;
        inner.setAttribute("product-selector", String(p.id));
        if (inner.querySelector(".swatches-globo--list")) return;
        var html = block(p, i);
        if (!html) return;
        inner.insertAdjacentHTML("beforeend", html);
        bind(inner, p);
      });
    });
  }

  // the app embed is on every page of the original (html classes + stylesheets everywhere, product page included);
  // cards may appear later (recently viewed, quick search, filters)
  function setup() {
    document.documentElement.classList.add("gsw-swatch-installed", "gsw-theme-stiletto", "gsw-theme-store-id-1621");
    CSS.forEach(function (href) {
      if (document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) return;
      var l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      document.head.appendChild(l);
    });
    if (!document.getElementById("globo-color-swatch-custom-css")) {
      fetch("/getfitcherries-demo/css/globo-custom.css").then(function (r) { return r.text(); }).then(function (t) {
        var s = document.createElement("style");
        s.id = "globo-color-swatch-custom-css";
        s.textContent = t.replace(/^\/\*[\s\S]*?\*\/\n/, "");
        document.body.appendChild(s);
      });
    }
    run();
    // cards added later (filters / sort / pagination re-render, carousels, quick search): same treatment
    new MutationObserver(function () { if (cards().length) run(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
