(function () {
  "use strict";

  var DAYS = window.ADVENT_DAYS || [];
  var byDay = {};
  DAYS.forEach(function (d) { byDay[d.day] = d; });

  // ---------- settings ----------
  var params = new URLSearchParams(window.location.search);
  var PREVIEW = params.get("preview") === "true";
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduceMotion() { return reduceMotionQuery.matches; }

  var STORE_OPENED = "advent-for-dad:opened";
  var STORE_SNOW = "advent-for-dad:snow";

  var COLORS = ["#ffd60a", "#4cc9f0", "#2ed47f", "#c77dff", "#ff4d6d", "#ff8fab", "#ff9e00", "#ffffff"];

  // The drawer order on the house (mixed up like a real advent calendar).
  // "window" is the one decorative spot with a tree in it.
  var ORDER = [
    13, 4, 19, 8, 1, 16,
    10, 21, 6, "window", 15, 3,
    18, 11, 23, 2, 20, 7,
    5, 14, 9, 22, 12, 17
  ];

  // ---------- safe storage (never breaks the page) ----------
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    if (PREVIEW) return; // preview mode never saves anything
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  var opened = {};
  if (!PREVIEW) {
    try {
      var saved = JSON.parse(storeGet(STORE_OPENED) || "[]");
      if (Array.isArray(saved)) saved.forEach(function (n) { opened[n] = true; });
    } catch (e) { /* ignore */ }
  }
  function rememberOpened(day) {
    opened[day] = true;
    storeSet(STORE_OPENED, JSON.stringify(Object.keys(opened).map(Number)));
  }

  // ---------- date logic (visitor's own device date) ----------
  function isUnlocked(day) {
    if (PREVIEW) return true;
    var now = new Date();
    var month = now.getMonth(); // 0 = January, 11 = December
    if (month === 11) return now.getDate() >= day;
    if (month === 0) return true; // the fun lasts into January
    return false;
  }

  // ---------- party lights along the top ----------
  (function makeLights() {
    var wrap = document.querySelector(".lights");
    var count = Math.max(10, Math.round(window.innerWidth / 46));
    var html = "";
    for (var i = 0; i < count; i++) {
      var x = (i + 0.5) / count * 100;
      var sag = Math.sin((i + 0.5) / count * Math.PI) * 10; // follows the wire's curve
      var c = COLORS[i % 6];
      html += '<span style="left:' + x.toFixed(2) + '%;top:' + (4 + sag).toFixed(1) + 'px;background:' + c +
        ";color:" + c + ";animation-delay:" + ((i % 4) * 0.4).toFixed(1) + 's"></span>';
    }
    wrap.innerHTML = html;
  })();

  // ---------- build the house ----------
  var drawersEl = document.getElementById("drawers");
  var slot24 = document.getElementById("drawer-24-slot");

  function makeDrawer(day) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer drawer--c" + (day % 6);
    btn.dataset.day = day;
    btn.innerHTML =
      '<span class="drawer__front" aria-hidden="true">' +
        '<span class="drawer__num">' + day + "</span>" +
        '<span class="drawer__knob"></span>' +
      "</span>";
    return btn;
  }

  function makeDrawer24() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer drawer--24";
    btn.dataset.day = 24;
    btn.innerHTML =
      '<span class="drawer__front" aria-hidden="true">' +
        '<span class="drawer__knob drawer__knob--l"></span>' +
        '<span class="drawer__center">' +
          '<span class="drawer__num">24</span>' +
          '<span class="drawer__sub">Christmas Eve</span>' +
        "</span>" +
        '<span class="drawer__knob drawer__knob--r"></span>' +
        '<span class="ribbon"></span>' +
        '<svg class="bow" viewBox="0 0 70 50" focusable="false">' +
          '<path d="M35 22 C22 2 2 2 4 18 C6 32 24 30 35 22 Z" fill="#ff4d6d" stroke="#1b1b2f" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M35 22 C48 2 68 2 66 18 C64 32 46 30 35 22 Z" fill="#ff4d6d" stroke="#1b1b2f" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M14 14 C18 10 24 12 26 16 M56 14 C52 10 46 12 44 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<path d="M32 25 L22 47 L29 43 L32 48 Z M38 25 L48 47 L41 43 L38 48 Z" fill="#ff4d6d" stroke="#1b1b2f" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<ellipse cx="35" cy="22" rx="7" ry="6.5" fill="#ffd60a" stroke="#1b1b2f" stroke-width="3"/>' +
        "</svg>" +
      "</span>";
    return btn;
  }

  function makeWindow() {
    var w = document.createElement("div");
    w.className = "window";
    var dots = "";
    var spots = [[48, 26], [40, 44], [58, 48], [34, 64], [52, 66], [66, 70], [44, 80], [60, 82]];
    spots.forEach(function (p, i) {
      dots += '<i style="left:' + p[0] + "%;top:" + p[1] + "%;background:" + COLORS[i % 6] +
        ";animation-delay:" + (i * 0.25).toFixed(2) + 's"></i>';
    });
    w.innerHTML =
      '<span class="window__frame">' +
        '<span class="window__tree"></span>' +
        '<span class="window__dots">' + dots + "</span>" +
        '<span class="window__curtain window__curtain--l"></span>' +
        '<span class="window__curtain window__curtain--r"></span>' +
      "</span>";
    return w;
  }

  var drawerButtons = {};

  ORDER.forEach(function (item) {
    var cell = document.createElement("div");
    if (item === "window") {
      cell.setAttribute("role", "presentation");
      cell.appendChild(makeWindow());
    } else {
      cell.setAttribute("role", "listitem");
      var b = makeDrawer(item);
      drawerButtons[item] = b;
      cell.appendChild(b);
    }
    drawersEl.appendChild(cell);
  });

  var b24 = makeDrawer24();
  drawerButtons[24] = b24;
  slot24.appendChild(b24);

  function refreshDrawer(day) {
    var btn = drawerButtons[day];
    var unlocked = isUnlocked(day);
    var isOpen = !!opened[day];
    btn.classList.toggle("is-locked", !unlocked);
    btn.classList.toggle("is-open", isOpen && unlocked);
    var label = "December " + day + (day === 24 ? ", Christmas Eve" : "");
    if (!unlocked) label += ", not yet";
    else if (isOpen) label += ", opened";
    btn.setAttribute("aria-label", label);
  }

  Object.keys(drawerButtons).forEach(function (d) { refreshDrawer(Number(d)); });

  if (PREVIEW) document.getElementById("preview-badge").hidden = false;

  // ---------- toast ----------
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2800);
  }

  var NOT_YET = [
    "nice try 😏 come back on December ",
    "no peeking! that one opens December ",
    "patience, dad 🎅 December ",
    "locked tight 🔒 see you December "
  ];

  // ---------- confetti ----------
  function confetti(fromEl, amount) {
    if (reduceMotion() || typeof document.body.animate !== "function") return;
    var r = fromEl.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    for (var i = 0; i < amount; i++) {
      var p = document.createElement("span");
      p.className = "confetti";
      p.style.left = cx + "px";
      p.style.top = cy + "px";
      p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) { p.style.borderRadius = "50%"; p.style.height = "9px"; }
      document.body.appendChild(p);
      var angle = Math.random() * Math.PI * 2;
      var dist = 70 + Math.random() * 130;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 60;
      var spin = (Math.random() * 720 - 360) | 0;
      var a = p.animate([
        { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) rotate(" + spin / 2 + "deg)", opacity: 1, offset: 0.55 },
        { transform: "translate(calc(-50% + " + dx * 1.15 + "px), calc(-50% + " + (dy + 140) + "px)) rotate(" + spin + "deg)", opacity: 0 }
      ], { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
      a.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

  // ---------- modal ----------
  var modal = document.getElementById("modal");
  var card = modal.querySelector(".card");
  var cardDate = document.getElementById("card-date");
  var cardTitle = document.getElementById("card-title");
  var cardFigure = document.getElementById("card-figure");
  var cardImg = document.getElementById("card-img");
  var cardVia = document.getElementById("card-via");
  var cardLetter = document.getElementById("card-letter");
  var lastDrawer = null;
  var busy = false;

  // load each meme ahead of time once its drawer is unlocked, so it pops in instantly
  function preload(day) {
    var d = byDay[day];
    if (d && d.image) { var im = new Image(); im.src = d.image; }
  }

  function fillCard(day) {
    var d = byDay[day] || { title: "" };
    cardDate.textContent = "Dec " + day;
    cardTitle.textContent = d.title || "";
    var isLetter = !d.image;
    card.classList.toggle("is-letter", isLetter);
    cardFigure.hidden = isLetter;
    cardLetter.hidden = !isLetter;
    if (isLetter) {
      cardImg.removeAttribute("src");
      cardLetter.textContent = String(d.letter || "").trim();
      var isKo = d.lang === "ko";
      cardLetter.classList.toggle("ko", isKo);
      cardLetter.setAttribute("lang", isKo ? "ko" : "en");
    } else {
      cardImg.src = d.image;
      cardImg.alt = d.alt || "";
      cardVia.textContent = d.via ? "found via " + d.via : "";
    }
    card.scrollTop = 0;
  }

  function showModal() {
    modal.hidden = false;
    document.documentElement.classList.add("modal-open");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.add("is-shown"); });
    });
  }

  function focusClose() {
    var closeBtn = modal.querySelector(".card__close");
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
  }

  function flyCard(btn, done) {
    // A little card jumps out of the drawer, spins, and grows into the big card.
    modal.classList.add("is-flying");
    showModal();
    var from = btn.getBoundingClientRect();
    var to = card.getBoundingClientRect();
    var paper = document.createElement("div");
    paper.className = "paper-fly";
    paper.style.left = to.left + "px";
    paper.style.top = to.top + "px";
    paper.style.width = to.width + "px";
    paper.style.height = to.height + "px";
    document.body.appendChild(paper);

    var slipW = from.width * 0.68;
    var slipH = from.height * 0.3;
    var sx = slipW / to.width;
    var sy = slipH / to.height;
    var x0 = from.left + (from.width - slipW) / 2 - to.left;
    var y0 = from.top + from.height * 0.08 - to.top;
    var rise = Math.min(from.height * 1.1, 110);

    var anim = paper.animate([
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(" + sx + "," + sy + ") rotate(0deg)", opacity: 0.7 },
      { transform: "translate(" + x0 + "px," + (y0 - rise) + "px) scale(" + sx * 1.1 + "," + sy * 1.5 + ") rotate(-8deg)", opacity: 1, offset: 0.3 },
      { transform: "translate(0,0) scale(1.03,1.03) rotate(1deg)", opacity: 1, offset: 0.85 },
      { transform: "translate(0,0) scale(1,1) rotate(0deg)", opacity: 1 }
    ], { duration: 1000, easing: "cubic-bezier(.3,.6,.25,1)", fill: "forwards" });

    anim.onfinish = function () {
      modal.classList.remove("is-flying");
      requestAnimationFrame(function () {
        paper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" })
          .onfinish = function () { paper.remove(); };
        done();
      });
    };
  }

  function openDay(day) {
    if (busy) return;
    var btn = drawerButtons[day];
    if (!isUnlocked(day)) {
      showToast(NOT_YET[day % NOT_YET.length] + day);
      if (!reduceMotion()) {
        btn.classList.remove("is-nudged");
        void btn.offsetWidth;
        btn.classList.add("is-nudged");
        setTimeout(function () { btn.classList.remove("is-nudged"); }, 600);
      }
      return;
    }

    lastDrawer = btn;
    fillCard(day);
    rememberOpened(day);

    if (reduceMotion() || typeof document.body.animate !== "function") {
      refreshDrawer(day);
      showModal();
      focusClose();
      return;
    }

    busy = true;
    btn.classList.add("is-pulling");
    setTimeout(function () {
      confetti(btn, day === 24 ? 70 : 36);
      flyCard(btn, function () {
        refreshDrawer(day);
        focusClose();
        busy = false;
      });
    }, 480);
  }

  function closeModal() {
    if (modal.hidden || busy) return;
    modal.classList.remove("is-shown");
    document.documentElement.classList.remove("modal-open");
    var wait = reduceMotion() ? 0 : 400;
    setTimeout(function () {
      modal.hidden = true;
      if (lastDrawer) {
        lastDrawer.classList.remove("is-pulling");
        try { lastDrawer.focus({ preventScroll: true }); } catch (e) { lastDrawer.focus(); }
      }
    }, wait);
  }

  // ---------- the roof crew ----------
  var LINES = {
    santa: ["ho ho ho!", "nice list ✓", "cookies?", "busy month"],
    deer: ["boop!", "*blinks*", "nose: ON", "fly mode"],
    snowman: ["*tips hat*", "chilly!", "hat trick!", "stay cool"]
  };
  var BUBBLE_AT = { santa: [160, 40], deer: [380, 36], snowman: [420, 74] };
  var lineIndex = { santa: 0, deer: 0, snowman: 0 };
  var bubble = document.getElementById("bubble");
  var bubbleBox = document.getElementById("bubble-box");
  var bubbleTail = document.getElementById("bubble-tail");
  var bubbleMask = document.getElementById("bubble-mask");
  var bubbleText = document.getElementById("bubble-text");
  var bubbleTimer;

  function say(who) {
    var line = LINES[who][lineIndex[who]++ % LINES[who].length];
    bubbleText.textContent = line;
    var w = Math.max(96, line.length * 12 + 34);
    var at = BUBBLE_AT[who];
    var x = Math.min(Math.max(at[0] - w / 2, 6), 640 - w - 6);
    var y = at[1];
    bubbleBox.setAttribute("x", x);
    bubbleBox.setAttribute("y", y);
    bubbleBox.setAttribute("width", w);
    bubbleText.setAttribute("x", x + w / 2);
    bubbleText.setAttribute("y", y + 28);
    var tx = Math.min(Math.max(at[0] - 9, x + 12), x + w - 30);
    bubbleTail.setAttribute("d", "M" + tx + " " + (y + 38) + " l9 16 l9 -16 Z");
    bubbleMask.setAttribute("x", tx + 2);
    bubbleMask.setAttribute("y", y + 34);
    bubbleMask.setAttribute("width", 14);
    bubble.classList.add("is-shown");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("is-shown"); }, 1600);
  }

  function poke(el) {
    var who = el.getAttribute("data-crew");
    say(who);
    if (reduceMotion()) return;
    el.classList.remove("is-poked");
    void el.getBoundingClientRect();
    el.classList.add("is-poked");
    setTimeout(function () { el.classList.remove("is-poked"); }, 1000);
  }

  // ---------- events ----------
  document.addEventListener("click", function (e) {
    var drawer = e.target.closest(".drawer");
    if (drawer) { openDay(Number(drawer.dataset.day)); return; }
    var crew = e.target.closest(".crew");
    if (crew) { poke(crew); return; }
    if (e.target.closest("[data-close]")) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) {
      var crew = e.target.closest && e.target.closest(".crew");
      if (crew && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); poke(crew); }
      return;
    }
    if (e.key === "Escape" || e.key === "Esc") { closeModal(); return; }
    if (e.key === "Tab") {
      // keep focus inside the card
      e.preventDefault();
      modal.querySelector(".card__close").focus();
    }
  });

  // preload memes for every day that's already open (after the page settles)
  window.addEventListener("load", function () {
    setTimeout(function () {
      for (var d = 1; d <= 23; d++) if (isUnlocked(d)) preload(d);
    }, 600);
  });

  // ---------- snowfall ----------
  var canvas = document.getElementById("snow");
  var ctx = canvas.getContext && canvas.getContext("2d");
  var toggle = document.getElementById("snow-toggle");
  var toggleLabel = toggle.querySelector(".snow-toggle__label");
  var flakes = [];
  var running = false;
  var rafId = null;
  var W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.round(Math.min(40, Math.max(16, W / 36)));
    while (flakes.length < target) flakes.push(newFlake(true));
    flakes.length = target;
  }

  function newFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: 1 + Math.random() * 2.6,
      vy: 0.3 + Math.random() * 0.6,
      sway: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      a: 0.5 + Math.random() * 0.45
    };
  }

  var last = 0;
  function tick(t) {
    if (!running) return;
    var dt = last ? Math.min((t - last) / 16.67, 3) : 1;
    last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += 0.01 * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.phase) * f.sway * 0.35 * dt;
      if (f.y > H + 10) { flakes[i] = newFlake(false); continue; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  function setSnow(on, save) {
    if (!ctx) on = false;
    running = on;
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    toggle.setAttribute("aria-label", on ? "Snow is on. Turn snow off" : "Snow is off. Turn snow on");
    toggleLabel.textContent = on ? "snow on" : "snow off";
    if (save) storeSet(STORE_SNOW, on ? "on" : "off");
    cancelAnimationFrame(rafId);
    if (on) {
      canvas.style.display = "";
      last = 0;
      rafId = requestAnimationFrame(tick);
    } else {
      if (ctx) ctx.clearRect(0, 0, W, H);
      canvas.style.display = "none";
    }
  }

  resize();
  window.addEventListener("resize", resize);

  var snowPref = storeGet(STORE_SNOW);
  var snowOn = snowPref ? snowPref === "on" : !reduceMotion();
  setSnow(snowOn, false);

  toggle.addEventListener("click", function () { setSnow(!running, true); });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(rafId); }
    else if (running) { last = 0; rafId = requestAnimationFrame(tick); }
  });

  if (reduceMotionQuery.addEventListener) {
    reduceMotionQuery.addEventListener("change", function () {
      if (reduceMotion()) setSnow(false, false);
    });
  }
})();
