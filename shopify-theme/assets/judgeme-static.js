/*
 * Static Judge.me widgets (no app): stars of the "all reviews" ratings, featured carousel arrows, and the review widget
 * (show the widget, histogram filter, sort, pagination, "Write a review" form with a local thank-you notice).
 */
(function () {
  if (window.__jdgmStatic) return;
  window.__jdgmStatic = true;

  function stars(score) {
    var rounded = Math.round(parseFloat(score || 0) * 2) / 2;
    var html = '';
    for (var i = 1; i <= 5; i++) {
      var cls = rounded >= i ? 'on' : rounded >= i - 0.5 ? 'half' : 'off';
      html += '<span class="jdgm-star jdgm--' + cls + '"></span>';
    }
    return html;
  }

  function initRatings(root) {
    root.querySelectorAll('.jdgm-all-reviews-rating[data-score]').forEach(function (el) {
      if (!el.children.length) el.innerHTML = stars(el.getAttribute('data-score'));
    });
  }

  // Judge.me featured carousel as its runtime renders it on the original store
  function clampItem(item) {
    var review = item.querySelector('.jdgm-carousel-item__review');
    var rating = item.querySelector('.jdgm-carousel-item__review-rating');
    var title = item.querySelector('.jdgm-carousel-item__review-title');
    var body = item.querySelector('.jdgm-carousel-item__review-body');
    if (title) { title.classList.add('jdgm-line-clamp'); title.style.webkitLineClamp = '2'; }
    if (body) body.classList.add('jdgm-line-clamp');
    if (!review || !body || !review.getBoundingClientRect().height) return;
    var lh = parseFloat(getComputedStyle(body).lineHeight) || 1;
    var room = review.getBoundingClientRect().height - (rating ? rating.getBoundingClientRect().height : 0) - (title ? title.getBoundingClientRect().height : 0);
    body.style.webkitLineClamp = String(Math.max(1, Math.floor(room / lh + 0.001)));
  }

  function initCarousel(section) {
    if (section.dataset.jdgmReady) return;
    var container = section.querySelector('.jdgm-carousel__item-container');
    var track = section.querySelector('.jdgm-carousel__item-wrapper');
    if (!container || !track) return;
    section.dataset.jdgmReady = '1';
    section.style.display = 'block';
    var wrapper = section.closest('.jdgm-carousel-wrapper') || section.parentNode;
    var count = wrapper && wrapper.querySelector('.jdgm-carousel-number-of-reviews');
    var link = section.getAttribute('data-reviews-url') || '/pages/customer-reviews';
    if (count && !count.querySelector('a')) count.innerHTML = '<a href="' + link + '">' + count.textContent.trim() + '</a>';
    var fs = getComputedStyle(track).fontSize;
    var items = [].slice.call(track.querySelectorAll('.jdgm-carousel-item'));
    section.classList.add('jdgm-carousel--done');
    section.setAttribute('data-arrows-on-sides', 'false');
    section.setAttribute('data-widget-name', 'carousel');
    track.style.fontSize = '0px';
    items.forEach(function (it) {
      it.style.fontSize = fs;
      var ts = it.querySelector('.jdgm-carousel-item__timestamp');
      if (ts) { ts.classList.remove('jdgm-spinner'); ts.textContent = ts.textContent.trim(); }
    });
    var arrows = section.querySelector('.jdgm-carousel__arrows');
    var status = arrows && arrows.querySelector('.jdgm-carousel__status');
    if (arrows && !status) {
      status = document.createElement('div');
      status.className = 'jdgm-carousel__status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
      arrows.appendChild(status);
      arrows.insertBefore(document.createTextNode(' '), status);
    }
    var index = 0;
    function geometry() {
      var w = items.length ? items[0].getBoundingClientRect().width : 0;
      var perPage = w ? Math.round(container.getBoundingClientRect().width / w) : 1;
      return { step: Math.floor(w), max: Math.max(0, items.length - perPage) };
    }
    function go(i, announce) {
      var g = geometry();
      index = i > g.max ? 0 : i < 0 ? g.max : i;
      track.style.transform = 'translate3d(' + -index * g.step + 'px, 0px, 0px)';
      if (announce && status) status.textContent = 'Review ' + (index + 1) + ' of ' + items.length;
    }
    function layout() { items.forEach(clampItem); go(index, false); }
    layout();
    var interval = parseInt(section.getAttribute('data-autoslide') || '5000', 10);
    var timer = interval ? setInterval(function () { go(index + 1, false); }, interval) : null;
    function nav(d) {
      if (timer) clearInterval(timer);
      go(index + d, true);
      if (interval) timer = setInterval(function () { go(index + 1, false); }, interval);
    }
    var left = section.querySelector('.jdgm-carousel__left-arrow');
    var right = section.querySelector('.jdgm-carousel__right-arrow');
    [[left, -1], [right, 1]].forEach(function (pair) {
      if (!pair[0]) return;
      pair[0].addEventListener('click', function () { nav(pair[1]); });
      pair[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav(pair[1]); } });
    });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
  }

  function initWidget(widget) {
    if (widget.dataset.jdgmReady) return;
    widget.dataset.jdgmReady = '1';
    widget.querySelectorAll('.jdgm-temp-hiding-style').forEach(function (s) { s.remove(); });
    widget.querySelectorAll('.jdgm-temp-hidden').forEach(function (el) { el.classList.remove('jdgm-temp-hidden'); });
    var legacy = widget.querySelector('.jdgm-legacy-widget-content');
    if (legacy) legacy.style.display = '';

    var list = widget.querySelector('.jdgm-rev-widg__reviews');
    if (!list) return;
    var all = Array.prototype.slice.call(list.querySelectorAll('.jdgm-rev'));
    all.forEach(function (rev, i) { rev.dataset.order = i; });
    var perPage = parseInt(widget.getAttribute('data-per-page') || '5', 10);
    var paginate = list.querySelector('.jdgm-paginate') || document.createElement('div');
    if (!paginate.parentNode) { paginate.className = 'jdgm-paginate'; list.appendChild(paginate); }
    var state = { page: 1, filter: null, sort: 'most-recent' };

    function score(rev) {
      var el = rev.querySelector('.jdgm-rev__rating');
      return parseInt(rev.getAttribute('data-score') || (el && el.getAttribute('data-score')) || '0', 10);
    }
    function hasPicture(rev) { return !!rev.querySelector('.jdgm-rev__pics img, .jdgm-rev__pic-img'); }

    function current() {
      var items = all.slice();
      if (state.filter) items = items.filter(function (r) { return score(r) === state.filter; });
      if (state.sort === 'with-pictures') items = items.filter(hasPicture);
      items.sort(function (a, b) {
        if (state.sort === 'highest-rating') return score(b) - score(a) || a.dataset.order - b.dataset.order;
        if (state.sort === 'lowest-rating') return score(a) - score(b) || a.dataset.order - b.dataset.order;
        if (state.sort === 'pictures-first') return (hasPicture(b) - hasPicture(a)) || a.dataset.order - b.dataset.order;
        return a.dataset.order - b.dataset.order;
      });
      return items;
    }

    function button(label, pageNo, extra, aria) {
      return '<button type="button" class="jdgm-paginate__page ' + (extra || '') + '" data-page="' + pageNo + '" aria-label="' + (aria || ('Page ' + pageNo)) + '"' + (extra === 'jdgm-curt' ? ' aria-current="page"' : '') + '>' + label + '</button>';
    }

    function render() {
      var items = current();
      var pages = Math.max(1, Math.ceil(items.length / perPage));
      if (state.page > pages) state.page = pages;
      all.forEach(function (r) { r.style.display = 'none'; });
      items.forEach(function (r) { list.insertBefore(r, paginate); });
      items.slice((state.page - 1) * perPage, state.page * perPage).forEach(function (r) { r.style.display = ''; });
      var html = '';
      if (pages > 1) {
        if (state.page > 1) {
          html += button('', 1, 'jdgm-paginate__first-page', 'Page 1');
          html += button('', state.page - 1, 'jdgm-paginate__prev-page', 'Page ' + (state.page - 1));
        }
        var start = Math.max(1, state.page - 1);
        var end = Math.min(pages, start + 2);
        for (var p = start; p <= end; p++) html += button(p, p, p === state.page ? 'jdgm-curt' : '');
        if (state.page < pages) {
          html += button('', state.page + 1, 'jdgm-paginate__next-page', 'Page ' + (state.page + 1));
          html += button('', pages, 'jdgm-paginate__last-page', 'Page ' + pages);
        }
      }
      paginate.innerHTML = html;
    }

    widget.addEventListener('click', function (event) {
      var t = event.target;
      var pageBtn = t.closest('.jdgm-paginate__page');
      if (pageBtn) {
        state.page = parseInt(pageBtn.getAttribute('data-page'), 10) || 1;
        render();
        widget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      var row = t.closest('.jdgm-histogram__row');
      if (row) {
        var r = row.getAttribute('data-rating');
        state.filter = r && r !== 'null' ? parseInt(r, 10) : null;
        state.page = 1;
        widget.querySelectorAll('.jdgm-histogram__row').forEach(function (x) { x.classList.toggle('jdgm-histogram__row--selected', x === row && !!state.filter); });
        render();
        return;
      }
      var write = t.closest('.jdgm-write-rev-link');
      var form = widget.querySelector('.jdgm-form-wrapper');
      if (write && form) {
        event.preventDefault();
        var open = form.style.display === 'none';
        form.style.display = open ? '' : 'none';
        write.setAttribute('aria-expanded', open ? 'true' : 'false');
        write.textContent = open ? 'Cancel review' : 'Write a review';
        return;
      }
      if (t.closest('.jdgm-cancel-rev') && form) {
        event.preventDefault();
        form.style.display = 'none';
        if (write) write.textContent = 'Write a review';
        return;
      }
      var star = t.closest('.jdgm-form__rating .jdgm-star');
      if (star) {
        event.preventDefault();
        var value = parseInt(star.getAttribute('data-alt'), 10);
        var ratingBox = star.parentNode;
        ratingBox.querySelectorAll('.jdgm-star').forEach(function (s) {
          var v = parseInt(s.getAttribute('data-alt'), 10);
          s.classList.toggle('jdgm--on', v <= value);
          s.classList.toggle('jdgm--off', v > value);
          s.setAttribute('aria-checked', v === value ? 'true' : 'false');
        });
        var input = ratingBox.querySelector('input[name="score"]');
        if (input) input.value = value;
      }
    });

    var select = widget.querySelector('.jdgm-sort-dropdown');
    if (select) select.addEventListener('change', function () { state.sort = select.value; state.page = 1; render(); });

    var formEl = widget.querySelector('.jdgm-form');
    if (formEl) {
      formEl.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!formEl.checkValidity()) { formEl.reportValidity(); return; }
        var wrapper = formEl.closest('.jdgm-form-wrapper');
        wrapper.innerHTML = '<div class="jdgm-form__thankyou">Thank you for submitting a review!</div>';
      });
    }
    render();
  }

  function init() {
    initRatings(document);
    document.querySelectorAll('[data-jdgm-static-carousel], .jdgm-carousel').forEach(initCarousel);
    document.querySelectorAll('[data-jdgm-static]').forEach(initWidget);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('shopify:section:load', init);
})();
