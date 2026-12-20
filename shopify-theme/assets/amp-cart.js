/*
 * Cart drawer with the AMP look (sections/amp-cart.liquid) - static rebuild of the live store's AMP cart.
 * - opens on the header cart icon and after every successful /cart/add (fetch or XHR, from any script)
 * - quantity selector / remove -> /cart/change.js, upsell ADD -> /cart/add.js
 * - re-renders itself through the Section Rendering API and updates every [data-js-cart-count]
 * - exposes window.AMP_API.OPEN_CART / CLOSE_CART / REFRESH (used by the theme's "Upsells Edits" snippet)
 */
(function () {
  if (window.AMP_API && window.AMP_API.__static) return;

  var root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  var nativeFetch = window.fetch.bind(window);
  var isOpen = false;
  var busy = false;

  function host() { return document.querySelector('[data-amp-cart]'); }
  function drawer() { var h = host(); return h && h.querySelector('[data-amp-cart-root]'); }

  function lockScroll(lock) {
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  function open() {
    var d = drawer();
    if (!d) { window.location.href = root + 'cart'; return; }
    d.classList.add('amp-cart--open');
    isOpen = true;
    lockScroll(true);
    if (typeof window.AMP_CART_OPENED === 'function') {
      try { window.AMP_CART_OPENED(); } catch (e) { /* theme hook */ }
    }
  }

  function close() {
    var d = drawer();
    if (d) d.classList.remove('amp-cart--open');
    isOpen = false;
    lockScroll(false);
  }

  function updateCounts(count) {
    document.querySelectorAll('[data-js-cart-count]').forEach(function (el) { el.textContent = count; });
  }

  function refresh() {
    var h = host();
    if (!h) return Promise.resolve();
    var id = h.getAttribute('data-section-id');
    return nativeFetch(root + '?sections=' + encodeURIComponent(id), { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var html = json && json[id];
        if (!html) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var fresh = doc.querySelector('[data-amp-cart]');
        if (!fresh) return;
        var current = host();
        current.innerHTML = fresh.innerHTML;
        current.setAttribute('data-item-count', fresh.getAttribute('data-item-count'));
        if (isOpen) {
          var d = drawer();
          d.classList.add('amp-cart--open');
        }
        var count = parseInt(fresh.getAttribute('data-item-count') || '0', 10);
        updateCounts(count);
        if (typeof window.AMP_CART_UPDATED === 'function') {
          try { window.AMP_CART_UPDATED({ item_count: count }); } catch (e) { /* theme hook */ }
        }
      });
  }

  function post(url, body) {
    return nativeFetch(root + url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); });
  }

  function change(key, quantity) {
    if (busy) return;
    busy = true;
    var line = document.querySelector('[data-amp-line="' + key + '"]');
    if (line) line.style.opacity = '0.5';
    post('cart/change.js', { id: key, quantity: Math.max(0, quantity) })
      .then(refresh)
      .finally(function () { busy = false; });
  }

  // ---- interactions (delegated, survive re-renders) ----
  document.addEventListener('click', function (event) {
    var t = event.target;
    if (!(t instanceof Element)) return;

    // header cart icon (desktop + mobile): open the drawer instead of Stiletto's quick cart / the cart page
    var icon = t.closest('[data-js-cart-icon="cart"], .headerCartTrigger');
    if (icon && host()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      open();
      return;
    }
    if (!t.closest('[data-amp-cart]')) return;

    if (t.closest('[data-amp-cart-close]')) { event.preventDefault(); close(); return; }

    var line = t.closest('[data-amp-line]');
    if (line) {
      var key = line.getAttribute('data-amp-line');
      var qty = parseInt(line.getAttribute('data-quantity'), 10) || 0;
      if (t.closest('[data-amp-minus]')) { event.preventDefault(); change(key, qty - 1); return; }
      if (t.closest('[data-amp-plus]')) { event.preventDefault(); change(key, qty + 1); return; }
      if (t.closest('[data-amp-remove]')) { event.preventDefault(); change(key, 0); return; }
    }

    var add = t.closest('[data-amp-upsell-add]');
    if (add) {
      event.preventDefault();
      if (busy) return;
      busy = true;
      add.style.opacity = '0.5';
      post('cart/add.js', { items: [{ id: parseInt(add.getAttribute('data-amp-upsell-add'), 10), quantity: 1 }] })
        .then(refresh)
        .finally(function () { busy = false; });
      return;
    }

    if (t.closest('[data-amp-checkout]')) {
      event.preventDefault();
      window.location.href = root + 'checkout';
    }
  }, true);

  document.addEventListener('change', function (event) {
    var input = event.target;
    if (!(input instanceof Element) || !input.matches('[data-amp-qty]')) return;
    var line = input.closest('[data-amp-line]');
    if (line) change(line.getAttribute('data-amp-line'), parseInt(input.value, 10) || 0);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen) close();
    if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof Element && event.target.matches('[data-amp-remove]')) {
      event.preventDefault();
      event.target.click();
    }
  });

  // ---- open after every add to cart, refresh after every cart change (any script) ----
  function cartAction(url) {
    var path = String(url || '');
    if (/\/cart\/add(\.js)?(\?|$)/.test(path)) return 'add';
    if (/\/cart\/(change|update|clear)(\.js)?(\?|$)/.test(path)) return 'change';
    return null;
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url);
    var action = cartAction(url);
    var request = nativeFetch(input, init);
    if (!action) return request;
    return request.then(function (response) {
      if (response.ok) {
        refresh().then(function () { if (action === 'add') open(); });
      }
      return response;
    });
  };

  var nativeOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    var action = cartAction(url);
    if (action) {
      this.addEventListener('load', function () {
        if (this.status >= 200 && this.status < 300) {
          refresh().then(function () { if (action === 'add') open(); });
        }
      });
    }
    return nativeOpen.apply(this, arguments);
  };

  window.addEventListener('pageshow', function (event) { if (event.persisted) refresh(); });
  if (/#cart-open$/.test(window.location.hash)) document.addEventListener('DOMContentLoaded', open);

  // product forms posting to /cart/add (no Stiletto quick cart in this theme): add through Ajax so the drawer opens
  // instead of navigating to /cart. Deal forms handled by kaching-deal.js stop the event before it bubbles here.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (event.defaultPrevented || !form || !form.getAttribute || !/\/cart\/add/.test(form.getAttribute('action') || '')) return;
    event.preventDefault();
    var button = form.querySelector('[data-add-to-cart], [type="submit"]');
    if (button) button.classList.add('loading');
    window.fetch((window.Shopify && window.Shopify.routes && window.Shopify.routes.root || '/') + 'cart/add.js', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form)
    }).finally(function () { if (button) button.classList.remove('loading'); });
  });

  window.AMP_API = { __static: true, OPEN_CART: open, CLOSE_CART: close, REFRESH: refresh };
})();
