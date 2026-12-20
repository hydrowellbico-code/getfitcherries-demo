/*
 * Alia "Tap to drop" popup, rebuilt locally (shell area). No call to alia-prod: the flow config and the app's own
 * stylesheets captured on the live site (public/js/shell-alia-data.js) are rendered with the same markup the Alia
 * runtime produces (classes, ids, roles), and the interactions are local:
 *   Plinko (always lands on "10% Off + Free Bras", probability 1 in the config) -> mini quiz -> email -> phone -> code.
 * Trigger: 5 s on page, once per session. Closing turns it into the "Mystery Discount" floating button (its own
 * close icon dismisses it), like the original.
 */
(function () {
  var D = window.__SHELL_ALIA__;
  if (!D || window.__shellAliaLoaded) return;
  window.__shellAliaLoaded = true;

  var ROOT_ID = "alia-root-376146";
  var STATE_KEY = "gfc_alia_state";
  var CODE = "CHERRIES10";
  var BTN_CLASS =
    "flex text-center duration-200 gap-2 justify-center items-center line-clamp-1 transition-[transform,color,background-color,opacity,box-shadow] cursor-pointer disabled:pointer-events-none w-full shiny alia-style-button-primary shiny";
  var CLOSE_SVG =
    '<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" font-size="inherit" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>';
  var COPY_SVG =
    '<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"></path></svg>';
  var LAYOUT_INLINE =
    "inset: unset; z-index: unset; width: 100%; height: 100%; max-width: unset; max-height: unset; min-width: unset; min-height: unset; rotate: unset; transform: unset; transform-origin: unset;";
  var TOAST =
    '<div class="fixed top-4 w-80 max-h-16 overflow-hidden p-4 bg-accent-900 text-accent-foreground rounded-lg transition-all duration-200 ease-in shadow-lg pointer-events-none" style="z-index: 2147483647; left: 50%; transform: translateX(-50%) translateY(-8rem); opacity: 0;"></div>';

  var steps = D.popup.steps;
  var layouts = {};
  D.popup.layouts.forEach(function (l) {
    layouts[l.id] = l;
  });

  function getState() {
    try {
      return JSON.parse(sessionStorage.getItem(STATE_KEY) || "null");
    } catch {
      return null;
    }
  }
  function setState(s) {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify(s));
    } catch {
      /* storage unavailable: state lives for this page only */
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function classesOf(node, extra) {
    var c = ((node.styles && node.styles.classes) || []).slice();
    if (extra) c.unshift(extra);
    return c.join(" ");
  }

  var state = getState() || { mode: "pending", step: 0, endsAt: 0, answer: null };
  var vars = {};

  // ------------------------------------------------------------------ markup (same structure as the Alia runtime)

  function markdown(md) {
    md = md.replace(/\{\{question_text\}\}/g, vars.question_text || "").replace(/\{\{sms_consent\}\}/g, "");
    if (/^\+ /.test(md)) return "<ul>\n<li>" + md.slice(2) + "</li>\n</ul>";
    return md ? "<p>" + md + "</p>" : "";
  }

  function countdownText() {
    var left = Math.max(0, Math.round((state.endsAt - Date.now()) / 1000));
    return Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2);
  }

  function render(n, ctx) {
    var node = n.node || {};
    var kids = Array.isArray(n.children) ? n.children : n.children ? [n.children] : [];
    var inner = function () {
      return kids.map(function (k) { return render(k, ctx); }).join("");
    };
    switch (node.type) {
      case "div":
        return '<div id="' + n.id + '" class="' + classesOf(node, node.sharedStyle ? "alia-style-" + node.sharedStyle : "") + '">' + inner() + "</div>";
      case "outlet":
        return ctx.outlet();
      case "image":
        return '<img id="' + n.id + '" src="' + esc(node.source) + '" alt="' + esc(node.alt || "") + '" class="' + classesOf(node) + '">';
      case "icon":
        return '<div tabindex="0" role="button" aria-disabled="false" id="' + n.id + '" aria-label="Close popup" class="' + classesOf(node) + '" data-alia-close><div class="flex flex-col justify-center">' + CLOSE_SVG + "</div></div>";
      case "countdown":
        return '<div id="' + n.id + '" class="' + classesOf(node) + '" data-alia-countdown><p>' + countdownText() + "</p></div>";
      case "text": {
        var shared = node.sharedStyle;
        var heading = shared === "heading-1" ? 1 : shared === "heading-2" || shared === "heading-default" ? 2 : 0;
        return '<div id="' + n.id + '" class="' + classesOf(node, shared ? "alia-style-" + shared : "") + '"' + (heading ? ' role="heading" aria-level="' + heading + '"' : "") + ">" + markdown(node.markdown || "") + "</div>";
      }
      case "button": {
        var text = (node.text || "").replace(/\{\{answer_text\}\}/g, ctx.answerText || "");
        var right = node.rightIcon === "close" ? '<span class="flex flex-col justify-center" data-alia-dismiss>' + CLOSE_SVG + "</span>" : "";
        return '<button class="' + BTN_CLASS + '" aria-disabled="false" id="' + n.id + '" type="' + (node.submit ? "submit" : "button") + '"' + (ctx.action ? ' data-alia-action="' + ctx.action + '"' : "") + ">" + esc(text) + right + "</button>";
      }
      case "plinko":
        return (
          '<div id="' + n.id + '" tabindex="0" role="button" aria-label="Plinko game - click to drop the ball" aria-describedby="' + n.id + '-prizes" style="cursor: pointer;" data-alia-plinko><canvas width="420" height="462" style="display: block; width: 100%; height: auto; aspect-ratio: 420 / 462; border-radius: 12px;"></canvas></div><span id="' + n.id + '-prizes" hidden="">Prizes: ' +
          esc(node.buckets.map(function (b) { return b.label; }).join(", ")) +
          '</span><div role="status" aria-live="polite" class="sr-only"></div>'
        );
      case "question":
        vars.question_text = node.questionText;
        return inner();
      case "questionAnswer":
        return render({ id: n.id, node: node.button }, { answerText: node.answerText, action: "next" });
      case "form":
        return '<form id="' + n.id + '" class="flex flex-col gap-3 ' + classesOf(node) + '" data-alia-form novalidate>' + inner() + "</form>";
      case "emailInput":
        return '<label class="text-primary-500 focus-within:text-accent transition duration-150 flex flex-col gap-1 items-stretch"><input class="transition duration-150 alia-style-input focus-within:ring-2 outline-none !normal-case" id="' + n.id + '" placeholder="' + esc(node.placeholder || "") + '" autocomplete="email" name="email" aria-label="Email" aria-required="true"></label>';
      case "phoneInput":
        return '<label class="text-primary-500 focus-within:text-accent transition duration-150 flex flex-col gap-1 items-stretch"><input class="transition duration-150 alia-style-input focus-within:ring-2 outline-none !normal-case" id="' + n.id + '" type="tel" placeholder="' + esc(node.placeholder || "") + '" autocomplete="tel" name="phone" aria-label="Phone" aria-required="true"></label>';
      case "copy":
        return '<div id="' + n.id + '" class="' + classesOf(node) + '" role="button" tabindex="0" aria-label="Copy code" data-alia-copy><span>' + CODE + "</span>" + COPY_SVG + "</div>";
      default:
        return inner();
    }
  }

  function stepHtml(index) {
    var step = steps[index];
    return step.children.map(function (c) { return render(c, { outlet: function () { return ""; } }); }).join("");
  }

  function isDesktop() {
    return window.matchMedia("(min-width: 1024px)").matches;
  }

  var root = null;
  var timer = null;

  function ensureAssets() {
    if (document.getElementById("shell-alia-styles")) return;
    var font = document.createElement("style");
    font.id = "shell-alia-styles";
    font.textContent = D.font;
    document.head.appendChild(font);
    if (!document.querySelector('link[href*="family=Poppins"]')) {
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css?family=Poppins:400,500,600,700,800,900";
      document.head.appendChild(link);
    }
  }

  function styles() {
    return '<style id="customer-app-css-376146">' + D.css[0] + "</style>";
  }
  function tailStyles() {
    return "<style>" + D.css[1] + "</style><style>" + D.css[2] + "</style>";
  }

  function mount(html, rootStyle, dialog) {
    unmount();
    root = document.createElement("div");
    root.id = ROOT_ID;
    root.setAttribute("style", rootStyle);
    root.setAttribute("tabindex", "-1");
    if (dialog) {
      root.setAttribute("aria-modal", "true");
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-label", "Promotional popup");
    }
    root.innerHTML = styles() + html + tailStyles();
    document.body.appendChild(root);
    bind();
  }

  function unmount() {
    if (timer) clearInterval(timer);
    timer = null;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function showStep(index) {
    ensureAssets();
    state.mode = "popup";
    state.step = index;
    setState(state);
    var layout = layouts[steps[index].layouts[isDesktop() ? "1024" : "default"]] || layouts[steps[index].layouts["default"]];
    var top = layout.children;
    // same layout already on screen: only the step content (outlet) changes, the layout stays (no fade of the page)
    var current = root && root.getAttribute("role") === "dialog" ? root.querySelector('[id="' + top.id + '"]') : null;
    if (current) {
      var holder = null;
      (function find(n) {
        var kids = Array.isArray(n.children) ? n.children : n.children ? [n.children] : [];
        kids.forEach(function (k) {
          if (k.node && k.node.type === "outlet") holder = n.id;
          else find(k);
        });
      })(top);
      var box = holder && root.querySelector('[id="' + holder + '"]');
      if (box) {
        var keep = [];
        for (var c = 0; c < box.children.length; c++) if (box.children[c].tagName === "IMG") keep.push(box.children[c]);
        box.innerHTML = "";
        keep.forEach(function (img) { box.appendChild(img); });
        box.insertAdjacentHTML("beforeend", stepHtml(index));
        bindCanvas();
        return;
      }
    }
    var body = render(top, { outlet: function () { return stepHtml(index); } });
    // the layout root carries the runtime's inline reset and the fade-in class
    body = body.replace('<div id="' + top.id + '" class="' + classesOf(top.node) + '">', '<div id="' + top.id + '" class="' + classesOf(top.node) + '" style="' + LAYOUT_INLINE + '">');
    mount(
      '<div id="alia-popup-root-' + top.id + '" class="w-full h-full">' + TOAST + body + "</div>",
      "position: fixed; outline: none; display: block; inset: 0px; width: 100%; height: 100%; z-index: 2147483647;",
      true,
    );
    timer = setInterval(tick, 1000);
    try {
      root.focus({ preventScroll: true });
    } catch {
      /* focus is best effort */
    }
  }

  function showFloating() {
    ensureAssets();
    state.mode = "floating";
    setState(state);
    var step = steps.filter(function (s) { return s.isFloatingButton; })[0];
    var layout = layouts[step.layouts["default"]];
    var top = layout.children;
    var body = render(top, { outlet: function () { return render(step.children[0], { action: "reopen" }); } });
    body = body.replace('<div id="' + top.id + '" class="' + classesOf(top.node) + '">', '<div id="' + top.id + '" class="' + classesOf(top.node) + '" style="' + LAYOUT_INLINE + '">');
    mount(
      '<div id="alia-popup-root-' + top.id + '" class="w-full h-full" style="">' + TOAST + body + "</div>",
      "position: fixed; outline: none; display: block; left: 16px; right: auto; bottom: 16px; z-index: 9;",
      false,
    );
  }

  function tick() {
    if (!root) return;
    var els = root.querySelectorAll("[data-alia-countdown] p");
    for (var i = 0; i < els.length; i++) els[i].textContent = countdownText();
  }

  function nextStep() {
    var i = state.step + 1;
    while (steps[i] && steps[i].isFloatingButton) i++;
    if (steps[i]) showStep(i);
  }

  // ------------------------------------------------------------------ interactions

  function bind() {
    root.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-alia-dismiss]")) {
        e.stopPropagation();
        state.mode = "closed";
        setState(state);
        unmount();
        return;
      }
      if (t.closest("[data-alia-close]")) {
        showFloating();
        return;
      }
      var btn = t.closest("button[data-alia-action]");
      if (btn) {
        var action = btn.getAttribute("data-alia-action");
        if (action === "next") nextStep();
        if (action === "reopen") showStep(state.step || 0);
        return;
      }
      var copy = t.closest("[data-alia-copy]");
      if (copy && navigator.clipboard) navigator.clipboard.writeText(CODE).catch(function () {});
      var shop = t.closest("button");
      if (shop && /Shop now/i.test(shop.textContent || "")) {
        state.mode = "closed";
        setState(state);
        window.open("/collections/all-products", "_self");
        return;
      }
      if (t.closest("button") && /Try your luck/i.test(t.closest("button").textContent || "")) drop();
      else if (t.closest("[data-alia-plinko]")) drop();
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.mode === "popup") showFloating();
    });
    root.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = e.target.querySelector("input");
      var v = (input && input.value.trim()) || "";
      var ok = input && input.name === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : v.replace(/\D/g, "").length >= 6;
      if (!ok) {
        input.classList.add("alia-error");
        input.focus();
        return;
      }
      nextStep();
    });
    bindCanvas();
  }

  function bindCanvas() {
    plinko = null;
    var canvas = root && root.querySelector("[data-alia-plinko] canvas");
    if (canvas) {
      plinko = makePlinko(canvas);
      plinko.draw(null);
      // bucket labels are drawn in Poppins: redraw once the web font is available
      if (document.fonts && document.fonts.load) {
        document.fonts.load("16px Poppins").then(function () {
          if (plinko && !dropping) plinko.draw(null);
        });
      }
    }
  }

  // ------------------------------------------------------------------ Plinko board (canvas, 420 x 462)

  var plinko = null;
  function makePlinko(canvas) {
    var ctx = canvas.getContext("2d");
    var W = 420, H = 462, ROWS = 7, GAP = 52.5, ROW_H = 58, TOP = 36, PEG_R = 5, BALL_R = 9;
    var node = steps[0].children[1].children[2].node;
    var buckets = node.buckets;
    var slotW = W / buckets.length;
    var labelTop = 412;
    function pegs() {
      var out = [];
      for (var r = 0; r < ROWS; r++) {
        var n = r + 2;
        var x0 = W / 2 - ((n - 1) * GAP) / 2;
        for (var i = 0; i < n; i++) out.push([x0 + i * GAP, TOP + r * ROW_H]);
      }
      return out;
    }
    var P = pegs();
    function wrap(text, max) {
      var words = text.split(" "), lines = [], line = "";
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + " " + words[i] : words[i];
        if (ctx.measureText(test).width > max && line) {
          lines.push(line);
          line = words[i];
        } else line = test;
      }
      lines.push(line);
      return lines;
    }
    function draw(ball) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#000";
      P.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], PEG_R, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      ctx.lineWidth = 1;
      for (var s = 0; s <= buckets.length; s++) {
        var x = Math.min(W - 0.5, Math.max(0.5, s * slotW));
        ctx.beginPath();
        ctx.moveTo(x, labelTop);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      ctx.fillStyle = "#000";
      ctx.font = "16px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      buckets.forEach(function (b, i) {
        var lines = wrap(b.label, slotW - 6);
        var cy = labelTop + (H - labelTop) / 2;
        lines.forEach(function (l, j) {
          ctx.fillText(l, i * slotW + slotW / 2, cy + (j - (lines.length - 1) / 2) * 20);
        });
      });
      if (ball) {
        ctx.fillStyle = "rgb(244, 198, 207)";
        ctx.beginPath();
        ctx.arc(ball[0], ball[1], BALL_R, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // path: bounce off one peg per row, drifting towards the winning bucket (probability 1 in the config)
    function path(target) {
      var tx = target * slotW + slotW / 2;
      var pts = [[W / 2 + (Math.random() - 0.5) * 6, -BALL_R]];
      var x = W / 2;
      for (var r = 0; r < ROWS; r++) {
        var y = TOP + r * ROW_H - PEG_R - BALL_R;
        var remaining = ROWS - r;
        var dir = tx < x ? -1 : 1;
        if (Math.abs(tx - x) < GAP / 2 * remaining * 0.5 && Math.random() < 0.35) dir = -dir;
        pts.push([x, y]);
        x = Math.max(BALL_R, Math.min(W - BALL_R, x + (dir * GAP) / 2));
      }
      pts.push([tx, labelTop - BALL_R - 2]);
      pts.push([tx, H - BALL_R - 6]);
      return pts;
    }
    function animate(target, done) {
      var pts = path(target), seg = 0, t0 = null, DUR = 230;
      function frame(ts) {
        if (!root || !canvas.isConnected) return;
        if (t0 == null) t0 = ts;
        var k = Math.min(1, (ts - t0) / DUR);
        var a = pts[seg], b = pts[seg + 1];
        var x = a[0] + (b[0] - a[0]) * k;
        var y = a[1] + (b[1] - a[1]) * (k * k) - Math.sin(Math.PI * k) * (seg > 0 && seg < pts.length - 2 ? 10 : 0);
        draw([x, y]);
        if (k >= 1) {
          seg++;
          t0 = ts;
          if (seg >= pts.length - 1) return done();
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    return { draw: draw, animate: animate, buckets: buckets, wait: (node.waitDuration || 1.5) * 1000 };
  }

  var dropping = false;
  function drop() {
    if (!plinko || dropping) return;
    dropping = true;
    var target = 0;
    plinko.buckets.forEach(function (b, i) {
      if (b.probability > plinko.buckets[target].probability) target = i;
    });
    var status = root.querySelector('[role="status"]');
    plinko.animate(target, function () {
      if (status) status.textContent = plinko.buckets[target].label;
      setTimeout(function () {
        dropping = false;
        nextStep();
      }, plinko.wait);
    });
  }

  // ------------------------------------------------------------------ start

  function start() {
    if (state.mode === "closed") return;
    if (state.mode === "floating" || state.mode === "popup") {
      showFloating();
      return;
    }
    var delay = 5000;
    (D.triggers.triggers || []).forEach(function (t) {
      (t.conds || []).forEach(function (c) {
        if (c.type === "timeOnPage" && c.delay != null) delay = c.delay * 1000;
      });
    });
    setTimeout(function () {
      if (getState() && getState().mode !== "pending") return;
      state.endsAt = Date.now() + 60 * 1000;
      showStep(0);
    }, delay);
  }

  window.addEventListener("resize", function () {
    if (state.mode === "popup" && root) {
      var want = steps[state.step].layouts[isDesktop() ? "1024" : "default"];
      if (!root.querySelector('[id="' + (layouts[want] && layouts[want].children.id) + '"]')) showStep(state.step);
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
