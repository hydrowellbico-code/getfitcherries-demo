/*
 * Product page app layers rebuilt locally (no app runtime, no network): the Kaching Bundles deal widget and the
 * Globo colour swatches. Markup/classes/inline styles are the ones the apps render on the live page
 * (reference/states/pc-kaching-*.json, pc-pdp-boy-short.json, pdp-rendered.json); styles are the apps' own
 * (public/css/pdp-kaching-bundles.css, pdp-globo-swatch.css). Data: #gfc-pdp-data (src/lib/render/product.ts).
 * "Add to bag" with a deal: window.__gfcKachingItems(form) gives the cart lines (read by public/js/cart-drawer.js).
 */
(function () {
  "use strict";
  var dataEl = document.getElementById("gfc-pdp-data");
  if (!dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);

  // ---------- shared helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // MARKETS: the store money format of the market (Kaching formats with the shop's money format, like the theme)
  function money(cents) {
    var format = (window.theme && window.theme.moneyFormat) || "€{{amount_with_comma_separator}}";
    var value = Math.round(cents);
    function delimit(precision, thousands, decimal) {
      var parts = (Math.abs(value) / 100).toFixed(precision).split(".");
      return (value < 0 ? "-" : "") + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousands) + (parts[1] ? decimal + parts[1] : "");
    }
    return format.replace(/\{\{\s*(\w+)\s*\}\}/, function (_, p) {
      if (p === "amount_with_comma_separator") return delimit(2, ".", ",");
      if (p === "amount_no_decimals_with_comma_separator") return delimit(0, ".", ",");
      if (p === "amount_with_space_separator") return delimit(2, " ", ",");
      if (p === "amount_with_period_and_space_separator") return delimit(2, " ", ".");
      if (p === "amount_with_apostrophe_separator") return delimit(2, "'", ".");
      if (p === "amount_no_decimals") return delimit(0, ",", ".");
      return delimit(2, ",", ".");
    });
  }
  function uid(n) {
    var s = "";
    while (s.length < n) s += Math.random().toString(16).slice(2);
    return s.slice(0, n);
  }
  function nano() {
    var a = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    var s = "";
    for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }
  function form() {
    return document.querySelector("form.product-form[action$=\"/cart/add\"]") ||
      document.querySelector('.product__primary form[action$="/cart/add"]') ||
      document.querySelector('form[action$="/cart/add"]');
  }
  function currentVariantId() {
    var f = form();
    var input = f && f.querySelector('[name="id"]');
    return input ? Number(input.value) : null;
  }
  /** Select a variant in the theme's product form (native option selects, theme.js updates price/id/media). */
  function syncThemeVariant(options) {
    var f = form();
    if (!f) return;
    var selects = f.querySelectorAll('select[name^="options["]');
    var changed = null;
    selects.forEach(function (sel, i) {
      if (options[i] != null && sel.value !== options[i]) {
        sel.value = options[i];
        changed = sel;
      }
    });
    if (changed) changed.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // =====================================================================================================
  // Globo colour swatches (the app hides the theme's option pickers and renders its own)
  // =====================================================================================================
  var globo = (function () {
    var product = DATA.product;
    var root = document.querySelector(".globo-swatch-product-detail");
    if (!product || !root || !product.options.length || product.options[0] === "Title") return null;
    var colors = {};
    (DATA.globo || []).forEach(function (opt) {
      (opt.option_items || []).forEach(function (it) {
        colors[(opt.name + "|" + it.value).toLowerCase()] = it;
      });
    });
    var current = product.variants.filter(function (v) { return v.id === currentVariantId(); })[0] || product.variants[0];
    var selected = current.options.slice();

    function valuesOf(i) {
      var seen = {};
      var out = [];
      product.variants.forEach(function (v) {
        if (!seen[v.options[i]]) { seen[v.options[i]] = 1; out.push(v.options[i]); }
      });
      return out;
    }
    function match(opts) {
      return product.variants.filter(function (v) {
        return v.options.every(function (o, i) { return o === opts[i]; });
      })[0];
    }
    function render() {
      var html = '<div class="globo-align-content-left"><div class="globo-swatch-list globo-swatch-list-use-js">';
      product.options.forEach(function (name, i) {
        var isColor = /^colou?r$/i.test(name);
        html += '<div class="swatch--gl clearfix" data-option-index="' + i + '" data-display-style="' + (isColor ? 1 : 3) + '"><legend class="name-option" data-name="' + esc(name) + '">' + esc(name) +
          '<span class="name-variant"><span>: </span>' + esc(selected[i]) + "</span></legend><ul class=\"value" + (isColor ? " g-variant-color-detail" : "") + '">';
        valuesOf(i).forEach(function (value) {
          var first = product.variants.filter(function (v) { return v.options[i] === value; })[0];
          var combo = selected.slice();
          combo[i] = value;
          var hit = match(combo);
          var all = product.variants.filter(function (v) { return v.options[i] === value; });
          var cls = "select-option globo-sold-out-cross-out" + (isColor ? " gcw-sold-out-cross-v2" : "") +
            (!hit || !hit.available ? " globo-out-of-stock" : "") +
            (all.every(function (v) { return v.available; }) ? " available" : "");
          var id = "swatch-detail-" + first.id + "-" + (i + 1) + "-" + i;
          html += '<li class="' + cls + '" data-value="' + esc(value) + '" data-variantid="' + first.id + '"><input id="' + id + '" data-globoswatchindex="option' + (i + 1) +
            '" type="radio" name="globo-option-' + i + '" value="' + esc(value) + '" aria-label="' + esc(value) + '"' + (selected[i] === value ? ' checked=""' : "") + ">";
          if (isColor) {
            var c = colors[(name + "|" + value).toLowerCase()] || { select_type: 1, custom: { color_1: "#CCC" } };
            var two = c.select_type === 2;
            var style = "display: block; background-color: " + c.custom.color_1 + "; font-size: 0;" +
              (two ? "background: linear-gradient(-45deg, " + c.custom.color_1 + " 50%, " + c.custom.color_2 + " 50%);" : "");
            html += '<label for="' + id + '" class="swatch-anchor swatch-other globo-border-color-swatch globo-detail-style-square globo-detail-size-medium globo-detail-border-style-single globo-detail-hover-effects-none " style="' +
              style + '" data-option-value="' + (two ? 2 : 1) + '"><span class="attr-title-hover">' + esc(value) + "</span>" + esc(value) +
              '<span class="gcw-sold-out-cross-overlay" style="background:linear-gradient(to right top, transparent calc(50% - 1px), #b5b5b5 50%, transparent calc(50% + 1px))"></span></label></li>';
          } else {
            html += '<label for="' + id + '" class="swatch-anchor swatch-other globo-style--button globo-detail-button-style-pill globo-detail-button-size-small globo-detail-text-style-default "><span class="attr-title-hover">' +
              esc(value) + "</span>" + esc(value) + "</label></li>";
          }
        });
        html += "</ul></div>";
      });
      root.innerHTML = html + "</div></div>";
    }
    function hideNative() {
      document.querySelectorAll(".product__option[data-product-option]").forEach(function (el) { el.style.display = "none"; });
    }
    root.addEventListener("change", function (e) {
      var input = e.target;
      if (!input || input.type !== "radio") return;
      var i = Number(String(input.getAttribute("data-globoswatchindex")).replace("option", "")) - 1;
      selected[i] = input.value;
      var hit = match(selected);
      if (!hit) {
        // pick the first available combination keeping the clicked value (like the app)
        hit = product.variants.filter(function (v) { return v.options[i] === input.value && v.available; })[0] ||
          product.variants.filter(function (v) { return v.options[i] === input.value; })[0];
        if (hit) selected = hit.options.slice();
      }
      render();
      syncThemeVariant(selected);
    });
    hideNative();
    render();
    return { render: render };
  })();

  // =====================================================================================================
  // Kaching Bundles deal widget
  // =====================================================================================================
  var K = DATA.kaching;
  if (!K) return;
  var host = form() && form().querySelector(".product-form__controls-group--submit");
  if (!host) return;

  var S = K.settings;
  var BLOCK_STYLE = "--block-title-color: rgba(0, 0, 0, 1); --block-title-font-size: 14px; --block-title-font-weight: bold; --block-title-font-style: normal; --block-spacing: 1; --bar-border-radius: 8px; --badge-concave-depth: 8px; --bar-background-color: rgba(242, 242, 242, 1); --bar-selected-background-color: rgba(255, 255, 255, 1); --bar-border-color: rgba(244, 198, 207, 0.3); --bar-selected-border-color: rgba(244, 198, 207, 1); --block-block-title-color: rgba(8, 8, 8, 1); --bar-title-color: rgba(0, 0, 0, 1); --bar-title-font-size: 20px; --bar-title-font-weight: 500; --bar-title-font-style: normal; --bar-subtitle-color: rgba(85, 85, 85, 1); --bar-subtitle-font-size: 14px; --bar-subtitle-font-weight: normal; --bar-subtitle-font-style: normal; --bar-price-color: rgba(0, 0, 0, 1); --bar-full-price-color: rgba(85, 85, 85, 1); --bar-label-border-top-radius: 7px; --bar-label-background-color: rgba(217, 217, 217, 1); --bar-label-color: rgba(0, 0, 0, 1); --bar-label-font-size: 12px; --bar-label-font-weight: normal; --bar-label-font-style: normal; --bar-most-popular-background-color: rgba(0, 0, 0, 1); --bar-most-popular-color: rgba(255, 255, 255, 1); --bar-variant-select-border-radius: 4px; --bar-image-size: 48px; --bar-image-border-radius: 6px; --kaching-bundle-products-image-border-radius: 4px; --kaching-bundles-unit-label-font-size: 14px; --kaching-bundles-unit-label-font-weight: normal; --kaching-bundles-unit-label-font-style: normal; --bundle-bars-per-row: 3; --kaching-collection-breaks-require-selection-background-color: rgba(254, 228, 226, 1); --kaching-collection-breaks-require-selection-text-color: rgba(240, 68, 56, 1);";
  var BAR_STYLE = "--kaching-collection-breaks-product-photo-size: 55px; --kaching-collection-breaks-button-color: rgba(116, 115, 115, 1); --kaching-collection-breaks-product-title-color: rgba(0, 0, 0, 1); --kaching-collection-breaks-image-border-radius: 4px;";
  var LABEL_STYLE = "--badge-border-thickness: 22px; --badge-border-gap: 0px; --badge-border-gap-border: none;";
  var GIFT_STYLE = "--kaching-free-gift-background-color: rgba(179, 179, 179, 1); --kaching-free-gift-text-color: rgba(0, 0, 0, 1); --kaching-free-gift-selected-background-color: rgba(244, 198, 207, 1); --kaching-free-gift-selected-text-color: rgba(255, 255, 255, 1); --kaching-free-gift-font-size: 13px; --kaching-free-gift-font-weight: bold; --kaching-free-gift-font-style: normal; --kaching-free-gift-image-border-radius: 4px; --kaching-free-gift-image-height: 40px;";
  var MODAL_STYLE = "--kaching-choose-product-button-size: 16px; --kaching-choose-product-text-size: 14px; --kaching-choose-product-price-color: rgba(0, 0, 0, 1); --kaching-choose-product-compare-at-price-color: rgba(85, 85, 85, 1); --kaching-choose-product-text-color: rgba(0, 0, 0, 1); --kaching-choose-product-button-color: rgba(0, 0, 0, 1); --kaching-choose-product-button-text-color: rgba(255, 255, 255, 1); --kaching-choose-product-photo-size: 90px;";
  var BADGE_IMAGE = "/getfitcherries-demo/cdn/shop/files/BFCM_Kaching_300x300.png";
  var CHOOSE_IMAGE = "/getfitcherries-demo/cdn/shop/files/Kaching-Bundles-Google_Gemini_Generated_Image_300x300.png";
  var CLOSE_IMG = "data:image/svg+xml,%3csvg%20width='12'%20height='12'%20viewBox='0%200%2012%2012'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M11%201L1%2011M1%201L11%2011'%20stroke='%23344054'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'/%3e%3c/svg%3e";
  var RADIO = uid(14);

  var wrapper = document.createElement("kaching-bundle");
  wrapper.setAttribute("product-id", String(S && K.product ? K.product.id : ""));
  wrapper.setAttribute("data-initialized", "true");
  host.insertBefore(wrapper, host.firstChild);

  // ---- plain quantity-break deal (crop top): the captured widget, bar selection only ----
  if (K.staticHtml) {
    var tmp = document.createElement("div");
    tmp.innerHTML = K.staticHtml;
    var captured = tmp.querySelector("kaching-bundle");
    wrapper.innerHTML = captured ? captured.innerHTML : "";
    wrapper.addEventListener("click", function (e) {
      var bar = e.target.closest(".kaching-bundles__bar");
      if (!bar || e.target.closest(".kaching-bundles__bar-variant-select")) return;
      wrapper.querySelectorAll(".kaching-bundles__bar").forEach(function (b) {
        b.classList.toggle("kaching-bundles__bar--selected", b === bar);
        var r = b.querySelector('input[type="radio"]');
        if (r) r.checked = b === bar;
      });
    });
    window.__gfcKachingItems = function (f) {
      var bar = wrapper.querySelector(".kaching-bundles__bar--selected");
      if (!bar || f !== form()) return null;
      var barId = bar.getAttribute("data-deal-bar-id");
      var props = { __kaching_bundles: JSON.stringify({ deal: S.nanoId, pp: Number(wrapper.getAttribute("product-id")), main: true, bid: barId }) };
      var product = DATA.product;
      return [].slice.call(bar.querySelectorAll(".kaching-bundles__bar-variant-selects")).map(function (row) {
        var opts = [].slice.call(row.querySelectorAll(".kaching-bundles-option")).map(function (el) {
          return el.tagName === "SELECT" ? el.value : el.getAttribute("data-value");
        });
        var v = product.variants.filter(function (x) { return x.options.join("|") === opts.join("|"); })[0];
        return { id: v ? v.id : currentVariantId(), quantity: 1, properties: props };
      }).reverse();
    };
    return;
  }

  // ---- collection-break deals (bras): Buy 1 / Buy 2 Get 2 Free / Buy 3 Get 3 Free ----
  var MAIN = K.product;
  var CHOOSE = K.choose || [];
  var bars = S.dealBars;
  var selectedBar = S.preselectedDealBarId || bars[0].id;
  var mainVariant = MAIN.variants.filter(function (v) { return v.id === currentVariantId(); })[0] || MAIN.variants[0];
  var slots = [];
  var required = false;
  var openDropdown = null;
  var modalSlot = null;
  var modalPicks = {};

  function barSize(bar) {
    return bar.dealBarType === "bxgy" ? bar.buyQuantity + bar.getQuantity : bar.quantity || 1;
  }
  function slotVariant(i) {
    return i === 0 ? { product: MAIN, variant: mainVariant } : slots[i] || null;
  }
  function barPrices(bar) {
    var n = barSize(bar);
    var prices = [];
    for (var i = 0; i < n; i++) {
      var s = slotVariant(i);
      prices.push(s ? s.variant.price : mainVariant.price);
    }
    var paid;
    if (bar.dealBarType === "bxgy") {
      paid = prices.slice().sort(function (a, b) { return b - a; }).slice(0, bar.buyQuantity).reduce(function (a, b) { return a + b; }, 0);
    } else {
      paid = prices.reduce(function (a, b) { return a + b; }, 0);
      if (bar.discountType === "percentage") paid = paid * (1 - bar.discountValue / 100);
    }
    return { total: paid, unit: paid / n, full: mainVariant.compareAtPrice || mainVariant.price };
  }
  function badgeFor(bar) {
    return (S.badges || []).filter(function (b) { return b.attachedTo && b.attachedTo.dealBarId === bar.id; })[0];
  }
  function rgba(c) {
    return "rgba(" + c[0] + ", " + c[1] + ", " + c[2] + ", 1)";
  }
  function hexRgb(hex) {
    var h = String(hex || "#000000").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (x) { return x + x; }).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function swatchStyle(color, size) {
    var c = hexRgb(color);
    var border = c.map(function (x) { return Math.floor(x * 0.9); });
    return "--kaching-swatch-size: " + size + "; --kaching-swatch-border-radius: 50%; --kaching-swatch-color: " + rgba(c) + "; --kaching-swatch-border-color: " + rgba(border) + ";";
  }

  function selectsHtml(product, variant, slotKey) {
    var html = '<div class="kaching-bundles__bar-variant-selects">';
    product.options.forEach(function (opt, i) {
      var value = variant.options[i];
      if (/^colou?r$/i.test(opt.name)) {
        var color = (opt.values.filter(function (v) { return v.name === value; })[0] || {}).color;
        var listId = "swatch-dropdown-" + slotKey + "-" + i;
        html += '<div class="kaching-bundles__swatch-dropdown kaching-bundles-option" data-name="' + esc(opt.name) + '" data-value="' + esc(value) + '" data-index="' + i +
          '"><span role="combobox" tabindex="0" class="kaching-bundles__bar-variant-select" aria-label="' + esc(opt.name) + '" aria-expanded="false" aria-haspopup="listbox" aria-controls="' + listId +
          '"><div class="kaching-bundles__swatch" style="' + swatchStyle(color, "16px") + '"></div> <span>' + esc(value) + "</span></span> </div>";
      } else {
        html += '<select class="kaching-bundles__bar-variant-select kaching-bundles-option" aria-label="' + esc(opt.name) + '" data-name="' + esc(opt.name) + '" data-value="' + esc(value) + '" data-index="' + i + '">' +
          opt.values.map(function (v) {
            return '<option class="kaching-bundles-option-value" data-value="' + esc(v.name) + '" value="' + esc(v.name) + '"' + (v.name === value ? " selected" : "") + ">" + esc(v.name) + "</option>";
          }).join("") + "</select>";
      }
    });
    return html + "</div>";
  }
  function variantBlock(product, variant, slotKey) {
    return '<div class="kaching-bundles__bar-variant-names">' + product.options.map(function (o) { return "<span>" + esc(o.name) + "</span>"; }).join("") +
      '</div> <div class="kaching-bundles__bar-variant"><div class="kaching-bundles__bar-variant__content"> <div class="kaching-bundles__bar-variant-main">' +
      selectsHtml(product, variant, slotKey) + " </div></div></div>";
  }

  function slotHtml(i) {
    if (i === 0) {
      return '<div class="kaching-bundles__collection-product" data-slot="0"><div class="kaching-bundles__collection-product__main"><div class="kaching-bundles__collection-product__link"><img class="kaching-bundles__collection-product__image" alt="" src="' +
        esc(mainVariant.image || MAIN.image) + '"></div> <div class="kaching-bundles__collection-product__content"><div class="kaching-bundles__collection-product__link"><span class="kaching-bundles__collection-product__title">' +
        esc(MAIN.title) + "</span></div>  " + variantBlock(MAIN, mainVariant, "s0") + " </div></div> </div>";
    }
    var s = slots[i];
    if (!s) {
      return '<div class="kaching-bundles__collection-product' + (required ? " kaching-bundles__collection-product--require-selection" : "") + '" data-slot="' + i +
        '"><div class="kaching-bundles__collection-product__main"><div role="button" tabindex="0" class="kaching-bundles__collection-product__choose-product-image"><img class="kaching-bundles__collection-product__image" alt="" height="40" width="40" src="' +
        CHOOSE_IMAGE + '"></div> <div role="button" tabindex="0" class="kaching-bundles__collection-product__choose-product-button">' + esc(S.collectionBreaks.buttonText || "Choose") + "</div></div> </div>";
    }
    var url = "/products/" + s.product.handle + "?variant=" + s.variant.id;
    return '<div class="kaching-bundles__collection-product" data-slot="' + i + '"><div class="kaching-bundles__collection-product__main"><a target="_blank" href="' + esc(url) +
      '" class="kaching-bundles__collection-product__link"><img class="kaching-bundles__collection-product__image" alt="" src="' + esc(s.variant.image || s.product.image) +
      '"></a> <div class="kaching-bundles__collection-product__content"><a target="_blank" href="' + esc(url) + '" class="kaching-bundles__collection-product__link"><span class="kaching-bundles__collection-product__title">' +
      esc(s.product.title) + "</span></a>  " + variantBlock(s.product, s.variant, "s" + i) + ' </div></div> <div role="button" tabindex="0" class="kaching-bundles__collection-product__remove-button" aria-label="Remove product"><img alt="" src="' +
      CLOSE_IMG + '"></div></div>';
  }

  // the gift image is a link only in the selected bar (live PDP: bars [-, SEL, -] -> [-, <a>, <div>,<div>]); a gift
  // restricted to given variants (variantGIDs) is never a link
  function giftsHtml(bar, selected) {
    return (bar.freeGifts || []).map(function (g, i) {
      var p = K.gifts[g.productGID];
      if (!p) return "";
      var vid = g.variantGIDs && g.variantGIDs.length ? Number(String(g.variantGIDs[0]).split("/").pop()) : p.variants[0].id;
      var v = p.variants.filter(function (x) { return x.id === vid; })[0] || p.variants[0];
      var full = v.compareAtPrice && v.compareAtPrice > v.price ? v.compareAtPrice : v.price;
      var img = '<img class="kaching-bundles__free-gift__image" src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" width="40" height="40">';
      var link = g.variantGIDs || !selected ? '<div class="kaching-bundles__free-gift__link">' + img + "</div>" :
        '<a target="_blank" href="/products/' + p.handle + "?variant=" + v.id + '" class="kaching-bundles__free-gift__link">' + img + "</a>";
      return (i > 0 ? '<div class="kaching-bundles__free-gift__divider"></div>' : "") +
        '<div class="kaching-bundles__free-gift" data-free-gift-id="' + esc(g.id) + '" style="' + GIFT_STYLE + '"><div class="kaching-bundles__free-gift__main">' + link +
        ' <div class="kaching-bundles__free-gift__content"><span class="kaching-bundles__free-gift__text">' + esc(g.text) + "</span> </div></div> " +
        '<div class="kaching-bundles__free-gift__full-price">' + money(full) + "</div></div> ";
    }).join("");
  }

  function barHtml(bar) {
    var sel = bar.id === selectedBar;
    var pr = barPrices(bar);
    var badge = badgeFor(bar);
    var badgeHtml = badge ? '<div class="kaching-bundles__bar-most-popular kaching-bundles__bar-most-popular--custom" style="--badge-size: ' + badge.size + 'px;"><img class="kaching-bundles__bar-most-popular__custom-image" alt="' +
      esc(String(badge.text).replace("{{new_total}}", money(pr.total))) + '" src="' + BADGE_IMAGE + '"></div> ' : " ";
    var products = "";
    if (sel) {
      products = '   <div class="kaching-bundles__bar-collection-products">';
      for (var i = 0; i < barSize(bar); i++) products += slotHtml(i);
      products += "</div>  ";
    }
    return '<div class="kaching-bundles__bar' + (sel ? " kaching-bundles__bar--selected" : "") + '" data-deal-bar-id="' + bar.id + '" style="' + BAR_STYLE + '"><input type="radio" name="kaching-bundles-deal-' + RADIO +
      '" value="' + bar.id + '" id="' + bar.id + "_" + RADIO + '"' + (sel ? " checked" : "") + '> <label for="' + bar.id + "_" + RADIO + '" class="kaching-bundles__bar-container" style="' + LABEL_STYLE + '">' + badgeHtml +
      '<div class="kaching-bundles__bar-wrapper"><div role="button" tabindex="0" class="kaching-bundles__bar-main"><div class="kaching-bundles__bar-radio"></div> <div class="kaching-bundles__bar-content"><div class="kaching-bundles__bar-content-left"><div class="kaching-bundles__bar-first-line"><span class="kaching-bundles__bar-title">' +
      esc(bar.title) + '</span> </div> <div class="kaching-bundles__bar-subtitle">' + esc(bar.subtitle) + '</div></div> <div class="kaching-bundles__bar-pricing"><div class="kaching-bundles__bar-price" data-a11y-label="Price:">' +
      money(pr.unit) + ' <span class="kaching-bundles__bar-price__unit-label">' + esc(S.unitLabel) + '</span></div> <div class="kaching-bundles__bar-full-price" data-a11y-label="Original price:">' + money(pr.full) +
      "</div></div></div></div>" + products + "</div> " + giftsHtml(bar, sel) + "</label> </div>";
  }

  function modalHtml() {
    if (modalSlot == null) return "";
    var rows = CHOOSE.map(function (p, idx) {
      var v = modalPicks[idx] || p.variants.filter(function (x) { return x.available; })[0] || p.variants[0];
      var url = "/products/" + p.handle + "?variant=" + v.id;
      return '<div class="kaching-bundles__choose-product__product" data-index="' + idx + '"><div class="kaching-bundles__choose-product__product-container"><a target="_blank" href="' + esc(url) +
        '" class="kaching-bundles__choose-product__product-image-link"><img class="kaching-bundles__choose-product__product-image" alt="" width="100" height="100" src="' + esc(v.image || p.image) +
        '"></a> <div class="kaching-bundles__choose-product__product-content"><a target="_blank" href="' + esc(url) + '" class="kaching-bundles__choose-product__product-link"><span class="kaching-bundles__choose-product__product-title">' +
        esc(p.title) + '</span></a>  <div class="kaching-bundles__choose-product__product-price-container"><div class="kaching-bundles__choose-product__product-price">' + money(v.price) + "</div> " +
        (v.compareAtPrice && v.compareAtPrice > v.price ? '<div class="kaching-bundles__choose-product__product-compare-at-price">' + money(v.compareAtPrice) + "</div>" : "") +
        '</div>  <div><div class="kaching-bundles__bar-variant-names kaching-bundles__choose-product__product-option-names">' + p.options.map(function (o) { return "<span>" + esc(o.name) + "</span>"; }).join("") +
        '</div> <div class="kaching-bundles__bar-variant"><div class="kaching-bundles__bar-variant__content"> <div class="kaching-bundles__bar-variant-main">' + selectsHtml(p, v, "m" + idx) +
        ' </div></div></div></div></div></div> <span role="button" tabindex="0" class="kaching-bundles__choose-product__product-button">Choose</span></div>';
    }).join("");
    return '<div class="kaching-bundles__choose-product-modal" role="none" style="--kaching-choose-product-overlay-color: rgba(0, 0, 0, 0.5);"><div class="kaching-bundles__choose-product-modal__content"><div class="kaching-bundles__choose-product" style="' +
      MODAL_STYLE + '"><div class="kaching-bundles__choose-product__header"><h2 class="kaching-bundles__choose-product__heading">Choose product</h2> <span role="button" tabindex="0" class="kaching-bundles__choose-product__close"><img alt="Close" src="' +
      CLOSE_IMG + '"></span></div>  <div class="kaching-bundles__choose-product__products">' + rows + "</div></div></div></div>";
  }

  function render() {
    wrapper.innerHTML = '<kaching-bundles-block data-instant-styles="none" deal-block-id="' + esc(S.id) + '"><div class="kaching-bundles"><div class="kaching-bundles__block kaching-bundles__block--loaded" data-deal-block-id="' + esc(S.id) +
      '" style="' + BLOCK_STYLE + '"><div class="kaching-bundles__block-title">' + esc(S.blockTitle) + '</div> <div class="kaching-bundles__bars" style="' + LABEL_STYLE + '">' +
      bars.map(barHtml).join("") + "</div> </div></div></kaching-bundles-block>";
    // the app mounts its "Choose product" modal in its own `.kaching-bundles` container at the end of <body>
    portal.innerHTML = modalHtml();
  }
  var portal = document.createElement("div");
  portal.className = "kaching-bundles";
  document.body.appendChild(portal);

  // ---- variant pickers (slot selects + colour dropdown) ----
  function productFor(slotKey) {
    if (slotKey === "s0") return MAIN;
    if (slotKey.charAt(0) === "s") return slots[Number(slotKey.slice(1))].product;
    return CHOOSE[Number(slotKey.slice(1))];
  }
  function currentFor(slotKey) {
    if (slotKey === "s0") return mainVariant;
    if (slotKey.charAt(0) === "s") return slots[Number(slotKey.slice(1))].variant;
    var idx = Number(slotKey.slice(1));
    var p = CHOOSE[idx];
    return modalPicks[idx] || p.variants.filter(function (x) { return x.available; })[0] || p.variants[0];
  }
  function setOption(slotKey, index, value) {
    var p = productFor(slotKey);
    var opts = currentFor(slotKey).options.slice();
    opts[index] = value;
    var v = p.variants.filter(function (x) { return x.options.join("|") === opts.join("|"); })[0] ||
      p.variants.filter(function (x) { return x.options[index] === value && x.available; })[0];
    if (!v) return;
    if (slotKey === "s0") {
      mainVariant = v;
      syncThemeVariant(v.options);
    } else if (slotKey.charAt(0) === "s") {
      slots[Number(slotKey.slice(1))].variant = v;
    } else {
      modalPicks[Number(slotKey.slice(1))] = v;
    }
    render();
  }
  function slotKeyOf(el) {
    var row = el.closest(".kaching-bundles__choose-product__product");
    if (row) return "m" + row.getAttribute("data-index");
    var slot = el.closest("[data-slot]");
    return slot ? "s" + slot.getAttribute("data-slot") : null;
  }
  function closeDropdown() {
    if (openDropdown) {
      openDropdown.remove();
      openDropdown = null;
    }
  }
  function openColorDropdown(dropdown) {
    closeDropdown();
    var key = slotKeyOf(dropdown);
    var index = Number(dropdown.getAttribute("data-index"));
    var p = productFor(key);
    var value = dropdown.getAttribute("data-value");
    var opt = p.options[index];
    var combo = dropdown.querySelector('[role="combobox"]');
    var rect = combo.getBoundingClientRect();
    var list = document.createElement("div");
    list.className = "kaching-bundles__swatch-dropdown__options";
    list.setAttribute("role", "listbox");
    list.id = combo.getAttribute("aria-controls");
    list.style.left = rect.left + "px";
    list.style.top = rect.bottom + "px";
    list.innerHTML = opt.values.map(function (v, i) {
      var on = v.name === value;
      return '<span role="option" tabindex="-1" class="kaching-bundles__swatch-dropdown__option kaching-bundles-option-value' + (on ? " kaching-bundles__swatch-dropdown__option--focused" : "") +
        '" data-value="' + esc(v.name) + '" id="' + list.id + "-option-" + i + '" aria-selected="' + on + '"><div class="kaching-bundles__swatch" style="' + swatchStyle(v.color, "21.994px") + '"></div> <span>' + esc(v.name) + "</span></span>";
    }).join("");
    list.addEventListener("click", function (e) {
      var o = e.target.closest('[role="option"]');
      if (!o) return;
      e.preventDefault();
      e.stopPropagation();
      closeDropdown();
      setOption(key, index, o.getAttribute("data-value"));
    });
    combo.setAttribute("aria-expanded", "true");
    dropdown.appendChild(list);
    openDropdown = list;
  }

  function onWidgetClick(e) {
    var t = e.target;
    var combo = t.closest('.kaching-bundles__swatch-dropdown [role="combobox"]');
    if (combo) {
      e.preventDefault();
      e.stopPropagation();
      if (openDropdown && combo.parentNode.contains(openDropdown)) closeDropdown();
      else openColorDropdown(combo.parentNode);
      return;
    }
    if (t.closest("select")) return;
    if (t.closest(".kaching-bundles__choose-product__close") || t.classList.contains("kaching-bundles__choose-product-modal")) {
      modalSlot = null;
      render();
      return;
    }
    var chooseRow = t.closest(".kaching-bundles__choose-product__product-button");
    if (chooseRow) {
      var idx = Number(chooseRow.closest(".kaching-bundles__choose-product__product").getAttribute("data-index"));
      slots[modalSlot] = { product: CHOOSE[idx], variant: currentFor("m" + idx) };
      modalSlot = null;
      required = false;
      render();
      return;
    }
    if (t.closest(".kaching-bundles__choose-product-modal")) return;
    var choose = t.closest(".kaching-bundles__collection-product__choose-product-button, .kaching-bundles__collection-product__choose-product-image");
    if (choose) {
      e.preventDefault();
      modalSlot = Number(choose.closest("[data-slot]").getAttribute("data-slot"));
      modalPicks = {};
      render();
      return;
    }
    var remove = t.closest(".kaching-bundles__collection-product__remove-button");
    if (remove) {
      e.preventDefault();
      slots[Number(remove.closest("[data-slot]").getAttribute("data-slot"))] = null;
      render();
      return;
    }
    if (t.closest("a")) return;
    var bar = t.closest(".kaching-bundles__bar");
    if (bar && !t.closest(".kaching-bundles__bar-collection-products")) {
      e.preventDefault();
      if (selectedBar !== bar.getAttribute("data-deal-bar-id")) {
        selectedBar = bar.getAttribute("data-deal-bar-id");
        required = false;
        render();
      }
    }
  }
  wrapper.addEventListener("click", onWidgetClick);
  portal.addEventListener("click", onWidgetClick);
  function onWidgetChange(e) {
    var sel = e.target;
    if (sel.tagName !== "SELECT" || !sel.classList.contains("kaching-bundles-option")) return;
    setOption(slotKeyOf(sel), Number(sel.getAttribute("data-index")), sel.value);
  }
  wrapper.addEventListener("change", onWidgetChange);
  portal.addEventListener("change", onWidgetChange);
  document.addEventListener("click", function (e) {
    if (openDropdown && !e.target.closest(".kaching-bundles__swatch-dropdown")) closeDropdown();
  });

  // the theme's own variant pickers (hidden by Globo) still drive the main slot when changed elsewhere
  var f0 = form();
  if (f0) {
    f0.addEventListener("change", function (e) {
      if (!e.target.matches('[name="id"], select[name^="options["]')) return;
      setTimeout(function () {
        var v = MAIN.variants.filter(function (x) { return x.id === currentVariantId(); })[0];
        if (v && v !== mainVariant) {
          mainVariant = v;
          render();
        }
      }, 0);
    });
  }

  /** Cart lines for the selected deal (Kaching line properties, gifts), or [] when a slot still needs a product. */
  window.__gfcKachingItems = function (f) {
    if (f !== form()) return null;
    var bar = bars.filter(function (b) { return b.id === selectedBar; })[0];
    if (!bar) return null;
    var n = barSize(bar);
    for (var i = 1; i < n; i++) {
      if (!slots[i] && S.collectionBreaks && S.collectionBreaks.requireItemSelectionEnabled) {
        required = true;
        render();
        return [];
      }
    }
    var id = nano();
    var lines = [{ id: mainVariant.id, quantity: 1, properties: { __kaching_bundles: JSON.stringify({ deal: S.nanoId, pp: MAIN.id, main: true, v: S.versionId, id: id, bid: bar.id }) } }];
    for (var j = 1; j < n; j++) {
      lines.push({ id: slots[j].variant.id, quantity: 1, properties: { __kaching_bundles: JSON.stringify({ id: id, deal: S.nanoId, v: S.versionId, collectionBreaksProduct: true }) } });
    }
    (bar.freeGifts || []).forEach(function (g) {
      var p = K.gifts[g.productGID];
      if (!p) return;
      var vid = g.variantGIDs && g.variantGIDs.length ? Number(String(g.variantGIDs[0]).split("/").pop()) : p.variants[0].id;
      lines.push({ id: vid, quantity: g.quantity || 1, properties: { __kaching_bundles: JSON.stringify({ id: id, deal: S.nanoId, v: S.versionId, gift: g.id }) } });
    });
    // Shopify puts each added line on top: send them reversed so the cart lists the main product first
    return lines.reverse();
  };

  render();
  if (globo) globo.render();
})();
