/*
 * Judge.me product review widget, rebuilt locally (no Judge.me runtime, no API): turns the server-rendered
 * legacy widget of the section into the widget the app renders on the live page (reference/states/pdp-rendered.json
 * `judgeme[1]`): summary + histogram, write-review link/form, customer photo strip, shop medals, search, sort,
 * review list with pagination (5 per page). Reviews = the ones present in the page (list + photo gallery data).
 * Static parts (forms, medals, sort row) come from pdp-reviews-tpl.js (generated from the capture).
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function stars(rating) {
    var score = Math.round(Number(rating) * 2) / 2; // Judge.me rounds to the nearest half star
    var out = "";
    for (var i = 1; i <= 5; i++) {
      out += '<span class="jdgm-star jdgm--' + (score >= i ? "on" : score >= i - 0.5 ? "half" : "off") + '"></span>';
    }
    return out;
  }
  function localPic(url) {
    var u = String(url || "").replace(/&amp;/g, "&");
    var m = u.match(/review-images\.judgeme\.com\/([^?&"]+)/);
    return m ? "/getfitcherries-demo/cdn/judgeme/review-images.judgeme.com/" + m[1] : u.split("&")[0];
  }
  function dateText(iso) {
    var d = new Date(String(iso).replace(" UTC", "Z").replace(" ", "T"));
    if (isNaN(d)) return "";
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return p(d.getUTCMonth() + 1) + "/" + p(d.getUTCDate()) + "/" + d.getUTCFullYear();
  }

  // live review keyword chips per product handle: [text, count|null] (captured 2026-11-15, dims audit)
  var KEYWORDS = {
    "boy-short": [["Fit", 2], ["Fabric", null], ["Fits", null], ["Well", null]],
    "shaping-crop-top": [["Bit", null], ["Cherries", null], ["Cleavage", null], ["Colour", null], ["Crop", null], ["Flattening", null], ["Gaps", null], ["Look", null], ["Part", null], ["Soo", null]],
  };

  function currentHandle() {
    try { return JSON.parse(document.getElementById("gfc-pdp-data").textContent).handle; } catch (e) { return ""; }
  }

  function loadTemplate(cb) {
    if (window.__JDGM_TPL__) return cb();
    var s = document.createElement("script");
    s.src = "/getfitcherries-demo/js/pdp-reviews-tpl.js";
    s.onload = cb;
    document.head.appendChild(s);
  }

  function build(root) {
    var T = window.__JDGM_TPL__;
    // most products wrap the server widget in .jdgm-legacy-widget-content; some (bestseller-bundle-eu) render
    // .jdgm-rev-widg directly in the widget root, and the live widget keeps that structure
    var legacy = root.querySelector(".jdgm-legacy-widget-content") || root;
    var widg = legacy && legacy.querySelector(".jdgm-rev-widg");
    if (!widg || !T) return;
    var avg = Number(widg.getAttribute("data-average-rating")) || 0;
    var count = Number(widg.getAttribute("data-number-of-reviews")) || 0;
    var title = (widg.querySelector(".jdgm-rev-widg__title") || {}).textContent || "Customer Reviews";

    // ---- data ----
    var rows = [].slice.call(widg.querySelectorAll(".jdgm-histogram__row[data-rating]")).filter(function (r) {
      return /^\d$/.test(r.getAttribute("data-rating"));
    }).map(function (r) {
      return { rating: Number(r.getAttribute("data-rating")), frequency: r.getAttribute("data-frequency"), percentage: r.getAttribute("data-percentage") };
    });
    var reviews = [];
    var seen = {};
    [].slice.call(widg.querySelectorAll(".jdgm-rev")).forEach(function (el) {
      var id = el.getAttribute("data-review-id");
      if (seen[id]) return;
      seen[id] = 1;
      var time = el.querySelector(".jdgm-rev__timestamp");
      var badge = el.querySelector(".jdgm-rev__transparency-badge");
      reviews.push({
        id: id,
        verified: el.getAttribute("data-verified-buyer") === "true",
        productTitle: el.getAttribute("data-product-title") || "",
        productUrl: el.getAttribute("data-product-url") || "",
        score: Number((el.querySelector(".jdgm-rev__rating") || {}).getAttribute ? el.querySelector(".jdgm-rev__rating").getAttribute("data-score") : 5),
        datetime: time ? time.getAttribute("datetime") : "",
        content: time ? time.getAttribute("data-content") : "",
        author: ((el.querySelector(".jdgm-rev__author") || {}).textContent || "").trim(),
        location: ((el.querySelector(".jdgm-rev__location") || {}).textContent || "").trim(),
        title: ((el.querySelector(".jdgm-rev__title") || {}).textContent || "").trim(),
        body: (el.querySelector(".jdgm-rev__body") || {}).innerHTML || "",
        badge: badge ? badge.getAttribute("data-badge-type") : null,
        pics: [],
      });
    });
    var gallery = [];
    var galleryData = widg.querySelector(".jdgm-gallery-data");
    if (galleryData) {
      try {
        JSON.parse(galleryData.getAttribute("data-json")).forEach(function (g) {
          (g.pictures_urls || []).forEach(function (p) { gallery.push({ review: g.uuid, compact: localPic(p.compact), original: localPic(p.original) }); });
          if (seen[g.uuid]) {
            // a review of the server list: its pictures come from the gallery data (the live runtime fills
            // the empty .jdgm-rev__pics of the server markup from it)
            reviews.forEach(function (r) {
              if (r.id === g.uuid && !r.pics.length) r.pics = (g.pictures_urls || []).map(function (p) { return { compact: localPic(p.compact), original: localPic(p.original) }; });
            });
            return;
          }
          seen[g.uuid] = 1;
          reviews.push({
            id: g.uuid,
            verified: !!g.verified_buyer,
            productTitle: root.getAttribute("data-product-title") || "",
            productUrl: "",
            score: Number(g.rating) || 5,
            datetime: String(g.created_at || "").replace(" UTC", "Z").replace(" ", "T"),
            content: g.created_at,
            author: g.reviewer_name || "Anonymous",
            location: g.location || "",
            title: g.title || "",
            body: g.body_html || "",
            badge: null,
            pics: (g.pictures_urls || []).map(function (p) { return { compact: localPic(p.compact), original: localPic(p.original) }; }),
          });
        });
      } catch { /* no gallery data */ }
    }

    // ---- markup ----
    function histogram() {
      // whitespace text nodes as in the live markup (inline-block rows: they shift the stars by ~2.6 px)
      return '<div class="jdgm-histogram jdgm-temp-hidden">  ' + rows.map(function (r) {
        return '<div class="jdgm-histogram__row" data-rating="' + r.rating + '" data-frequency="' + r.frequency + '" data-percentage="' + r.percentage +
          '">  <div class="jdgm-histogram__star" role="button" aria-label="' + r.percentage + "% (" + r.frequency + ") reviews with " + r.rating + ' star rating" tabindex="0">' + stars(r.rating) +
          '</div> <div class="jdgm-histogram__bar"> <div class="jdgm-histogram__bar-content" style="width: ' + r.percentage + '%;"> </div> </div>  <div class="jdgm-histogram__frequency">' + r.frequency + "</div> </div>  ";
      }).join("") + '<div class="jdgm-histogram__row jdgm-histogram__clear-filter" data-rating="null" tabindex="0">See all reviews</div> </div>';
    }
    // review keyword chips (Judge.me AI keywords, loaded from its API on the original; captured from the live pages)
    function keywordsHtml() {
      var list = KEYWORDS[currentHandle()];
      if (!list) return "";
      return '<div class="jdgm-keywords">\n  \n' + list.map(function (k) {
        return '    \n    <span role="button" tabindex="0" class="jdgm-chip" data-text="' + esc(k[0]) + '">\n      ' + esc(k[0]) + "\n      \n" +
          (k[1] ? "        (" + k[1] + ")\n      \n" : "") + "    </span>\n  \n";
      }).join("") + "</div>\n";
    }
    // summary block in the live widget's two markups (see STARS_IMG)
    function summaryInner() {
      var text = '<div class="jdgm-rev-widg__summary-text">Based on ' + count + " review" + (count === 1 ? "" : "s") + "</div>";
      if (STARS_IMG) {
        return '<div class="jdgm-rev-widg__summary-inner"><div class="jdgm-rev-widg__summary-stars"> <span class="jdgm-rev-widg__summary-stars-img" aria-label="Average rating is ' +
          avg + ' stars" role="img"> ' + stars(avg) + ' </span> <span class="jdgm-rev-widg__summary-average">' + avg + " out of 5</span></div>" + text + "</div>";
      }
      return '<div class="jdgm-rev-widg__summary-inner"> <div class="jdgm-rev-widg__summary-stars" aria-label="Average rating is ' + avg + ' stars" role="img"> ' + stars(avg) +
        ' <span class="jdgm-rev-widg__summary-average">' + avg + " out of 5</span></div> " + text + " </div>";
    }
    function galleryHtml() {
      // no customer media: the media row holds only the shop medals when the product has them (shaping-crop-top)
      if (!gallery.length) return MEDALS ? '<div class="jdgm-row-media">' + MEDALS + "</div>" : "";
      return '<div class="jdgm-row-media"><div class="jdgm-gallery-wrapper"><div class="jdgm-gallery-title">Customer photos &amp; videos</div><div class="jdgm-gallery" data-url="reviews/reviews_for_widget" data-per-page="10" data-loaded="true" data-id="gallery-data-0" data-setup-event="true">' +
        gallery.map(function (g) {
          return '<div class="jdgm-gallery__thumbnail-link"><div class="jdgm-gallery__thumbnail-wrapper"><img class="jdgm-gallery__thumbnail" alt="User picture" data-src="' + esc(g.compact) + '" data-mfp-src="' + esc(g.original) +
            '" data-review-id="' + esc(g.review) + '" src="' + esc(g.compact) + '"></div></div>';
        }).join("") + "</div></div>" + MEDALS + "</div>";
    }
    // review title tag and summary-star markup follow the product's server widget, as the live widget does
    // (office-elegance: <strong> + .jdgm-rev-widg__summary-stars-img; boy-short, shaping-crop-top,
    // bestseller-bundle-eu: <b> + stars directly in .jdgm-rev-widg__summary-stars)
    // shop medals: shown only when the product's server widget carries the (hidden) medals block, which the live
    // widget reveals as is (office-elegance, shaping-crop-top: yes; boy-short, bestseller-bundle-eu: no)
    var medalsEl = root.querySelector(".jdgm-medals-wrapper") || document.querySelector(".jdgm-medals-wrapper.jdgm-hidden");
    var MEDALS = medalsEl
      ? T.medals.replace(/data-updated-at="[^"]*"/, 'data-updated-at="' + (medalsEl.getAttribute("data-updated-at") || "") + '"')
      : "";
    var serverTitle = widg.querySelector(".jdgm-rev__title");
    var TITLE_TAG = serverTitle ? serverTitle.tagName.toLowerCase() : "strong";
    var STARS_IMG = !!widg.querySelector(".jdgm-rev-widg__summary-stars-img");
    function reviewHtml(r) {
      var pics = r.pics.length ? '<div class="jdgm-rev__pics">' + r.pics.map(function (p) {
        return '<a class="jdgm-rev__pic-link" href="' + esc(p.original) + '" target="_blank" data-mfp-src="' + esc(p.original) + '"><img class="jdgm-rev__pic-img" src="' + esc(p.compact) + '" alt="User picture"></a>';
      }).join("") + "</div>" : "";
      // whitespace text nodes as in the live widget markup (they take room between inline boxes)
      return '<div class="jdgm-rev jdgm-divider-top jdgm--done-setup" data-verified-buyer="' + r.verified + '" data-review-id="' + esc(r.id) + '" data-review-language="" data-product-title="' + esc(r.productTitle) +
        '" data-product-url="' + esc(r.productUrl) + '" data-thumb-up-count="0" data-thumb-down-count="0"> <div class="jdgm-rev__header"><div class="jdgm-row-product"></div><div class="jdgm-row-rating"><span class="jdgm-rev__rating" data-score="' + r.score +
        '" tabindex="0" aria-label="' + r.score + ' star review" role="img"> ' + stars(r.score) + ' </span><time class="jdgm-rev__timestamp" datetime="' + esc(r.datetime) + '" data-content="' + esc(r.content) + '">' + dateText(r.datetime) +
        '</time></div><div class="jdgm-row-profile"><div class="jdgm-rev__icon"></div><span class="jdgm-rev__author-wrapper"> <span class="jdgm-rev__author">' + esc(r.author) + "</span>   " +
        (r.verified ? '<span class="jdgm-rev__buyer-badge-wrapper"> <span class="jdgm-rev__buyer-badge"></span> </span>' : "") +
        '</span></div><div class="jdgm-row-extra"><span class="jdgm-rev__location"> ' + esc(r.location) + ' </span></div>         <div class="jdgm-rev__br"></div>   </div> <div class="jdgm-rev__content">   <' + TITLE_TAG + ' class="jdgm-rev__title">' + esc(r.title) +
        '</' + TITLE_TAG + '> <div class="jdgm-rev__body">' + r.body + '</div><div class="jdgm-rev__custom-form">  </div>' + pics + "   " +
        (r.badge === "review_collected_via_store_invitation"
          ? '<div class="jdgm-rev__transparency-badge-wrapper">  <div class="jdgm-rev__transparency-badge" data-badge-type="review_collected_via_store_invitation" style="display: inline-flex; align-items: center; padding: 4px 8px; margin-right: 2px; border-radius: 4px; border: 1px solid rgb(230, 230, 230); font-size: 12px; color: rgb(123, 123, 123);">Review collected via store invitation</div>  </div>'
          : "") +
        ' </div> <div class="jdgm-rev__actions"> <div class="jdgm-rev__social"></div> <div class="jdgm-rev__votes"></div> </div>  </div>';
    }

    var state = { page: 1, sort: "most-recent", query: "", rating: null };
    var PER_PAGE = 5;
    function visible() {
      var list = reviews.filter(function (r) {
        if (state.rating != null && Math.round(r.score) !== state.rating) return false;
        if (!state.query) return true;
        var q = state.query.toLowerCase();
        return (r.title + " " + r.body + " " + r.author).toLowerCase().indexOf(q) >= 0;
      });
      var byDate = function (a, b) { return String(b.datetime).localeCompare(String(a.datetime)); };
      if (state.sort === "highest-rating") list.sort(function (a, b) { return b.score - a.score || byDate(a, b); });
      else if (state.sort === "lowest-rating") list.sort(function (a, b) { return a.score - b.score || byDate(a, b); });
      else if (state.sort === "with-pictures") list = list.filter(function (r) { return r.pics.length; }).sort(byDate);
      else if (state.sort === "pictures-first") list.sort(function (a, b) { return (b.pics.length ? 1 : 0) - (a.pics.length ? 1 : 0) || byDate(a, b); });
      else list.sort(byDate);
      return list;
    }
    // the page carries only the first page of reviews for most products: keep the server's pagination row (the live
    // widget shows it as printed by the server); pages beyond the local reviews are not available (clicks ignored)
    var serverPaginate = widg.querySelector(".jdgm-paginate");
    var SERVER_PAGINATE = serverPaginate ? serverPaginate.outerHTML.replace("<div", '<div data-gfc-server-paginate=""') : "";
    function paginate(total) {
      var pages = Math.ceil(total / PER_PAGE);
      // widgets the live runtime re-renders (STARS_IMG markup, office-elegance) get Judge.me's button pagination
      if (SERVER_PAGINATE && !STARS_IMG && state.page === 1 && !state.query && state.rating == null) return SERVER_PAGINATE;
      if (pages <= 1) return "";
      var html = "";
      if (state.page > 1) {
        html += '<button type="button" class="jdgm-paginate__page jdgm-paginate__first-page" data-page="1" aria-label="Page 1"></button>' +
          '<button type="button" class="jdgm-paginate__page jdgm-paginate__prev-page" data-page="' + (state.page - 1) + '" aria-label="Page ' + (state.page - 1) + '"></button>';
      }
      var from = Math.max(1, Math.min(state.page - 1, pages - 2));
      for (var p = from; p <= Math.min(pages, from + 2); p++) {
        html += '<button type="button" class="jdgm-paginate__page ' + (p === state.page ? "jdgm-curt" : "") + '" data-page="' + p + '" aria-label="Page ' + p + '"' + (p === state.page ? ' aria-current="page"' : "") + ">" + p + "</button>";
      }
      if (state.page < pages) {
        html += '<button type="button" class="jdgm-paginate__page jdgm-paginate__next-page" data-page="' + (state.page + 1) + '" aria-label="Page ' + (state.page + 1) + '"></button>' +
          '<button type="button" class="jdgm-paginate__page jdgm-paginate__last-page" data-page="' + pages + '" aria-label="Page ' + pages + '"></button>';
      }
      return '<div class="jdgm-paginate" data-per-page="5" data-url="https://api.judge.me/reviews/reviews_for_widget">' + html + "</div>";
    }
    function bodyHtml() {
      var list = visible();
      var page = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
      return '<div class="jdgm-rev-widg__reviews">' + page.map(reviewHtml).join("") + "</div>" + paginate(list.length);
    }

    var styles = [].slice.call(widg.children).filter(function (c) { return c.tagName === "STYLE"; }).map(function (c) { return c.outerHTML; }).join("");
    var attrs = [].slice.call(widg.attributes).map(function (a) { return a.name + '="' + esc(a.value) + '"'; }).join(" ");
    if (legacy !== root) legacy.setAttribute("style", "");
    legacy.innerHTML = "<div " + attrs + ">" + styles +
      '<div class="jdgm-rev-widg__header"><h2 class="jdgm-rev-widg__title">' + esc(title.trim()) + '</h2><div class="jdgm-row-stars"><div class="jdgm-rev-widg__summary">' + summaryInner() + "</div>" + histogram() + T.writeLink + "</div>" + T.form + galleryHtml() +
      '<div class="jdgm-row-search"><div class="jdgm-review-search-wrapper"><input type="text" class="jdgm-review-search" name="Search" placeholder="Search" aria-label="Search"></div>' + keywordsHtml() + '</div>' + T.formDynamic + "</div>" +
      T.actions + '<div class="jdgm-rev-widg__body">' + bodyHtml() + '</div><div class="jdgm-rev-widg__paginate-spinner-wrapper"><div class="jdgm-spinner"></div></div></div>';
    root.classList.add("jdgm--done-setup-widget");

    var body = legacy.querySelector(".jdgm-rev-widg__body");
    function refresh() {
      body.innerHTML = bodyHtml();
    }
    legacy.addEventListener("click", function (e) {
      var t = e.target;
      var page = t.closest(".jdgm-paginate__page");
      if (page && page.closest("[data-gfc-server-paginate]") && Number(page.getAttribute("data-page")) > Math.ceil(visible().length / PER_PAGE)) {
        e.preventDefault();
        return;
      }
      if (page) {
        e.preventDefault();
        state.page = Number(page.getAttribute("data-page")) || 1;
        refresh();
        var top = legacy.querySelector(".jdgm-row-actions") || body;
        top.scrollIntoView({ block: "start" });
        return;
      }
      var chip = t.closest(".jdgm-chip");
      if (chip) {
        var input = legacy.querySelector(".jdgm-review-search");
        state.query = chip.getAttribute("data-text") || "";
        if (input) input.value = state.query;
        state.page = 1;
        refresh();
        return;
      }
      var write = t.closest(".jdgm-write-rev-link");
      if (write) {
        e.preventDefault();
        var formWrap = legacy.querySelector(".jdgm-form-wrapper");
        var open = formWrap.style.display === "none";
        formWrap.style.display = open ? "" : "none";
        write.setAttribute("aria-expanded", String(open));
        write.textContent = open ? "Cancel review" : "Write a review";
        return;
      }
      var row = t.closest(".jdgm-histogram__row");
      if (row) {
        var r = row.getAttribute("data-rating");
        state.rating = r === "null" ? null : Number(r);
        state.page = 1;
        refresh();
        return;
      }
      var star = t.closest(".jdgm-form__rating .jdgm-star");
      if (star) {
        e.preventDefault();
        var v = Number(star.getAttribute("data-alt"));
        star.parentNode.querySelectorAll(".jdgm-star").forEach(function (s) {
          var on = Number(s.getAttribute("data-alt")) <= v;
          s.className = "jdgm-star " + (on ? "jdgm--on" : "jdgm--off");
          s.setAttribute("aria-checked", String(Number(s.getAttribute("data-alt")) === v));
        });
        var input = star.parentNode.querySelector('input[name="score"]');
        if (input) input.value = v;
      }
    });
    legacy.addEventListener("change", function (e) {
      if (e.target.classList.contains("jdgm-sort-dropdown") && e.target.closest(".jdgm-row-actions")) {
        state.sort = e.target.value;
        state.page = 1;
        refresh();
      }
    });
    legacy.addEventListener("input", function (e) {
      if (e.target.classList.contains("jdgm-review-search")) {
        state.query = e.target.value.trim();
        state.page = 1;
        refresh();
      }
    });
    legacy.addEventListener("submit", function (e) {
      // reviews are not sent anywhere from the clone (no Judge.me API): the form just closes
      e.preventDefault();
      var wrap = e.target.closest(".jdgm-form-wrapper, .jdgm-form-dynamic-wrapper");
      if (wrap) wrap.style.display = "none";
    });
  }

  function init() {
    // a product page can carry several review widgets (bestseller-bundle-eu: in the recommendations section and in
    // an app-block section); the live runtime renders each of them
    var roots = [].slice.call(document.querySelectorAll(".jdgm-review-widget")).filter(function (r) { return r.querySelector(".jdgm-rev-widg"); });
    if (!roots.length) return;
    // product pages run Judge.me's widget v3 styles (linked by the page); the v2 sheet of the shared <head>
    // is not loaded there on the original
    document.querySelectorAll('link[href*="judgeme-858/assets/shopify_v2.css"]').forEach(function (l) { l.disabled = true; });
    loadTemplate(function () { roots.forEach(function (root) {
      build(root);
      // Judge.me widget_main.js: widget width 420 < w <= 680 -> --medium, w <= 420 -> --small (mobile)
      var w = root.getBoundingClientRect().width;
      if (w > 420 && w <= 680) root.classList.add("jdgm-review-widget--medium");
      if (w <= 420) root.classList.add("jdgm-review-widget--small");
    }); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
