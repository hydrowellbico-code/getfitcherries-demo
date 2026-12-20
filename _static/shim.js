/*
 * GitHub Pages build only (injected first in <head> by static-export/export.mjs).
 *
 * The Next.js app answers the Shopify storefront endpoints the original theme calls (src/app/api/*, src/proxy.ts).
 * A static host has no server, so this shim plays that backend in the browser:
 *   - root-relative URLs ("/cdn/…", "/products/x.js") are moved under the repository base path;
 *   - Shopify AJAX cart (/cart.js, /cart/add|change|update|clear.js) runs on localStorage, with the same
 *     cart JSON (Kaching deals, AMP reward tiers) as src/lib/cart.ts — ported here;
 *   - Section Rendering API (?section_id= / ?sections=) is answered from pre-rendered fragments (_static/)
 *     or from the section of the static page;
 *   - checkout, payment buttons, account and newsletter/contact forms are disabled (nothing is sent anywhere).
 */
(function () {
  "use strict";
  if (window.__gfcStatic) return;
  window.__gfcStatic = true;

  var BASE = "/getfitcherries-demo"; // replaced at export, e.g. "/getfitcherries-demo"
  var S = BASE + "/_static";
  var origin = location.origin;
  var nativeFetch = window.fetch.bind(window);
  window._originalFetch = undefined;

  function paymentDisabled() {
    window.alert("Démo portfolio : paiement désactivé.");
  }
  window.paymentDisabled = paymentDisabled;

  // ---------- URL helpers ----------
  function toUrl(u) {
    try {
      return new URL(String(u), location.href);
    } catch (e) {
      return null;
    }
  }
  /** Path inside the store (base path stripped), or null for other origins. */
  function storePath(url) {
    if (!url || url.origin !== origin) return null;
    var p = url.pathname;
    if (p === BASE || p.indexOf(BASE + "/") === 0) p = p.slice(BASE.length) || "/";
    return p;
  }
  function based(url) {
    var p = url.pathname;
    if (p === BASE || p.indexOf(BASE + "/") === 0) return url.href;
    return origin + BASE + p + url.search + url.hash;
  }

  // ---------- tiny hash (Shopify line keys / discount keys only need stable hex) ----------
  function hex32(str) {
    var out = "";
    for (var seed = 0; seed < 4; seed++) {
      var h = 0x811c9dc5 ^ (seed * 0x9e3779b1);
      for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      out += ("00000000" + (h >>> 0).toString(16)).slice(-8);
    }
    return out;
  }
  function newToken() {
    var s = "";
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    for (var i = 0; i < 16; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  // ---------- catalogue (per-product files written at export) ----------
  var variantIndex = null;
  var productFiles = {};
  function loadIndex() {
    if (!variantIndex) variantIndex = nativeFetch(S + "/v/index.json").then(function (r) { return r.json(); });
    return variantIndex;
  }
  function loadProduct(handle) {
    if (!productFiles[handle]) {
      productFiles[handle] = nativeFetch(S + "/v/" + encodeURIComponent(handle) + ".json").then(function (r) {
        if (!r.ok) throw new Error("missing");
        return r.json();
      });
    }
    return productFiles[handle];
  }
  /** Variant id -> { product, variant } (product file: {id, handle, title, vendor, type, options, desc, variants}). */
  function findVariant(id) {
    return loadIndex().then(function (idx) {
      var handle = idx[String(id)];
      if (!handle) return null;
      return loadProduct(handle).then(function (p) {
        for (var i = 0; i < p.variants.length; i++) if (p.variants[i].id === Number(id)) return { product: p, variant: p.variants[i] };
        return null;
      });
    });
  }

  // ---------- stored cart (port of src/lib/cart.ts; line snapshot `d` = product + variant data) ----------
  var KEY = "gfc_static_cart";
  function emptyCart() {
    return { t: newToken(), n: "", a: {}, l: [] };
  }
  function readCart() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || "null");
      if (c && Array.isArray(c.l)) return c;
    } catch (e) {}
    return emptyCart();
  }
  function saveCart(c) {
    try {
      localStorage.setItem(KEY, JSON.stringify(c));
    } catch (e) {}
  }
  function cleanProps(props) {
    if (!props || typeof props !== "object") return undefined;
    var out = {};
    var n = 0;
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v == null || v === "") return;
      out[k] = typeof v === "string" ? v : JSON.stringify(v);
      n++;
    });
    return n ? out : undefined;
  }
  function lineKey(l) {
    return l.v + ":" + l.h;
  }
  function CartError(status, description) {
    this.status = status;
    this.description = description;
  }

  function addItems(cart, items) {
    var keys = [];
    return items.reduce(function (chain, item) {
      return chain.then(function () {
        var id = Number(item.id);
        return findVariant(id).then(function (found) {
          if (!found) throw new CartError(404, "Cannot find variant");
          if (!found.variant.available) throw new CartError(422, "The product '" + found.product.title + "' is already sold out.");
          var qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
          var p = cleanProps(item.properties);
          var h = hex32(JSON.stringify(p || {}));
          var existing = null;
          for (var i = 0; i < cart.l.length; i++) if (cart.l[i].v === id && cart.l[i].h === h) existing = cart.l[i];
          if (existing) {
            existing.q += qty;
            keys.push(lineKey(existing));
          } else {
            var line = { v: id, q: qty, h: h, d: snapshot(found) };
            if (p) line.p = p;
            cart.l.unshift(line);
            keys.push(lineKey(line));
          }
        });
      });
    }, Promise.resolve()).then(function () {
      return keys;
    });
  }
  function snapshot(found) {
    var p = found.product;
    return { product: { id: p.id, handle: p.handle, title: p.title, vendor: p.vendor, type: p.type, options: p.options, desc: p.desc }, variant: found.variant };
  }
  function findLine(cart, ref) {
    if (ref.line != null && ref.line !== "") return cart.l[Number(ref.line) - 1];
    var id = String(ref.id == null ? "" : ref.id);
    for (var i = 0; i < cart.l.length; i++) {
      if (id.indexOf(":") >= 0 ? lineKey(cart.l[i]) === id : String(cart.l[i].v) === id) return cart.l[i];
    }
    return undefined;
  }
  function setQuantity(cart, line, quantity) {
    var q = Math.max(0, Math.floor(quantity));
    if (q === 0) cart.l = cart.l.filter(function (l) { return l !== line; });
    else line.q = q;
  }
  function updateQuantities(cart, updates) {
    if (Array.isArray(updates)) {
      var lines = cart.l.slice();
      updates.forEach(function (q, i) {
        if (lines[i]) setQuantity(cart, lines[i], Number(q));
      });
      return Promise.resolve();
    }
    if (updates && typeof updates === "object") {
      return Object.keys(updates).reduce(function (chain, ref) {
        return chain.then(function () {
          var q = Number(updates[ref]);
          var line = findLine(cart, { id: ref });
          if (line) setQuantity(cart, line, q);
          else if (q > 0) return addItems(cart, [{ id: Number(ref), quantity: q }]).catch(function () {});
        });
      }, Promise.resolve());
    }
    return Promise.resolve();
  }

  // discounts (same tables as src/lib/cart.ts, default market NL/EUR)
  var KACHING_DEALS = {
    "7d232164-3859-4941-b9a7-752342f39173": { title: "Buy 2 Get 2 Free", paid: 2, free: 2 },
    "a753df43-b852-4474-9743-8bbf2a5dba0d": { title: "Buy 3 Get 3 Free", paid: 3, free: 3 },
  };
  var KACHING_PERCENT = { XqQC: { title: "2-Pack", percent: 30, quantity: 2 } };
  var TIERS = [10128, 18414];
  function kachingOf(l) {
    var raw = l.p && l.p.__kaching_bundles;
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  function appKey(seed) {
    var h = hex32(seed);
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20, 32);
  }
  function application(seed, title, value, method, createdAt) {
    return {
      type: "", key: appKey(seed), title: title, description: null, value: value.toFixed(1), created_at: createdAt,
      value_type: "percentage", allocation_method: method, target_selection: method === "each" ? "entitled" : "all",
      target_type: "line_item", total_allocated_amount: 0,
    };
  }

  function cartJson(cart) {
    var createdAt = new Date().toISOString();
    var lines = cart.l.filter(function (l) { return l.d && l.q > 0; }).map(function (l) {
      return { l: l, product: l.d.product, variant: l.d.variant, price: l.d.variant.price, allocations: [] };
    });
    var groups = {};
    var percentGroups = {};
    lines.forEach(function (line) {
      var k = kachingOf(line.l);
      if (k && k.v) (groups[k.v] = groups[k.v] || []).push(line);
      if (k && k.bid && KACHING_PERCENT[k.bid]) {
        var gk = k.bid + ":" + line.product.id;
        (percentGroups[gk] = percentGroups[gk] || []).push(line);
      }
    });
    Object.keys(percentGroups).forEach(function (gk) {
      var group = percentGroups[gk];
      var deal = KACHING_PERCENT[gk.split(":")[0]];
      if (group.reduce(function (s, x) { return s + x.l.q; }, 0) < deal.quantity) return;
      var app = application("pct:" + gk + ":" + cart.t, deal.title, deal.percent, "each", createdAt);
      group.forEach(function (x) {
        var amount = Math.round((x.price * deal.percent) / 100) * x.l.q;
        x.allocations.push({ amount: amount, application: app, cartLevel: false });
        app.total_allocated_amount += amount;
      });
    });
    Object.keys(groups).forEach(function (v) {
      var group = groups[v];
      var main = group.map(function (x) { return kachingOf(x.l); }).filter(function (k) { return k && k.bid && KACHING_DEALS[k.bid]; })[0];
      var deal = main ? KACHING_DEALS[main.bid] : null;
      if (!deal) return;
      var units = [];
      group.forEach(function (x) {
        if (kachingOf(x.l).gift) return;
        for (var i = 0; i < x.l.q; i++) units.push(x);
      });
      if (units.length < deal.paid + deal.free) return;
      var freeUnits = units.slice().sort(function (a, b) { return a.price - b.price; }).slice(0, deal.free);
      var bras = application(v + ":bras", deal.title, 100, "each", createdAt);
      freeUnits.forEach(function (unit) {
        var existing = unit.allocations.filter(function (a) { return a.application === bras; })[0];
        if (existing) existing.amount += unit.price;
        else unit.allocations.push({ amount: unit.price, application: bras, cartLevel: false });
        bras.total_allocated_amount += unit.price;
      });
      group.forEach(function (gift) {
        if (!kachingOf(gift.l).gift) return;
        var app = application(v + ":gift:" + gift.l.v, deal.title, 100, "each", createdAt);
        var amount = gift.price * gift.l.q;
        app.total_allocated_amount = amount;
        gift.allocations.push({ amount: amount, application: app, cartLevel: false });
      });
    });

    function lineLevel(x) {
      return x.allocations.reduce(function (s, a) { return s + a.amount; }, 0);
    }
    var itemsSubtotal = lines.reduce(function (s, x) { return s + x.price * x.l.q - lineLevel(x); }, 0);
    var cartApps = [];
    [{ threshold: TIERS[0], title: "5% OFF", percent: 5 }, { threshold: TIERS[1], title: "10% OFF", percent: 10 }]
      .filter(function (t) { return itemsSubtotal >= t.threshold; })
      .forEach(function (t) {
        var app = application("tier:" + t.title + ":" + cart.t, t.title, t.percent, "across", createdAt);
        var total = Math.round((itemsSubtotal * t.percent) / 100);
        var eligible = lines.filter(function (x) { return x.price * x.l.q - lineLevel(x) > 0; });
        var left = total;
        eligible.forEach(function (x, i) {
          var base = x.price * x.l.q - lineLevel(x);
          var amount = i === eligible.length - 1 ? left : Math.round((base * total) / itemsSubtotal);
          left -= amount;
          x.allocations.push({ amount: amount, application: app, cartLevel: true });
        });
        app.total_allocated_amount = total;
        cartApps.push(app);
      });

    var items = lines.map(function (x) {
      var l = x.l, product = x.product, variant = x.variant, price = x.price, allocations = x.allocations;
      var img = variant.image;
      var lineDiscount = allocations.filter(function (a) { return !a.cartLevel; }).reduce(function (s, a) { return s + a.amount; }, 0);
      var allDiscount = allocations.reduce(function (s, a) { return s + a.amount; }, 0);
      var finalLine = price * l.q - lineDiscount;
      var finalPrice = Math.round(finalLine / l.q);
      var defaultOnly = variant.title === "Default Title";
      return {
        id: variant.id, properties: l.p || {}, quantity: l.q, variant_id: variant.id, key: lineKey(l),
        title: defaultOnly ? product.title : product.title + " - " + variant.title,
        price: price, original_price: price, presentment_price: price / 100, discounted_price: finalPrice,
        line_price: finalLine, original_line_price: price * l.q, total_discount: allDiscount,
        discounts: allocations.map(function (a) { return { amount: a.amount, title: a.application.title }; }),
        sku: variant.sku, grams: 0, vendor: product.vendor, taxable: false, product_id: product.id,
        product_has_only_default_variant: defaultOnly, gift_card: product.handle === "gift-card",
        final_price: finalPrice, final_line_price: finalLine,
        url: "/products/" + product.handle + "?variant=" + variant.id,
        featured_image: img ? { aspect_ratio: +(img.width / img.height).toFixed(3), alt: img.alt, height: img.height, url: img.src, width: img.width } : null,
        image: img ? img.src : null, handle: product.handle, requires_shipping: true, product_type: product.type,
        product_title: product.title, product_description: product.desc, variant_title: defaultOnly ? null : variant.title,
        variant_options: variant.options,
        options_with_values: product.options.map(function (o, i) { return { name: o, value: variant.options[i] }; }),
        line_level_discount_allocations: allocations.filter(function (a) { return !a.cartLevel; }).map(function (a) {
          return { amount: a.amount, discount_application: a.application };
        }),
        line_level_total_discount: lineDiscount, quantity_rule: { min: 1, max: null, increment: 1 }, has_components: false,
      };
    });
    var original = items.reduce(function (s, i) { return s + i.original_line_price; }, 0);
    var cartLevelTotal = cartApps.reduce(function (s, a) { return s + a.total_allocated_amount; }, 0);
    var total = itemsSubtotal - cartLevelTotal;
    return {
      token: cart.t, note: cart.n, attributes: cart.a, original_total_price: original, total_price: total,
      total_discount: original - total, total_weight: 0, item_count: items.reduce(function (s, i) { return s + i.quantity; }, 0),
      items: items, requires_shipping: items.length > 0, currency: "EUR", items_subtotal_price: itemsSubtotal,
      cart_level_discount_applications: cartApps, discount_codes: [],
    };
  }

  // ---------- request bodies (JSON, urlencoded bracket notation, FormData) ----------
  function setDeep(target, key, value) {
    var parts = key.replace(/\]/g, "").split("[");
    var obj = target;
    parts.forEach(function (part, i) {
      var last = i === parts.length - 1;
      var k = part === "" && Array.isArray(obj) ? String(obj.length) : part;
      if (last) {
        if (Array.isArray(obj) && part === "") obj.push(value);
        else obj[k] = value;
        return;
      }
      var nextIsArray = parts[i + 1] === "" || /^\d+$/.test(parts[i + 1]);
      if (obj[k] == null) obj[k] = nextIsArray ? [] : {};
      obj = obj[k];
    });
  }
  function fromEntries(entries) {
    var body = {};
    entries.forEach(function (e) {
      if (typeof e[1] === "string") setDeep(body, e[0], e[1]);
    });
    return body;
  }
  function parseBody(url, body) {
    var query = fromEntries(Array.from(url.searchParams.entries()));
    var parsed = {};
    try {
      if (body == null) parsed = {};
      else if (typeof FormData !== "undefined" && body instanceof FormData) parsed = fromEntries(Array.from(body.entries()));
      else if (body instanceof URLSearchParams) parsed = fromEntries(Array.from(body.entries()));
      else if (typeof body === "string") {
        parsed = body.trim().charAt(0) === "{" ? JSON.parse(body) : fromEntries(Array.from(new URLSearchParams(body).entries()));
      } else if (typeof body === "object") parsed = body;
    } catch (e) {
      parsed = {};
    }
    return Object.assign(query, parsed);
  }
  function toItems(body) {
    var raw = body.items;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === "object") return Object.keys(raw).map(function (k) { return raw[k]; });
    return [{ id: Number(body.id), quantity: Number(body.quantity == null ? 1 : body.quantity), properties: body.properties }];
  }
  function applyAttributes(cart, body) {
    if (body.attributes && typeof body.attributes === "object") {
      Object.keys(body.attributes).forEach(function (k) {
        var v = body.attributes[k];
        if (v == null || v === "") delete cart.a[k];
        else cart.a[k] = String(v);
      });
    }
    if (typeof body.note === "string") cart.n = body.note;
  }

  // ---------- Section Rendering API ----------
  var pageCache = {};
  function staticPage(path) {
    var p = path.replace(/\/+$/, "");
    var url = BASE + p + "/";
    if (!pageCache[url]) {
      pageCache[url] = nativeFetch(url).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
        return new DOMParser().parseFromString(html, "text/html");
      });
    }
    return pageCache[url];
  }
  var indexes = {};
  function staticIndex(name) {
    if (!indexes[name]) {
      indexes[name] = nativeFetch(S + "/" + name + "/index.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    }
    return indexes[name];
  }
  function text(path) {
    return nativeFetch(path).then(function (r) { return r.ok ? r.text() : null; });
  }
  function emptySection(id) {
    return '<div id="shopify-section-' + id + '" class="shopify-section"></div>';
  }
  /** Section markup for `<path>?section_id=<id>&…`: pre-rendered answer when exported, else the static page's section. */
  function renderSection(path, id, params) {
    var p = path.replace(/\/+$/, "") || "/";
    if (id === "store-availability" || id === "purchase-confirmation-popup-item") return Promise.resolve(emptySection(id));
    if (p === "/recommendations/products") {
      var pid = (params.get("product_id") || "").replace(/\D/g, "");
      return text(S + "/reco/" + pid + ".html").then(function (html) {
        return html && html.indexOf('id="shopify-section-' + id + '"') >= 0 ? html : emptySection(id);
      });
    }
    if (id === "recently-viewed-product-item") {
      var m = p.match(/\/products\/([^/?#]+)/);
      return m ? text(S + "/rv/" + m[1] + ".html") : Promise.resolve(null);
    }
    if (p.indexOf("/search/suggest") === 0) {
      return staticIndex("ps").then(function (idx) {
        var q = (params.get("q") || "").toLowerCase().trim();
        var words = Object.keys(idx);
        var pick = idx[q] ? q : words.filter(function (w) { return w.indexOf(q) === 0; }).sort(function (a, b) { return a.length - b.length; })[0];
        if (!pick) pick = words.filter(function (w) { return q.indexOf(w) === 0; }).sort(function (a, b) { return b.length - a.length; })[0];
        return text(S + "/ps/" + (pick ? idx[pick] : idx.__none__) + ".html");
      });
    }
    var rest = new URLSearchParams();
    Array.from(params.entries()).sort().forEach(function (e) {
      if (e[1] !== "" && e[0] !== "section_id" && e[0] !== "sections" && e[0] !== "_" && e[0] !== "variant") rest.append(e[0], e[1]);
    });
    var key = p + "?" + rest.toString();
    return staticIndex("grid").then(function (idx) {
      var file = rest.toString() ? idx[key] : null;
      var doc = file ? text(S + "/grid/" + file + ".html").then(function (h) { return new DOMParser().parseFromString(h || "", "text/html"); }) : staticPage(p);
      return doc.then(function (d) {
        var el = d.getElementById("shopify-section-" + id);
        if (!el) {
          var type = id.split("__")[1];
          if (type) el = d.querySelector('[id$="__' + type + '"].shopify-section');
        }
        return el ? el.outerHTML : null;
      });
    });
  }
  function sectionsJson(path, ids, params) {
    var out = {};
    return Promise.all(ids.map(function (id) {
      return renderSection(path, id, params).then(function (h) { out[id] = h; });
    })).then(function () {
      return out;
    });
  }

  // ---------- virtual endpoints ----------
  function json(data, status) {
    return { status: status || 200, type: "application/json; charset=utf-8", body: JSON.stringify(data) };
  }
  function html(s) {
    return s == null ? { status: 404, type: "text/html", body: "" } : { status: 200, type: "text/html; charset=utf-8", body: s };
  }
  function errorJson(e) {
    var status = e instanceof CartError ? e.status : 422;
    return json({ status: status, message: "Cart Error", description: e && e.description ? e.description : "Cart Error" }, status === 404 ? 404 : 422);
  }
  function withSections(payload, body) {
    var raw = body.sections;
    var ids = (Array.isArray(raw) ? raw.map(String) : typeof raw === "string" ? raw.split(",") : []).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!ids.length) return Promise.resolve(payload);
    var u = toUrl(typeof body.sections_url === "string" ? body.sections_url : location.href);
    return sectionsJson(storePath(u) || "/", ids, u.searchParams).then(function (sections) {
      payload.sections = sections;
      return payload;
    });
  }

  function cartAction(action, url, rawBody) {
    var cart = readCart();
    var body = parseBody(url, rawBody);
    var done = function (payload) {
      saveCart(cart);
      return withSections(payload, body).then(function (p) { return json(p); });
    };
    try {
      switch (action) {
        case "get":
          return Promise.resolve(json(cartJson(cart)));
        case "add":
          return addItems(cart, toItems(body)).then(function (keys) {
            var all = cartJson(cart).items;
            var added = keys.map(function (k) { return all.filter(function (i) { return i.key === k; })[0]; }).filter(Boolean);
            saveCart(cart);
            var single = !Array.isArray(body.items) && !(body.items && typeof body.items === "object");
            return withSections(single ? added[0] || {} : { items: added }, body).then(function (p) { return json(p); });
          }, errorJson);
        case "change": {
          var line = findLine(cart, body);
          if (!line) return Promise.resolve(json({ status: 400, message: "Cart Error", description: "Cannot find variant" }, 400));
          if (body.quantity != null) setQuantity(cart, line, Number(body.quantity));
          if (body.properties && typeof body.properties === "object") line.p = cleanProps(body.properties);
          applyAttributes(cart, body);
          return done(cartJson(cart));
        }
        case "update":
          return updateQuantities(cart, body.updates).then(function () {
            applyAttributes(cart, body);
            return done(cartJson(cart));
          });
        case "clear":
          cart.l = [];
          return done(cartJson(cart));
      }
    } catch (e) {
      return Promise.resolve(errorJson(e));
    }
    return Promise.resolve(json({}, 404));
  }

  /** Answer for a virtual endpoint, or null when the request is a plain static file. */
  function route(method, url, body) {
    var p = storePath(url);
    if (p == null) return null;
    if (p === "/cart.js" || p === "/cart.json") return cartAction("get", url, body);
    var ca = p.match(/^\/cart\/(add|change|update|clear)(?:\.js|\.json)?\/?$/);
    if (ca) return cartAction(ca[1], url, body);
    if (/^\/a\/mushdesk_orbe\/api\/v1\/([a-z_-]+)\/?$/.test(p)) {
      var kind = p.match(/v1\/([a-z_-]+)/)[1];
      return text(S + "/orbe/" + kind + ".json").then(function (t) { return t ? { status: 200, type: "application/json", body: t } : json({}, 404); });
    }
    if (p === "/browsing_context_suggestions.json") return text(S + "/browsing_context_suggestions.json").then(function (t) { return { status: 200, type: "application/json", body: t || "{}" }; });
    if (p === "/api/visitor-country") return text(S + "/visitor-country.json").then(function (t) { return { status: 200, type: "application/json", body: t || "{}" }; });
    if (p.indexOf("/search/suggest.json") === 0) return Promise.resolve(json({ resources: { results: { products: [], collections: [], pages: [], articles: [], queries: [] } } }));
    var sid = url.searchParams.get("section_id");
    if (sid) return renderSection(p, sid, url.searchParams).then(html);
    var many = url.searchParams.get("sections");
    if (many != null) return sectionsJson(p, many.split(",").map(function (s) { return s.trim(); }).filter(Boolean), url.searchParams).then(function (o) { return json(o); });
    if (p === "/recommendations/products") return Promise.resolve(html(""));
    return null;
  }

  // ---------- fetch ----------
  window.fetch = function (input, init) {
    var raw = typeof input === "string" ? input : input instanceof URL ? input.href : input && input.url;
    var url = toUrl(raw);
    // theme vendor analytics (stats.fluorescent.co): not sent from the demo
    if (url && /(^|\.)fluorescent\.co$/.test(url.hostname)) return Promise.resolve(new Response(null, { status: 204 }));
    if (!url || url.origin !== origin) return nativeFetch(input, init);
    var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
    var answer = route(method, url, init && init.body);
    if (answer) {
      return answer.then(function (a) {
        return new Response(a.body, { status: a.status, headers: { "Content-Type": a.type } });
      });
    }
    var target = based(url);
    if (target === url.href) return nativeFetch(input, init);
    return nativeFetch(typeof input === "string" || input instanceof URL ? target : new Request(target, input), init);
  };

  // ---------- XMLHttpRequest ----------
  var XHR = window.XMLHttpRequest.prototype;
  var open = XHR.open;
  var send = XHR.send;
  var setHeader = XHR.setRequestHeader;
  XHR.open = function (method, u) {
    var url = toUrl(u);
    this.__gfc = null;
    if (url && url.origin === origin) {
      this.__gfc = { method: String(method).toUpperCase(), url: url };
      arguments[1] = based(url);
    }
    return open.apply(this, arguments);
  };
  XHR.setRequestHeader = function () {
    if (this.__gfcVirtual) return;
    return setHeader.apply(this, arguments);
  };
  XHR.send = function (body) {
    var info = this.__gfc;
    var answer = info ? route(info.method, info.url, body) : null;
    if (!answer) return send.apply(this, arguments);
    var xhr = this;
    answer.then(function (a) {
      var responseType = xhr.responseType;
      var value = a.body;
      if (responseType === "json") {
        try { value = JSON.parse(a.body); } catch (e) { value = null; }
      } else if (responseType === "document") {
        value = new DOMParser().parseFromString(a.body, "text/html");
      }
      var define = function (k, v) { Object.defineProperty(xhr, k, { configurable: true, get: function () { return v; } }); };
      define("readyState", 4);
      define("status", a.status);
      define("statusText", a.status === 200 ? "OK" : "Error");
      define("responseText", a.body);
      define("response", value);
      define("responseURL", info.url.href);
      xhr.getAllResponseHeaders = function () { return "content-type: " + a.type + "\r\n"; };
      xhr.getResponseHeader = function (n) { return /content-type/i.test(n) ? a.type : null; };
      ["readystatechange", "load", "loadend"].forEach(function (t) {
        var ev = new Event(t);
        if (typeof xhr["on" + t] === "function") xhr["on" + t](ev);
        xhr.dispatchEvent(ev);
      });
    });
  };

  // ---------- root-relative URLs added by scripts (cart drawer images, product cards…) ----------
  function fixAttr(el, name) {
    var v = el.getAttribute(name);
    if (!v) return;
    var fixed = v.replace(/(^|,\s*)\/(?!\/)/g, function (m, a) { return a + BASE + "/"; }).split(BASE + BASE + "/").join(BASE + "/");
    if (fixed !== v) el.setAttribute(name, fixed);
  }
  function fixTree(node) {
    if (!node || node.nodeType !== 1) return;
    var list = [node].concat(Array.prototype.slice.call(node.querySelectorAll("img,source,video,a[href],link[href]")));
    list.forEach(function (el) {
      var tag = el.tagName;
      if (tag === "IMG" || tag === "SOURCE" || tag === "VIDEO") {
        fixAttr(el, "src");
        if (el.hasAttribute("srcset")) fixAttr(el, "srcset");
        if (el.hasAttribute("poster")) fixAttr(el, "poster");
      } else if (tag === "A" || tag === "LINK") {
        var h = el.getAttribute("href");
        if (h && h.charAt(0) === "/" && h.charAt(1) !== "/" && h.indexOf(BASE + "/") !== 0 && h !== BASE) el.setAttribute("href", BASE + h);
      }
    });
  }
  new MutationObserver(function (records) {
    records.forEach(function (r) {
      if (r.type === "attributes") fixTree(r.target);
      else Array.prototype.forEach.call(r.addedNodes, fixTree);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "srcset", "href", "poster"] });

  // ---------- links, forms, payment ----------
  function fixAnchor(a) {
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) !== "/" || href.charAt(1) === "/") return;
    if (href === BASE || href.indexOf(BASE + "/") === 0) return;
    a.setAttribute("href", BASE + href);
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest(".amp-cart__footer-checkout-button, [name='checkout'], .gfc-wallet, shopify-accelerated-checkout, shopify-accelerated-checkout-cart, .shopify-payment-button, a[href*='/checkout']")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      paymentDisabled();
      return;
    }
    var a = t.closest("a[href]");
    if (a) fixAnchor(a);
  }, true);
  document.addEventListener("submit", function (e) {
    var form = e.target;
    var url = toUrl(form.getAttribute("action") || location.href);
    var p = storePath(url) || "";
    var method = (form.getAttribute("method") || "get").toLowerCase();
    if (p === "/cart" && method === "post") {
      e.preventDefault();
      paymentDisabled();
      return;
    }
    if (/^\/cart\/add/.test(p)) {
      // product form without the theme's AJAX handler: add locally, then open the drawer
      e.preventDefault();
      cartAction("add", url, new FormData(form)).then(function () {
        if (window.AMP_API && window.AMP_API.OPEN_CART) window.AMP_API.OPEN_CART();
      });
      return;
    }
    if (p === "/contact") {
      e.preventDefault();
      var type = (form.querySelector("[name='form_type']") || {}).value;
      var email = ((form.querySelector("[name='contact[email]']") || {}).value || "").trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      var target = new URL(location.href);
      target.search = "";
      target.searchParams.set(type === "customer" ? (ok ? "customer_posted" : "customer_error") : ok ? "contact_posted" : "contact_error", "true");
      target.hash = type === "customer" ? "footer-subscribe" : "";
      location.assign(target.href);
      return;
    }
    if (p === "/localization") {
      e.preventDefault();
      var cc = ((form.querySelector("[name='country_code']") || {}).value || "NL").toUpperCase();
      var close = document.querySelector(".md-modal-closeButton");
      if (close && close.offsetParent) close.click();
      if (cc !== "NL") window.alert("Démo portfolio : seule la boutique Pays-Bas (EUR) est disponible.");
      return;
    }
    if (p.indexOf("/account") === 0) {
      e.preventDefault();
      window.alert("Démo portfolio : les comptes clients sont désactivés.");
      return;
    }
    if (method === "get" && url && url.origin === origin && storePath(url) === url.pathname) {
      form.setAttribute("action", BASE + url.pathname);
    }
  }, true);
})();
