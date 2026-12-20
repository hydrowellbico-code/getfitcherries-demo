/* Complete the look block (product page) - captured theme code. */
(function() {
  var block = document.querySelector('[data-ctl-block]');
  if (!block) return;

  // Read color hex values from Globo Swatch app (auto-updated when client adds colors)
  var GLOBO_COLORS = {};
  try {
    var globoColorOpt = window.globo_sw_options && window.globo_sw_options['0'];
    if (globoColorOpt) {
      var parsed = typeof globoColorOpt === 'string' ? JSON.parse(globoColorOpt) : globoColorOpt;
      if (parsed && parsed.option_items) {
        parsed.option_items.forEach(function(item) {
          GLOBO_COLORS[item.value.toLowerCase()] = item.custom.color_1;
        });
      }
    }
  } catch(e) {}

  // Fallback only if Globo is unavailable
  var FALLBACK_HEX = {
    black:'#1F1F1F',white:'#f1f1f1',sand:'#f2eae2',nude:'#a88364',clay:'#ddb8a6',
    cacao:'#794239',blush:'#DE5D83',ruby:'#c7555d',gray:'#808080',grey:'#808080',
    'ash grey':'#808080',beige:'#DEB8A1',ecru:'#cdaf9f'
  };

  var CART_SVG_AVAILABLE = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none"><rect x="0.5" y="0.5" width="39" height="39" rx="3.5" fill="black"/><rect x="0.5" y="0.5" width="39" height="39" rx="3.5" stroke="black"/><path d="M13 14.5L15.024 24.5H26.976L29 14.5M13 14.5L12.364 11H9M13 14.5H19.5" stroke="white" stroke-width="1.2" stroke-miterlimit="10"/><path d="M15.8891 27.71C15.9599 27.6588 16.0403 27.6224 16.1255 27.603C16.2107 27.5835 16.2989 27.5815 16.385 27.5969C16.471 27.6123 16.553 27.645 16.6261 27.6928C16.6992 27.7407 16.7619 27.8028 16.8105 27.8754C16.8591 27.9481 16.8925 28.0298 16.9087 28.1156C16.925 28.2015 16.9238 28.2897 16.9052 28.3751C16.8866 28.4605 16.851 28.5412 16.8004 28.6125C16.7499 28.6838 16.6855 28.7442 16.6111 28.79C16.4679 28.8783 16.296 28.9076 16.1317 28.8718C15.9673 28.8359 15.8232 28.7378 15.7297 28.5979C15.6363 28.4581 15.6006 28.2874 15.6303 28.1218C15.6601 27.9563 15.7528 27.8086 15.8891 27.71ZM24.8891 27.71C24.9599 27.6588 25.0403 27.6224 25.1255 27.603C25.2107 27.5835 25.2989 27.5815 25.385 27.5969C25.471 27.6123 25.553 27.645 25.6261 27.6928C25.6992 27.7407 25.7619 27.8028 25.8105 27.8754C25.8591 27.9481 25.8925 28.0298 25.9087 28.1156C25.925 28.2015 25.9238 28.2897 25.9052 28.3751C25.8866 28.4605 25.851 28.5412 25.8004 28.6125C25.7499 28.6838 25.6855 28.7442 25.6111 28.79C25.4679 28.8783 25.296 28.9076 25.1317 28.8718C24.9673 28.8359 24.8232 28.7378 24.7297 28.5979C24.6363 28.4581 24.6006 28.2874 24.6303 28.1218C24.6601 27.9563 24.7528 27.8086 24.8891 27.71Z" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="bevel"/><rect width="8.72727" height="8.72727" transform="translate(21 10)" fill="black"/><path d="M25.6663 10V18.7273M21.5 14.5H30" stroke="white" stroke-width="1.2" stroke-linecap="round"/></svg>';
  var CART_SVG_UNAVAILABLE = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none"><rect x="0.5" y="0.5" width="39" height="39" rx="3.5" fill="#A0A0A0"/><rect x="0.5" y="0.5" width="39" height="39" rx="3.5" stroke="#A0A0A0"/><path d="M13 14.5L15.024 24.5H26.976L29 14.5M13 14.5L12.364 11H9M13 14.5H19.5" stroke="white" stroke-width="1.2" stroke-miterlimit="10"/><path d="M15.8891 27.71C15.9599 27.6588 16.0403 27.6224 16.1255 27.603C16.2107 27.5835 16.2989 27.5815 16.385 27.5969C16.471 27.6123 16.553 27.645 16.6261 27.6928C16.6992 27.7407 16.7619 27.8028 16.8105 27.8754C16.8591 27.9481 16.8925 28.0298 16.9087 28.1156C16.925 28.2015 16.9238 28.2897 16.9052 28.3751C16.8866 28.4605 16.851 28.5412 16.8004 28.6125C16.7499 28.6838 16.6855 28.7442 16.6111 28.79C16.4679 28.8783 16.296 28.9076 16.1317 28.8718C15.9673 28.8359 15.8232 28.7378 15.7297 28.5979C15.6363 28.4581 15.6006 28.2874 15.6303 28.1218C15.6601 27.9563 15.7528 27.8086 15.8891 27.71ZM24.8891 27.71C24.9599 27.6588 25.0403 27.6224 25.1255 27.603C25.2107 27.5835 25.2989 27.5815 25.385 27.5969C25.471 27.6123 25.553 27.645 25.6261 27.6928C25.6992 27.7407 25.7619 27.8028 25.8105 27.8754C25.8591 27.9481 25.8925 28.0298 25.9087 28.1156C25.925 28.2015 25.9238 28.2897 25.9052 28.3751C25.8866 28.4605 25.851 28.5412 25.8004 28.6125C25.7499 28.6838 25.6855 28.7442 25.6111 28.79C25.4679 28.8783 25.296 28.9076 25.1317 28.8718C24.9673 28.8359 24.8232 28.7378 24.7297 28.5979C24.6363 28.4581 24.6006 28.2874 24.6303 28.1218C24.6601 27.9563 24.7528 27.8086 24.8891 27.71Z" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="bevel"/><rect width="8.72727" height="8.72727" transform="translate(21 10)" fill="#A0A0A0"/><path d="M25.6663 10V18.7273M21.5 14.5H30" stroke="white" stroke-width="1.2" stroke-linecap="round"/></svg>';

  var soldOutText = (block.querySelector('.ctl-sold-out-text') || {}).textContent || 'Sold out';
  var activeColor = (block.querySelector('.ctl-color-name') || {}).textContent || null;
  var ctlForm = block.querySelector('.ctl-form[data-type="add-to-cart-form"]');
  var variantInput = block.querySelector('.product-variant-id');
  var atcBtn = block.querySelector('.ctl-atc-btn');
  var activeVariantId = variantInput ? parseInt(variantInput.value, 10) || null : null;

  function hexFor(name) {
    var key = (name || '').toLowerCase();
    return GLOBO_COLORS[key] || FALLBACK_HEX[key] || '#CCC';
  }

  function applySwatchColors() {
    block.querySelectorAll('[data-color]').forEach(function(el) {
      el.style.backgroundColor = hexFor(el.dataset.color);
    });
  }

  // Fetch English product data to map translated color names → hex
  (function loadTranslatedColorMap() {
    var handle = block.dataset.handle;
    if (!handle) { applySwatchColors(); return; }
    fetch('/products/' + handle + '.js')
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var idToEnglish = {};
        data.variants.forEach(function(v) { idToEnglish[v.id] = v.option1; });
        block.querySelectorAll('.ctl-variant-data').forEach(function(el) {
          var translated = el.dataset.option1.toLowerCase();
          var english = (idToEnglish[parseInt(el.dataset.id, 10)] || '').toLowerCase();
          if (english && english !== translated && !GLOBO_COLORS[translated]) {
            var hex = GLOBO_COLORS[english] || FALLBACK_HEX[english];
            if (hex) GLOBO_COLORS[translated] = hex;
          }
        });
        applySwatchColors();
      })
      .catch(function() { applySwatchColors(); });
  })();

  // --- Variant helpers ---
  function getAllVariants() {
    return block.querySelectorAll('.ctl-variant-data');
  }

  function getVariantsByColor(color) {
    var results = [];
    getAllVariants().forEach(function(v) {
      if (v.dataset.option1.toLowerCase() === color.toLowerCase()) results.push(v.dataset);
    });
    return results;
  }

  function getFirstAvailableForColor(color) {
    var variants = getVariantsByColor(color);
    return variants.find(function(v) { return v.available === 'true'; }) || variants[0] || null;
  }

  function hasColor(color) {
    var inputs = getAllVariants();
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].dataset.option1.toLowerCase() === color.toLowerCase()) return true;
    }
    return false;
  }

  function getVariantById(id) {
    var el = block.querySelector('.ctl-variant-data[data-id="' + id + '"]');
    return el ? el.dataset : null;
  }

  // --- UI update helpers ---
  function updateImage(color) {
    var variants = getVariantsByColor(color);
    var withImage = variants.find(function(v) { return v.image; });
    var newSrc = withImage ? withImage.image : '';
    if (!newSrc) return;
    var img = block.querySelector('.ctl-image');
    if (!img) return;
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = newSrc;
  }

  function updatePrice(variant) {
    var el = block.querySelector('.ctl-price');
    if (!variant) return;
    el.innerHTML = variant.comparePrice
      ? '<s class="ctl-price-compare">' + variant.comparePrice + '</s> <span class="ctl-price-current">' + variant.price + '</span>'
      : '<span class="ctl-price-current">' + variant.price + '</span>';
  }

  function updateATC(variant) {
    if (!atcBtn) return;
    var avail = variant && variant.available === 'true';
    atcBtn.disabled = !avail;
    atcBtn.classList.toggle('ctl-atc-btn-disabled', !avail);
    atcBtn.innerHTML = avail ? CART_SVG_AVAILABLE : CART_SVG_UNAVAILABLE;
    if (variant) {
      if (variantInput) variantInput.value = variant.id;
      activeVariantId = parseInt(variant.id, 10);
    } else {
      if (variantInput) variantInput.value = '';
      activeVariantId = null;
    }
  }

  function rebuildSizeDropdown(color) {
    var list = block.querySelector('[data-dropdown-list="size"]');
    if (!list) return;
    var variants = getVariantsByColor(color);
    if (!variants.length) {
      list.innerHTML = '<span class="ctl-size-empty">' + soldOutText + '</span>';
      return;
    }
    var html = '';
    variants.forEach(function(v) {
      var isActive = parseInt(v.id, 10) === activeVariantId;
      html += '<button type="button" class="ctl-size-option'
        + (isActive ? ' ctl-option-active' : '')
        + (v.available !== 'true' ? ' ctl-size-unavailable' : '')
        + '" data-variant-id="' + v.id + '" role="option">'
        + (v.option2 || '') + '</button>';
    });
    list.innerHTML = html;
  }

  // --- Dropdown toggle ---
  function closeAll() {
    block.querySelectorAll('.ctl-dropdown').forEach(function(d) { d.classList.add('ctl-dropdown-hidden'); });
    block.querySelectorAll('.ctl-dropdown-trigger').forEach(function(b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function toggleDropdown(type) {
    var btn = block.querySelector('[data-dropdown="' + type + '"]');
    var list = block.querySelector('[data-dropdown-list="' + type + '"]');
    var otherType = type === 'color' ? 'size' : 'color';
    var otherList = block.querySelector('[data-dropdown-list="' + otherType + '"]');
    var otherBtn = block.querySelector('[data-dropdown="' + otherType + '"]');
    if (otherList) otherList.classList.add('ctl-dropdown-hidden');
    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
    if (!list || !btn) return;
    var hidden = list.classList.contains('ctl-dropdown-hidden');
    if (hidden) {
      if (type === 'size') rebuildSizeDropdown(activeColor);
      list.classList.remove('ctl-dropdown-hidden');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      list.classList.add('ctl-dropdown-hidden');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  // --- Select color (called from dropdown click AND from color sync) ---
  function selectColor(color) {
    activeColor = color;

    // Update trigger display
    var nameEl = block.querySelector('.ctl-color-name');
    if (nameEl) nameEl.textContent = color;
    var swatch = block.querySelector('.ctl-swatch');
    if (swatch) {
      swatch.dataset.color = color;
      swatch.style.backgroundColor = hexFor(color);
    }

    // Mark active in dropdown
    block.querySelectorAll('.ctl-color-option').forEach(function(o) {
      o.classList.toggle('ctl-option-active', o.dataset.color === color);
    });

    // Update image
    updateImage(color);

    // Auto-select first available size for this color
    var selectedVariant = getFirstAvailableForColor(color);
    var sizeNameEl = block.querySelector('.ctl-size-name');
    if (selectedVariant) {
      activeVariantId = parseInt(selectedVariant.id, 10);
      if (sizeNameEl) sizeNameEl.textContent = selectedVariant.option2 || '';
      updatePrice(selectedVariant);
      updateATC(selectedVariant);
    } else {
      if (sizeNameEl) sizeNameEl.textContent = soldOutText;
      updateATC(null);
    }

    // Rebuild size dropdown
    rebuildSizeDropdown(color);
  }

  // --- Select size ---
  function selectSize(variantId) {
    var variant = getVariantById(variantId);
    if (!variant) return;
    activeVariantId = parseInt(variantId, 10);
    var sizeNameEl = block.querySelector('.ctl-size-name');
    if (sizeNameEl) sizeNameEl.textContent = variant.option2 || '';
    updatePrice(variant);
    updateATC(variant);
  }

  // --- Color sync: called when main product color changes ---
  function syncToMainColor(mainColor) {
    if (!mainColor) return;
    closeAll();

    if (hasColor(mainColor)) {
      block.style.display = '';
      selectColor(mainColor);
    } else {
      block.style.display = 'none';
    }
  }

  function startAtcLoading() {
    if (!atcBtn || atcBtn.classList.contains('ctl-atc-btn-disabled') || !activeVariantId) return false;
    if (atcBtn.classList.contains('ctl-atc-btn-loading')) return false;
    atcBtn.classList.add('ctl-atc-btn-loading');
    block.classList.add('ctl-is-submitting');
    return true;
  }

  function stopAtcLoading() {
    if (!atcBtn) return;
    atcBtn.classList.remove('ctl-atc-btn-loading', 'ctl-atc-btn-success');
    block.classList.remove('ctl-is-submitting');
  }

  function hookAmpCartCallbacks() {
    var prevOpened = window.AMP_CART_OPENED;
    window.AMP_CART_OPENED = function() {
      if (block.classList.contains('ctl-is-submitting')) stopAtcLoading();
      if (typeof prevOpened === 'function') return prevOpened.apply(this, arguments);
    };

    var prevUpdated = window.AMP_CART_UPDATED;
    window.AMP_CART_UPDATED = function(rawCart, cartTarget) {
      if (block.classList.contains('ctl-is-submitting')) stopAtcLoading();
      if (typeof prevUpdated === 'function') return prevUpdated(rawCart, cartTarget);
    };
  }
  hookAmpCartCallbacks();

  // --- Add to cart: native form submit (AMP app handles AJAX + drawer) ---
  if (ctlForm && atcBtn) {
    atcBtn.addEventListener('click', function() {
      if (atcBtn.classList.contains('ctl-atc-btn-disabled') || !activeVariantId) return;
      if (!startAtcLoading()) return;
      try {
        if (window.AMP_API && typeof window.AMP_API.OPEN_CART === 'function') {
          window.AMP_API.OPEN_CART();
        }
      } catch (err) {}
    }, true);

    ctlForm.addEventListener('submit', function(e) {
      if (atcBtn.classList.contains('ctl-atc-btn-disabled') || !activeVariantId) {
        e.preventDefault();
        stopAtcLoading();
        return;
      }
      if (!atcBtn.classList.contains('ctl-atc-btn-loading')) startAtcLoading();
    });
  }

  // --- Click delegation ---
  document.addEventListener('click', function(e) {
    // Color option click
    var colorOpt = e.target.closest('.ctl-color-option');
    if (colorOpt) {
      selectColor(colorOpt.dataset.color);
      closeAll();
      return;
    }

    // Size option click
    var sizeOpt = e.target.closest('.ctl-size-option');
    if (sizeOpt && !sizeOpt.classList.contains('ctl-size-unavailable')) {
      selectSize(parseInt(sizeOpt.dataset.variantId, 10));
      closeAll();
      return;
    }

    // Dropdown trigger click
    if (e.target.closest('.ctl-dropdown-trigger')) {
      toggleDropdown(e.target.closest('.ctl-dropdown-trigger').dataset.dropdown);
      return;
    }

    // Click outside — close dropdowns
    if (!block.contains(e.target)) {
      closeAll();
    }
  });

  // --- Color sync listeners ---
  // For bra template (custom variant picker with jQuery)
  if (typeof jQuery !== 'undefined') {
    jQuery(document).on('click', '.product-variants-config__data', function() {
      setTimeout(function() {
        var active = document.querySelector('.ppConfig_1 .product-variants-config__data.active');
        var color = active ? (active.getAttribute('data') || '').trim() : '';
        if (color) syncToMainColor(color);
      }, 50);
    });
  }

  // For default template (#option1 hidden input)
  var option1 = document.querySelector('#option1');
  if (option1) {
    option1.addEventListener('change', function() {
      var color = (option1.value || '').trim();
      if (color) syncToMainColor(color);
    });
  }

  // Also listen for variant-selector change as fallback
  var variantSelector = document.querySelector('#variant-selector, [data-variant-select]');
  if (variantSelector) {
    variantSelector.addEventListener('change', function() {
      var selected = variantSelector.options[variantSelector.selectedIndex];
      if (selected) {
        var title = (selected.textContent || '').trim();
        var color = title.split(' / ')[0].replace(/ - .*$/, '').trim();
        if (color) syncToMainColor(color);
      }
    });
  }

  // --- Init: sync to current main product color ---
  (function initSync() {
    var mainColor = '';

    // Try bra template picker
    var activeEl = document.querySelector('.ppConfig_1 .product-variants-config__data.active');
    if (activeEl) mainColor = (activeEl.getAttribute('data') || '').trim();

    // Try #option1
    if (!mainColor) {
      var opt1 = document.querySelector('#option1');
      if (opt1 && opt1.value) mainColor = opt1.value.trim();
    }

    // Try reading from variant selector
    if (!mainColor && variantSelector) {
      var sel = variantSelector.options[variantSelector.selectedIndex];
      if (sel) {
        var t = (sel.textContent || '').trim();
        mainColor = t.split(' / ')[0].replace(/ - .*$/, '').trim();
      }
    }

    if (mainColor && hasColor(mainColor)) {
      selectColor(mainColor);
    } else if (mainColor && !hasColor(mainColor)) {
      block.style.display = 'none';
    }
    // If no mainColor detected, keep default first_variant state from Liquid
  })();
})();
