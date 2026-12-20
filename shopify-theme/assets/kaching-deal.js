/*
 * Bundle deal picker (static rebuild of the Kaching Bundles widget look, snippets/kaching-deal.liquid).
 * - selecting a deal option shows its item rows (current product + "Choose" slots) and its free gifts
 * - "Choose" opens a small product picker (products of the deal collection), each item gets its own variant selects
 * - the product form's Add to Bag adds every item of the deal + its free gifts to the cart (/cart/add.js)
 */
(function () {
  function money(cents) {
    var format = (window.theme && window.theme.moneyFormat) || '€{{amount_with_comma_separator}}';
    var value = (cents / 100).toFixed(2);
    var parts = value.split('.');
    var withDots = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return format.replace(/\{\{\s*amount_with_comma_separator\s*\}\}/, withDots + ',' + parts[1])
      .replace(/\{\{\s*amount\s*\}\}/, parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1]);
  }

  function variantFor(product, values) {
    return (product.variants || []).find(function (v) {
      return v.options.every(function (o, i) { return values[i] === undefined || values[i] === o; });
    }) || null;
  }

  function optionValues(product, index) {
    var seen = [];
    (product.variants || []).forEach(function (v) { if (seen.indexOf(v.options[index]) < 0) seen.push(v.options[index]); });
    return seen;
  }

  function rowFor(product, slot) {
    var names = product.options || [];
    var first = (product.variants || []).find(function (v) { return v.available; }) || (product.variants || [])[0];
    var html = '<div class="kaching-bundles__collection-product" data-kaching-slot="' + slot + '" data-product-id="' + product.id + '">' +
      '<div class="kaching-bundles__collection-product__main"><div class="kaching-bundles__collection-product__link">' +
      '<img class="kaching-bundles__collection-product__image" alt="" src="' + (product.image || product.featured_image || '') + '"></div> ' +
      '<div class="kaching-bundles__collection-product__content"><div class="kaching-bundles__collection-product__link">' +
      '<span class="kaching-bundles__collection-product__title">' + product.title + '</span></div>';
    if (names.length && !(names.length === 1 && first && first.options[0] === 'Default Title')) {
      html += '  <div class="kaching-bundles__bar-variant-names">' + names.map(function (n) { return '<span>' + (n.name || n) + '</span>'; }).join('') + '</div>';
      html += ' <div class="kaching-bundles__bar-variant"><div class="kaching-bundles__bar-variant__content"> <div class="kaching-bundles__bar-variant-main"><div class="kaching-bundles__bar-variant-selects">';
      names.forEach(function (n, i) {
        var name = n.name || n;
        html += '<select class="kaching-bundles__bar-variant-select kaching-bundles-option" aria-label="' + name + '" data-name="' + name + '" data-index="' + i + '">';
        optionValues(product, i).forEach(function (value) {
          html += '<option class="kaching-bundles-option-value" value="' + value + '"' + (first && first.options[i] === value ? ' selected' : '') + '>' + value + '</option>';
        });
        html += '</select>';
      });
      html += '</div> </div></div></div>';
    }
    html += ' </div></div> </div>';
    return html;
  }

  function chooseRow(slot, data) {
    return '<div class="kaching-bundles__collection-product" data-kaching-slot="' + slot + '"><div class="kaching-bundles__collection-product__main">' +
      '<div role="button" tabindex="0" class="kaching-bundles__collection-product__choose-product-image">' +
      (data.choosePlaceholder ? '<img class="kaching-bundles__collection-product__image" alt="" height="40" width="40" src="' + data.choosePlaceholder + '">' : '') +
      '</div> <div role="button" tabindex="0" class="kaching-bundles__collection-product__choose-product-button">' + data.chooseLabel + '</div></div> </div>';
  }

  function init(root) {
    if (root.dataset.kachingReady) return;
    root.dataset.kachingReady = '1';
    var data = JSON.parse(root.querySelector('[data-kaching-data]').textContent);
    var template = root.querySelector('template[data-kaching-product-row]');
    var products = {};
    products[data.current.id] = { id: data.current.id, title: data.current.title, image: null, options: data.current.options, variants: data.current.variants.map(function (v) { return { id: v.id, options: v.options, available: v.available }; }) };
    (data.collection || []).forEach(function (p) { products[p.id] = p; });
    var slots = {}; // slot index -> product id
    var form = root.closest('form');

    function selectedBar() { return root.querySelector('.kaching-bundles__bar--selected') || root.querySelector('.kaching-bundles__bar'); }

    function syncMainSlot(row) {
      // slot 0 follows the main product picker
      var select = document.querySelector('[data-variant-select]');
      if (!select || !row) return;
      var variant = data.current.variants.find(function (v) { return String(v.id) === select.value; });
      if (!variant) return;
      var names = (data.current.options || []).map(function (o) { return o && o.name ? o.name : o; });
      row.querySelectorAll('select.kaching-bundles-option').forEach(function (s, i) {
        var k = names.indexOf(s.getAttribute('data-name'));
        s.value = variant.options[k >= 0 ? k : i];
      });
    }

    function renderRows(bar) {
      var container = bar.querySelector('[data-kaching-rows]');
      if (!container) return;
      var items = parseInt(bar.getAttribute('data-buy'), 10) + parseInt(bar.getAttribute('data-get'), 10);
      var html = template ? template.innerHTML : '';
      for (var i = 1; i < items; i++) {
        html += slots[i] ? rowFor(products[slots[i]], i) : chooseRow(i, data);
      }
      container.innerHTML = html;
      container.hidden = false;
    }

    function select(bar) {
      root.querySelectorAll('.kaching-bundles__bar').forEach(function (b) {
        var active = b === bar;
        b.classList.toggle('kaching-bundles__bar--selected', active);
        var radio = b.querySelector('input[type="radio"]');
        if (radio) radio.checked = active;
        var rows = b.querySelector('[data-kaching-rows]');
        if (rows && !active) { rows.innerHTML = ''; rows.hidden = true; }
      });
      renderRows(bar);
    }

    root.addEventListener('click', function (event) {
      var choose = event.target.closest('.kaching-bundles__collection-product__choose-product-button, .kaching-bundles__collection-product__choose-product-image');
      if (choose) {
        event.preventDefault();
        event.stopPropagation();
        openPicker(parseInt(choose.closest('[data-kaching-slot]').getAttribute('data-kaching-slot'), 10));
        return;
      }
      if (event.target.closest('select, option')) return;
      var bar = event.target.closest('.kaching-bundles__bar');
      if (bar && !bar.classList.contains('kaching-bundles__bar--selected')) {
        event.preventDefault();
        select(bar);
      }
    });

    function openPicker(slot) {
      var overlay = document.createElement('div');
      overlay.className = 'kaching-bundles-picker';
      overlay.setAttribute('style', 'position:fixed;inset:0;z-index:1001;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px;');
      var list = (data.collection || []).map(function (p) {
        return '<button type="button" data-pick="' + p.id + '" style="display:flex;align-items:center;gap:12px;width:100%;padding:10px;border:0;border-bottom:1px solid #eee;background:#fff;text-align:left;cursor:pointer;">' +
          '<img src="' + p.image + '" alt="" width="48" height="48" style="width:48px;height:48px;object-fit:cover;border-radius:4px;">' +
          '<span style="flex:1;font-size:14px;">' + p.title + '</span><span style="font-size:14px;">' + money(p.price) + '</span></button>';
      }).join('');
      overlay.innerHTML = '<div role="dialog" aria-modal="true" style="background:#fff;border-radius:8px;max-width:480px;width:100%;max-height:80vh;overflow:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #eee;font-weight:600;">' + data.chooseLabel +
        '<button type="button" data-close aria-label="Close" style="border:0;background:none;font-size:20px;cursor:pointer;">&times;</button></div>' + list + '</div>';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', function (e) {
        var pick = e.target.closest('[data-pick]');
        if (pick) {
          slots[slot] = parseInt(pick.getAttribute('data-pick'), 10);
          renderRows(selectedBar());
          overlay.remove();
        } else if (e.target === overlay || e.target.closest('[data-close]')) {
          overlay.remove();
        }
      });
    }

    function lines() {
      var bar = selectedBar();
      var items = [];
      var dealId = bar.getAttribute('data-deal-bar-id');
      var property = { __kaching_bundles: JSON.stringify({ deal: dealId, main: true }) };
      bar.querySelectorAll('[data-kaching-slot]').forEach(function (row) {
        var slot = parseInt(row.getAttribute('data-kaching-slot'), 10);
        var product = slot === 0 ? products[data.current.id] : products[slots[slot]];
        if (!product) return;
        var values = [];
        row.querySelectorAll('select.kaching-bundles-option').forEach(function (s, i) { values[i] = s.value; });
        var variant;
        if (slot === 0) {
          var select = document.querySelector('[data-variant-select]');
          variant = values.length ? variantFor(product, values) : null;
          if (!variant && select) variant = { id: parseInt(select.value, 10) };
        } else {
          variant = values.length ? variantFor(product, values) : product.variants[0];
        }
        if (variant) items.push({ id: variant.id, quantity: 1, properties: property });
      });
      bar.querySelectorAll('[data-free-gift-variant]').forEach(function (gift) {
        items.push({ id: parseInt(gift.getAttribute('data-free-gift-variant'), 10), quantity: 1, properties: { __kaching_bundles: JSON.stringify({ deal: dealId, gift: true }) } });
      });
      return items;
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        var bar = selectedBar();
        if (!bar) return;
        var items = lines();
        if (items.length <= 1 && !bar.querySelector('[data-free-gift-variant]')) return; // single item: theme default
        if (items.length < parseInt(bar.getAttribute('data-buy'), 10) + parseInt(bar.getAttribute('data-get'), 10)) {
          event.preventDefault();
          event.stopImmediatePropagation();
          var firstChoose = bar.querySelector('.kaching-bundles__collection-product__choose-product-button');
          if (firstChoose) firstChoose.click();
          return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        var button = form.querySelector('[data-add-to-cart]');
        if (button) button.classList.add('loading');
        fetch((window.Shopify && window.Shopify.routes && window.Shopify.routes.root || '/') + 'cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items: items })
        }).finally(function () { if (button) button.classList.remove('loading'); });
      }, true);
    }

    var variantSelect = document.querySelector('[data-variant-select]');
    if (variantSelect) {
      variantSelect.addEventListener('change', function () {
        var bar = selectedBar();
        syncMainSlot(bar && bar.querySelector('[data-kaching-slot="0"]'));
      });
    }
    var current = selectedBar();
    if (current) syncMainSlot(current.querySelector('[data-kaching-slot="0"]'));
  }

  function boot() { document.querySelectorAll('[data-kaching-static]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot);
})();
