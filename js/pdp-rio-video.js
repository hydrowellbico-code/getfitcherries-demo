/*
 * Rio gallery videos without the app's remote player page: the gallery app embeds its video player as an
 * <iframe src="https://pwzcdn.com/rio-store/prod/video-player/index.html?payload=…">. Here that iframe never
 * loads: it is swapped for a native <video> built from the same payload (local sources, poster, controls,
 * loop, muted, autoplay) — the element the app itself renders in its HTML5-player mode.
 * Loaded (blocking) right before the Rio app block on product pages.
 */
(function () {
  "use strict";
  var PLAYER = /pwzcdn\.com\/rio-store\/prod\/video-player\//;

  function payloadOf(src) {
    try {
      return JSON.parse(decodeURIComponent(String(src).split("payload=")[1] || ""));
    } catch {
      return null;
    }
  }

  function toVideo(iframe, src) {
    var p = payloadOf(src);
    var video = document.createElement("video");
    if (iframe.id) video.id = iframe.id;
    if (iframe.className) video.className = iframe.className;
    video.setAttribute("style", iframe.getAttribute("style") || "width: 100%; height: 100%;");
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    if (p) {
      if (p.controls !== false) video.controls = true;
      if (p.loop) video.loop = true;
      if (p.muted) {
        video.muted = true;
        video.setAttribute("muted", "");
      }
      if (p.poster) video.poster = p.poster;
      (p.sources || []).forEach(function (s) {
        var url = s.url || s.src;
        if (!url || /\.m3u8(\?|$)/.test(url)) return;
        var source = document.createElement("source");
        source.src = url;
        if (s.mimeType || s.mime_type) source.type = s.mimeType || s.mime_type;
        video.appendChild(source);
      });
      if (p.autoPlay) {
        video.autoplay = true;
        var play = video.play();
        if (play && play.catch) play.catch(function () {});
      }
    }
    return video;
  }

  // keep the remote URL from ever being requested: the src is parked on a data attribute
  var setAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (this instanceof HTMLIFrameElement && String(name).toLowerCase() === "src" && PLAYER.test(String(value))) {
      return setAttr.call(this, "data-rio-player", value);
    }
    return setAttr.apply(this, arguments);
  };
  var desc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src");
  if (desc && desc.set) {
    Object.defineProperty(HTMLIFrameElement.prototype, "src", {
      configurable: true,
      enumerable: desc.enumerable,
      get: function () { return this.getAttribute("data-rio-player") || desc.get.call(this); },
      set: function (v) {
        if (PLAYER.test(String(v))) setAttr.call(this, "data-rio-player", v);
        else desc.set.call(this, v);
      },
    });
  }

  // the lightbox gets the player as an HTML string (innerHTML / insertAdjacentHTML)
  var PLAYER_ATTR = /(<iframe\b[^>]*?)\ssrc=("|')(https:\/\/pwzcdn\.com\/rio-store\/prod\/video-player\/[^"']*)\2/gi;
  function parkHtml(html) {
    return typeof html === "string" && html.indexOf("pwzcdn.com") >= 0 ? html.replace(PLAYER_ATTR, '$1 data-rio-player=$2$3$2') : html;
  }
  var inner = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  if (inner && inner.set) {
    Object.defineProperty(Element.prototype, "innerHTML", {
      configurable: true,
      enumerable: inner.enumerable,
      get: inner.get,
      set: function (v) { inner.set.call(this, parkHtml(v)); },
    });
  }
  var adjacent = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (pos, html) {
    return adjacent.call(this, pos, parkHtml(html));
  };

  function swap(root) {
    var list = root.querySelectorAll ? root.querySelectorAll("iframe[data-rio-player]") : [];
    if (root.matches && root.matches("iframe[data-rio-player]")) list = [root];
    [].forEach.call(list, function (iframe) {
      if (!iframe.parentNode) return;
      iframe.parentNode.replaceChild(toVideo(iframe, iframe.getAttribute("data-rio-player")), iframe);
    });
  }
  new MutationObserver(function (records) {
    records.forEach(function (r) {
      [].forEach.call(r.addedNodes, function (n) { if (n.nodeType === 1) swap(n); });
      if (r.type === "attributes" && r.target.matches && r.target.matches("iframe[data-rio-player]")) swap(r.target);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-rio-player"] });
})();

