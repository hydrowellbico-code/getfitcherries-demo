/*
 * Judge.me "All reviews text" + "Featured carousel" app blocks (collection pages, cart, blog…), Judge.me runtime removed.
 * The server markup of these blocks is a placeholder that Judge.me's JS rewrites on the original; this reproduces what
 * that JS renders (live DOM captured in reference/dims/bhs-jdgm-live.json) from the shop's Judge.me settings
 * (jdgmSettings in reference/html/*: all_reviews_text_style "branded", colour #E995A5, badge link
 * /pages/customer-reviews, featured_carousel_title, count text "from {{ n }} reviews", autoslide 5 s).
 * Carousel behaviour as on the original: items translate by the (floored) item width, every 5 s and with the
 * arrows, wrapping from the last full page to the first and back; review bodies are line-clamped to the room left
 * under the title (title clamp 2).
 */
(function () {
  var COLOR = "#E995A5";
  var URL = "/pages/customer-reviews";
  var TITLE = "Let Cherries customers speak for us";
  var INTERVAL = 5000;
  // style Judge.me's runtime appends to <body> from the shop settings (captured on the live collection page)
  var SETTINGS_CSS = "\n.jdgm-rev__icon::after { content: '\\e001'; }\n.jdgm-rev__icon::after,\n.jdgm-rev__buyer-badge {\n  display: inline-block;\n  color: #ffffff;\n  background-color: #C12236;\n}\n.jdgm-rev__buyer-badge:before { content: 'Verified'; }\n\n.jdgm-rev-widg__title { visibility: unset; }\n.jdgm-rev-widg__summary-text { visibility: unset; }\n.jdgm-prev-badge__text { visibility: unset; }\n\n.jdgm-quest__body:before { content: 'Question:'; }\n.jdgm-ans__body:before { content: 'Answer:'; }\n\n.jdgm-star { color: #E995A5; }\n\n.jdgm-ask-question-btn,\n.jdgm-write-rev-link,\n.jdgm-all-reviews-rating-wrapper,\n.jdgm-carousel-wrapper a,\n.jdgm-rev__prod-link,\n.jdgm-all-reviews-text a,\n.jdgm-carousel-item__product,\n.jdgm-carousel-number-of-reviews,\n.jdgm-revs-tab__url { color: rgb(17, 17, 17); }\n\na.jdgm-write-rev-link {\n    color: #562828;\n    background-color: #F4C6CF;\n}\n\n/* Legacy selectors, to keep old CSS specificities */\n.jdgm-preview-badge .jdgm-star { color: #E995A5; }\n.jdgm-histogram .jdgm-star { color: #E995A5; }\n";

  function stars(score) {
    var out = "";
    for (var i = 1; i <= 5; i++) {
      var cls = score >= i - 0.25 ? "jdgm--on" : score >= i - 0.75 ? "jdgm--half" : "jdgm--off";
      out += '<span class="jdgm-star ' + cls + '"></span>';
    }
    return out;
  }
  var round1 = function (s) { return (Math.round(s * 10) / 10).toFixed(1); };

  function allReviewsText(w) {
    if (w.classList.contains("jdgm-all-reviews-text--style-branded")) return;
    var rating = w.querySelector(".jdgm-all-reviews-rating");
    var text = w.querySelector(".jdgm-all-reviews-text__text");
    if (!rating || !text) return;
    var score = parseFloat(text.getAttribute("data-score") || rating.getAttribute("data-score")) || 0;
    var n = text.getAttribute("data-number-of-reviews") || "0";
    w.classList.add("jdgm-all-reviews-text--style-branded");
    w.setAttribute("data-widget-name", "all_reviews_text");
    rating.innerHTML = '<span class="jdgm-all-reviews-rating__score">' + round1(score) + '</span><span class="jdgm-all-reviews-rating__stars">' + stars(score) + "</span>";
    text.innerHTML = '<a href="' + URL + '">' + round1(score) + " out of 5 stars based on " + n + " reviews</a>";
    var st = document.createElement("style");
    st.textContent = ".jdgm-all-reviews-text .jdgm-all-reviews-rating:before { background-color: " + COLOR + "; }" +
      ".jdgm-all-reviews-text .jdgm-all-reviews-rating,.jdgm-all-reviews-text .jdgm-all-reviews-rating .jdgm-star,.jdgm-all-reviews-text .jdgm-all-reviews-text__text { color: " + COLOR + "; }";
    text.after(st);
  }

  function carouselHeader(wrapper) {
    var title = wrapper.querySelector(".jdgm-carousel-title");
    if (title) title.textContent = TITLE;
    var r = wrapper.querySelector(".jdgm-carousel-title-and-link .jdgm-all-reviews-rating");
    if (r && !r.children.length) r.innerHTML = stars(parseFloat(r.getAttribute("data-score")) || 0);
    var c = wrapper.querySelector(".jdgm-carousel-number-of-reviews");
    if (c && !c.querySelector("a")) c.innerHTML = '<a href="' + URL + '">from ' + c.getAttribute("data-number-of-reviews") + " reviews</a>";
  }

  function clamp(item) {
    var review = item.querySelector(".jdgm-carousel-item__review");
    var rating = item.querySelector(".jdgm-carousel-item__review-rating");
    var title = item.querySelector(".jdgm-carousel-item__review-title");
    var body = item.querySelector(".jdgm-carousel-item__review-body");
    if (title) { title.classList.add("jdgm-line-clamp"); title.style.webkitLineClamp = "2"; }
    if (body) body.classList.add("jdgm-line-clamp");
    if (!review || !body || !review.getBoundingClientRect().height) return; // hidden (data-from-snippet) copies
    var lh = parseFloat(getComputedStyle(body).lineHeight) || 1;
    var room = review.getBoundingClientRect().height - (rating ? rating.getBoundingClientRect().height : 0) - (title ? title.getBoundingClientRect().height : 0);
    body.style.webkitLineClamp = String(Math.max(1, Math.floor(room / lh + 0.001)));
  }

  function carousel(section) {
    if (section.classList.contains("jdgm-carousel--done")) return;
    var container = section.querySelector(".jdgm-carousel__item-container");
    var track = section.querySelector(".jdgm-carousel__item-wrapper");
    if (!container || !track) return;
    var fs = getComputedStyle(track).fontSize;
    var items = [].slice.call(track.querySelectorAll(".jdgm-carousel-item"));
    section.classList.add("jdgm-carousel--done");
    section.setAttribute("data-arrows-on-sides", "false");
    section.setAttribute("data-widget-name", "carousel");
    track.style.fontSize = "0px";
    items.forEach(function (it) {
      it.style.fontSize = fs;
      var ts = it.querySelector(".jdgm-carousel-item__timestamp");
      if (ts) { ts.classList.remove("jdgm-spinner"); ts.textContent = ts.textContent.trim(); }
    });
    var arrows = section.querySelector(".jdgm-carousel__arrows");
    var status = arrows && arrows.querySelector(".jdgm-carousel__status");
    if (arrows && !status) {
      status = document.createElement("div");
      status.className = "jdgm-carousel__status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.setAttribute("aria-atomic", "true");
      arrows.appendChild(status);
      arrows.insertBefore(document.createTextNode(" "), status);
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
      track.style.transform = "translate3d(" + -index * g.step + "px, 0px, 0px)";
      if (announce && status) status.textContent = "Review " + (index + 1) + " of " + items.length;
    }
    function layout() { items.forEach(clamp); go(index, false); }
    layout();
    relayouts.push(layout);
    var timer = setInterval(function () { go(index + 1, false); }, INTERVAL);
    function nav(d) {
      clearInterval(timer);
      go(index + d, true);
      timer = setInterval(function () { go(index + 1, false); }, INTERVAL);
    }
    var left = section.querySelector(".jdgm-carousel__left-arrow");
    var right = section.querySelector(".jdgm-carousel__right-arrow");
    [[left, -1], [right, 1]].forEach(function (p) {
      if (!p[0]) return;
      p[0].addEventListener("click", function () { nav(p[1]); });
      p[0].addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nav(p[1]); } });
    });
    window.addEventListener("resize", layout);
    var host = section.closest(".shopify-section");
    if (host && !host.querySelector(":scope > div[style='clear:both']")) {
      var clear = document.createElement("div");
      clear.setAttribute("style", "clear:both");
      host.appendChild(clear);
    }
  }

  // Judge.me loader (jdgm.loadCSS in the original <head>): with any .jdgm-widget on the page it appends
  // widget_v3_base.css to <body> (the <noscript> shopify_v2.css never applies)
  var relayouts = [];
  function loadCss() {
    var href = "/getfitcherries-demo/extensions/01a1ced3-0919-7ad9-b5cd-5f6347f722c5/judgeme-858/assets/widget_v3_base.css";
    if (!document.querySelector(".jdgm-widget, .jdgm-all-reviews-page")) return;
    // the product page rebuild (src/lib/render/product.ts, pdp-judgeme.css) already brings both
    if (document.querySelector('link[href="/getfitcherries-demo/css/pdp-judgeme.css"]')) return;
    var st = document.createElement("style");
    st.textContent = SETTINGS_CSS;
    document.body.appendChild(st);
    var hrefs = [href];
    // with a review widget on the page the loader also appends its main + form sheets (live swimwear collection)
    if (document.querySelector(".jdgm-review-widget")) hrefs.push(href.replace("_base", "_main"), href.replace("_base", "_form"));
    hrefs.forEach(function (h) {
      if (document.querySelector('link[rel="stylesheet"][href="' + h + '"]')) return;
      var l = document.createElement("link");
      l.rel = "stylesheet";
      l.className = "jdgm-stylesheet";
      l.href = h;
      l.onload = function () { relayouts.forEach(function (f) { f(); }); };
      document.body.appendChild(l);
    });
  }

  // Review widget outside product pages (e.g. collections/swimwear, data-id="" = no product, 0 reviews): Judge.me renders
  // its empty state (header "Customer Reviews", 5 off stars, "Be the first to write a review", Write a review + the
  // hidden forms). Markup captured from the live page: /data/jdgm-review-widget-empty.html. The form behaves like the
  // product page rebuild (public/js/pdp-reviews.js): toggle, star rating, submit closes it (nothing is sent).
  // Judge.me widget_main.js: width of the widget (closest visible box) 420 < w <= 680 -> --medium, w <= 420 -> --small
  function sizeClass(root) {
    var w = root.getBoundingClientRect().width;
    if (w > 420 && w <= 680) root.classList.add("jdgm-review-widget--medium");
    if (w <= 420) root.classList.add("jdgm-review-widget--small");
  }
  function reviewWidget(root) {
    if (root.querySelector(".jdgm-rev-widg") || document.getElementById("gfc-pdp-data")) return;
    fetch("/getfitcherries-demo/data/jdgm-review-widget-empty.html").then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
      if (!html || root.querySelector(".jdgm-rev-widg")) return;
      root.classList.add("jdgm--done-setup-widget");
      root.setAttribute("data-widget-name", "review_widget");
      root.insertAdjacentHTML("beforeend", html);
      sizeClass(root);
      root.addEventListener("click", function (e) {
        var write = e.target.closest(".jdgm-write-rev-link");
        if (write) {
          e.preventDefault();
          var wrap = root.querySelector(".jdgm-form-wrapper");
          var open = wrap.style.display === "none";
          wrap.style.display = open ? "" : "none";
          write.setAttribute("aria-expanded", String(open));
          write.textContent = open ? "Cancel review" : "Write a review";
          return;
        }
        var star = e.target.closest(".jdgm-form__rating .jdgm-star");
        if (star) {
          e.preventDefault();
          var v = Number(star.getAttribute("data-alt"));
          star.parentNode.querySelectorAll(".jdgm-star").forEach(function (st) {
            var on = Number(st.getAttribute("data-alt")) <= v;
            st.className = "jdgm-star " + (on ? "jdgm--on" : "jdgm--off");
            st.setAttribute("aria-checked", String(Number(st.getAttribute("data-alt")) === v));
          });
          var input = star.parentNode.querySelector('input[name="score"]');
          if (input) input.value = v;
        }
      });
      root.addEventListener("submit", function (e) {
        e.preventDefault();
        var wrap = e.target.closest(".jdgm-form-wrapper, .jdgm-form-dynamic-wrapper");
        if (wrap) wrap.style.display = "none";
      });
    });
  }

  function run() {
    loadCss();
    document.querySelectorAll(".jdgm-review-widget").forEach(reviewWidget);
    document.querySelectorAll(".jdgm-all-reviews-text").forEach(allReviewsText);
    document.querySelectorAll(".jdgm-carousel-wrapper").forEach(carouselHeader);
    document.querySelectorAll("section.jdgm-carousel").forEach(carousel);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
