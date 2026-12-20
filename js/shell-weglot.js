/*
 * Weglot language switcher of the footer Orbe bar (Weglot runtime removed: no translation service).
 * Reproduces what weglot.min.js + its default_dropdown switcher render on the original in English: the same
 * <style id="weglot-switcher-*"> rules (captured from the live page, reference/dims/weglot-switcher.css) and the
 * same markup appended to the Orbe footer form (#md-footer-selector__form__id), flags served locally.
 * Behaviour as on the original dropdown: click opens / closes the list (wg-up / wg-down, width set to the list's
 * width), outside click and Escape close it. Picking a language closes the list and keeps English (the store's
 * HTML is English and the clone ships no translations).
 */
(function () {
  var COMMON = ".wg-default,\n.wg-default .country-selector {\n  position: fixed;\n  bottom: 0px;\n  right: 20px;\n}\n";
  var DROPDOWN = ".weglot_switcher.default_dropdown {\n\ttext-align: left;\n\tposition: relative;\n\twidth: auto;\n\tfont-size: 13px;\n}\n\n.weglot_switcher.default_dropdown div.language-list {\n\tpadding: 0px;\n\tz-index: 2147483647;\n\tlist-style: none;\n\tmargin: 0;\n}\n\n.weglot_switcher.default_dropdown li {\n\tmargin: 0px;\n\tpadding: 0px;\n}\n\n.weglot_switcher.default_dropdown a {\n\tcolor: black;\n\toutline: none;\n\ttext-decoration: none;\n\tfloat: none !important;\n\tdisplay: flex;\n}\n\n.weglot_switcher.default_dropdown a:focus {\n\toutline: none;\n}\n\n.weglot_switcher.default_dropdown a {\n\theight: 37px;\n\talign-items: center;\n\tpadding: 0 15px 0 10px;\n\twhite-space: nowrap;\n}\n\n.weglot_switcher.default_dropdown :not(.wgcurrent) a {\n\twidth: max-content;\n\tbox-sizing: border-box;\n}\n\n.weglot_switcher.default_dropdown.wg-default {\n\tposition: fixed;\n\tbottom: 0px;\n\tright: 20px;\n}\n\n.weglot_switcher.default_dropdown.wg-default.weglot-container--left  {\n\tleft: 20px;\n\tright: auto;\n}\n\n.weglot_switcher.default_dropdown.wg-default  a {\n\tfont-size: 13px;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent a {\n\tpadding-right: 40px;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent {\n\tborder: 1px solid #8c8c8c;\n\tlist-style: none;\n\tcursor: pointer;\n}\n\n.weglot_switcher.default_dropdown div.language-list {\n\tposition: absolute;\n\tdisplay: block;\n\tmin-width: 100%;\n\tmax-height: 300px;\n\tborder: 1px solid #8c8c8c;\n\tbackground: white;\n\tbox-sizing: border-box;\n\toverflow-y: auto;\n\tz-index: 1;\n}\n\n.weglot_switcher.default_dropdown .language-list div {\n\twidth: auto;\n\tlist-style-type: none;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent:after {\n\tdisplay: inline-block;\n\tposition: absolute;\n\tbottom: 0;\n\tright: 10px;\n\twidth: 15px;\n\theight: 39px;\n\tbackground-position: center;\n\tbackground-size: 11px;\n\tbackground-image: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgdmlld0JveD0iMCAwIDI4NC45IDI4NC45Ij48cGF0aCBkPSJNMjgyIDc2LjVsLTE0LjItMTQuM2E5IDkgMCAwIDAtMTMuMSAwTDE0Mi41IDE3NC40IDMwLjMgNjIuMmE5IDkgMCAwIDAtMTMuMiAwTDMgNzYuNWE5IDkgMCAwIDAgMCAxMy4xbDEzMyAxMzNhOSA5IDAgMCAwIDEzLjEgMGwxMzMtMTMzYTkgOSAwIDAgMCAwLTEzeiIvPjwvc3ZnPg==);\n\tbackground-repeat: no-repeat;\n\tcolor: #272e31;\n\tline-height: 37px;\n\tcontent: \"\" !important;\n\ttransition: all 200ms;\n}\n\n.weglot_switcher.default_dropdown.closed div.language-list {\n\tdisplay: none;\n}\n\n.weglot_switcher.default_dropdown.closed .wgcurrent:after {\n\ttransform: rotate(-90deg);\n}\n\n.weglot_switcher.default_dropdown a:hover {\n\tcolor: #004d80;\n}\n\n.weglot_switcher.default_dropdown .wg-li.focus a {\n\tcolor: #004d80;\n}\n\n.weglot_switcher.default_dropdown div {\n\ttop: 37px;\n\tbottom: auto;\n}\n\n.weglot_switcher.default_dropdown .wg-switcher-watermark a {\n\tfont-size: 14px;\n\tcolor: black;\n}\n\n.weglot_switcher.default_dropdown .wg-switcher-watermark a:hover {\n\tcolor: #004d80;\n}\n\n.weglot_switcher.default_dropdown.wg-up div {\n\tbottom: 37px;\n\ttop: auto;\n}\n\n.weglot_switcher.default_dropdown a {\n\tfont-size: 13px;\n}\n\n.weglot_switcher.default_dropdown a img.wg-flag {\n\theight: 30px;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent {\n\theight: 38px;\n\tdisplay: flex;\n\talign-items: center;\n}\n\n.weglot_switcher.default_dropdown a {\n\theight: 38px;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent:after {\n\theight: 38px;\n\tbackground-size: 9px;\n}\n\n.weglot_switcher.default_dropdown .wgcurrent a {\n\tpadding-right: 40px;\n\tpadding-left: 10px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n.weglot_switcher.default_dropdown *, .weglot_switcher.default_dropdown *::before, .weglot_switcher.default_dropdown *::after {\n\ttransition: none !important;\n\tanimation: none !important;\n}\n}";
  var MARKUP = "<div class=\"weglot-container\" data-switcher-id=\"1\" id=\"weglot-switcher-1\"><div data-wg-notranslate=\"true\" aria-label=\"Language Switcher: English\" aria-expanded=\"false\" aria-haspopup=\"listbox\" aria-controls=\"language-list\" role=\"combobox\" tabindex=\"0\" class=\"weglot_switcher default_dropdown closed wg-down\"><div data-l=\"en\" tabindex=\"-1\" role=\"combobox\" aria-activedescendant=\"\" aria-label=\"Language selected: English\" aria-expanded=\"false\" aria-controls=\"weglot-listbox\" class=\"language-option en wgcurrent active-language wg-flags\"><a target=\"_self\" id=\"weglot-language-en\" lang=\"en\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/gb.svg\" width=\"24\" height=\"24\" alt=\"Flag: English\" class=\"wg-flag\">English</a></div><div role=\"listbox\" aria-label=\"Language list\" class=\"language-list\" style=\"display: none;\"><div data-l=\"de\" tabindex=\"-1\" role=\"option\" id=\"wg-de\" class=\"language-option de wg-flags\"><a href=\"#\" id=\"weglot-language-de\" lang=\"de\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/de.svg\" width=\"24\" height=\"24\" alt=\"Flag: Deutsch\" class=\"wg-flag\">Deutsch</a></div><div data-l=\"fr\" tabindex=\"-1\" role=\"option\" id=\"wg-fr\" class=\"language-option fr wg-flags\"><a href=\"#\" id=\"weglot-language-fr\" lang=\"fr\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/fr.svg\" width=\"24\" height=\"24\" alt=\"Flag: Français\" class=\"wg-flag\">Français</a></div><div data-l=\"pl\" tabindex=\"-1\" role=\"option\" id=\"wg-pl\" class=\"language-option pl wg-flags\"><a href=\"#\" id=\"weglot-language-pl\" lang=\"pl\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/pl.svg\" width=\"24\" height=\"24\" alt=\"Flag: Polski\" class=\"wg-flag\">Polski</a></div><div data-l=\"it\" tabindex=\"-1\" role=\"option\" id=\"wg-it\" class=\"language-option it wg-flags\"><a href=\"#\" id=\"weglot-language-it\" lang=\"it\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/it.svg\" width=\"24\" height=\"24\" alt=\"Flag: Italiano\" class=\"wg-flag\">Italiano</a></div><div data-l=\"sv\" tabindex=\"-1\" role=\"option\" id=\"wg-sv\" class=\"language-option sv wg-flags\"><a href=\"#\" id=\"weglot-language-sv\" lang=\"sv\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/se.svg\" width=\"24\" height=\"24\" alt=\"Flag: Svenska\" class=\"wg-flag\">Svenska</a></div><div data-l=\"da\" tabindex=\"-1\" role=\"option\" id=\"wg-da\" class=\"language-option da wg-flags\"><a href=\"#\" id=\"weglot-language-da\" lang=\"da\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/dk.svg\" width=\"24\" height=\"24\" alt=\"Flag: Dansk\" class=\"wg-flag\">Dansk</a></div><div data-l=\"es\" tabindex=\"-1\" role=\"option\" id=\"wg-es\" class=\"language-option es wg-flags\"><a href=\"#\" id=\"weglot-language-es\" lang=\"es\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/es.svg\" width=\"24\" height=\"24\" alt=\"Flag: Español\" class=\"wg-flag\">Español</a></div><div data-l=\"nl\" tabindex=\"-1\" role=\"option\" id=\"wg-nl\" class=\"language-option nl wg-flags\"><a href=\"#\" id=\"weglot-language-nl\" lang=\"nl\" tabindex=\"-1\"><img src=\"/getfitcherries-demo/weglot/flags/circle/nl.svg\" width=\"24\" height=\"24\" alt=\"Flag: Nederlands\" class=\"wg-flag\">Nederlands</a></div></div></div></div>";
  function addStyle(id, text) {
    if (document.getElementById(id)) return;
    var s = document.createElement("style");
    s.id = id;
    s.textContent = text;
    document.head.appendChild(s);
  }
  function close(sw) {
    var list = sw.querySelector(".language-list");
    sw.classList.add("closed");
    sw.style.width = "";
    if (!sw.getAttribute("style")) sw.removeAttribute("style");
    list.style.display = "none";
    sw.setAttribute("aria-expanded", "false");
    sw.querySelector(".wgcurrent").setAttribute("aria-expanded", "false");
  }
  function open(sw) {
    var list = sw.querySelector(".language-list");
    var r = sw.getBoundingClientRect();
    var up = window.innerHeight - r.bottom < 300 && r.top > window.innerHeight - r.bottom;
    sw.classList.remove("closed", "wg-up", "wg-down");
    sw.classList.add(up ? "wg-up" : "wg-down");
    list.style.display = "block";
    sw.style.width = Math.max(sw.offsetWidth, list.offsetWidth) + "px";
    sw.setAttribute("aria-expanded", "true");
    sw.querySelector(".wgcurrent").setAttribute("aria-expanded", "true");
  }
  function mount() {
    var form = document.getElementById("md-footer-selector__form__id");
    if (!form || form.querySelector("#weglot-switcher-1")) return;
    form.insertAdjacentHTML("beforeend", MARKUP);
    var sw = form.querySelector(".weglot_switcher");
    sw.addEventListener("click", function (e) {
      e.preventDefault();
      var opt = e.target.closest(".language-list .language-option");
      if (opt || !sw.classList.contains("closed")) close(sw);
      else open(sw);
    });
    sw.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close(sw);
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sw.classList.contains("closed") ? open(sw) : close(sw); }
    });
    document.addEventListener("click", function (e) {
      if (!sw.contains(e.target) && !sw.classList.contains("closed")) close(sw);
    });
  }
  // weglot.min.css (local copy of cdn.weglot.com/weglot.min.css?v=11; its unused sprite-flag images are dropped),
  // appended to <head> by the runtime on the original (after the theme / app stylesheets)
  if (!document.querySelector('link[href^="/getfitcherries-demo/weglot/weglot.min.css"]')) {
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "/getfitcherries-demo/weglot/weglot.min.css?v=11";
    document.head.appendChild(l);
  }
  addStyle("weglot-switcher-common", COMMON);
  addStyle("weglot-switcher-default_dropdown", DROPDOWN);
  mount();
  // the Orbe runtime builds (and may rebuild) the footer form after load
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
})();
