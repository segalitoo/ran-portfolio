/* Home hero: a continuous flow of work frames, right to left, in depth.
   Each depth is split into horizontal bands. Every band spawns its next frame
   just past the right edge when the previous frame in that band has moved a
   random gap clear, so frames keep coming at scattered heights and sizes and
   same-depth frames never overlap. Motion is WAAPI on transform (compositor),
   one rAF loop only decides when to spawn. Speeds, widths and gaps are the
   depth tables below. Keep ORDER in sync with the group-order script in
   index.html and assets/focus-carry.js. */
(function () {
  'use strict';
  var ORDER = { def: ['g1', 'g2', 'g3', 'g5'], ops: ['g1', 'g2', 'g5', 'g3'], ai: ['g3', 'g2', 'g5', 'g1'], design: ['g1', 'g3', 'g2', 'g5'] };
  var GROUPS = {
    g1: ['g1-website', 'g1-email', 'g1-portal', 'g1-library', 'g1-icons'],
    g2: ['g2-workflow', 'g2-brief', 'g2-mint', 'g2-studio', 'g2-blueprint'],
    g3: ['g3-keyart', 'g3-guests', 'g3-lobby', 'g3-calm'],
    g5: ['g5-naymo', 'g5-zoom', 'g5-shhh']
  };
  var DIR = 'images/hero-drift/';
  var BREAK = 1080;
  /* Per depth: groups (indexes into the view order), widths, band count,
     edge-to-edge gap range in px, speed in px/s, opacity. */
  var DESK = [
    { g: [0, 1], w: [184, 164, 148, 132], bands: 3, gap: [64, 220], speed: 20, op: 1 },
    { g: [2], w: [140, 126, 112], bands: 2, gap: [240, 480], speed: 13, op: 0.5 },
    { g: [3], w: [92, 80], bands: 2, gap: [340, 680], speed: 8, op: 0.85, blur: 1 }
  ];
  var PHONE = [
    { g: [0, 1], w: [99, 90, 82], bands: 2, gap: [22, 84], speed: 12, op: 1 },
    { g: [2, 3], w: [74, 66], bands: 2, gap: [60, 160], speed: 7, op: 0.5 }
  ];

  /* Seeded random, so the still state is the same every visit. */
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* The flow, with no DOM: used for the page and for measuring coverage. */
  function Flow(cfg, FW, H, order, seed) {
    var r = rng(seed || 7), t = 0, live = [], self = this;
    /* Gaps shrink on narrow fields so no full-height empty column opens (reference field 860 px desktop, 390 px phone). */
    var GS = Math.min(1, FW / (H > 200 ? 860 : 390));
    this.live = live;
    var depths = cfg.map(function (D, d) {
      var list = []; D.g.forEach(function (i) { list = list.concat(GROUPS[order[i]]); });
      /* Desktop: keep 20px clear under the nav and 16px above the hero's bottom edge. */
      var PT = H > 200 ? 20 : 0, PB = H > 200 ? 16 : 0, bh = (H - PT - PB) / D.bands, bands = [];
      for (var b = 0; b < D.bands; b++) bands.push({ top: PT + b * bh, h: bh, right: 0, t: 0, gap: 0 });
      return { D: D, d: d, list: list, q: 0, bands: bands };
    });
    /* Next frame in page order with no copy anywhere in the field (all depths);
       else the first whose nearest copy is at least MIN_DUP px from the spawn point;
       else none: the band waits and tries again on the next check. */
    var MIN_DUP = Math.max(FW * 0.5, 240);
    function pick(dep, x, force) {
      var n = dep.list.length, best = null, bestD = -1;
      for (var k = 0; k < n; k++) {
        var name = dep.list[(dep.q + k) % n], near = Infinity;
        live.forEach(function (f) { if (f.name === name) near = Math.min(near, Math.abs(self.x(f) - x)); });
        if (near === Infinity) { dep.q = (dep.q + k + 1) % n; return name; }
        if (near > bestD) { bestD = near; best = k; }
      }
      if (bestD < MIN_DUP && !force) return null;
      var nm = dep.list[(dep.q + best) % n]; dep.q = (dep.q + best + 1) % n; return nm;
    }
    function make(dep, band, x, force) {
      var name = pick(dep, x, force); if (!name) return null;
      var D = dep.D, w = D.w[Math.floor(r() * D.w.length)], h = w / 1.5;
      var y = band.top + r() * Math.max(0, band.h - h);
      var f = { name: name, d: dep.d, x0: x, t0: t, w: w, h: h, y: y, speed: D.speed };
      band.right = x + w; band.t = t; band.gap = (D.gap[0] + r() * (D.gap[1] - D.gap[0])) * GS;
      live.push(f); if (self.onSpawn) self.onSpawn(f);
      return f;
    }
    this.x = function (f, at) { return f.x0 - f.speed * ((at === undefined ? t : at) - f.t0); };
    /* Fill the field at t = 0: every band laid out from a random start left of the fade to past the right edge. */
    this.warm = function () {
      depths.forEach(function (dep) {
        dep.bands.forEach(function (band) {
          var x = -r() * dep.D.w[0] - 40;
          while (x < FW) { make(dep, band, x, true); x = band.right + band.gap; }
        });
      });
    };
    /* Advance the clock; spawn wherever a band has room at the right edge. */
    this.step = function (dt) {
      t += dt;
      for (var i = live.length - 1; i >= 0; i--) { var f = live[i]; if (self.x(f) + f.w < 0) { live.splice(i, 1); if (self.onGone) self.onGone(f); } }
      depths.forEach(function (dep) {
        dep.bands.forEach(function (band) {
          var right = band.right - dep.D.speed * (t - band.t);
          if (right + band.gap <= FW) make(dep, band, Math.max(FW, right + band.gap));
        });
      });
    };
    this.time = function () { return t; };
  }
  window.__hdFlow = Flow; window.__hdCfg = { DESK: DESK, PHONE: PHONE, ORDER: ORDER };

  var field, io, raf, flow, last = 0, running = false, lastW = 0, timer;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function sizeFor(w) { var px = w * (window.devicePixelRatio || 1); return px <= 200 ? 200 : px <= 320 ? 320 : px <= 480 ? 480 : 720; }

  function build() {
    var hero = document.querySelector('.o-hero'), lede = document.getElementById('heroLede');
    if (!hero || !lede) return;
    stop();
    var phone = window.innerWidth <= BREAK;
    if (field && field.parentNode) field.parentNode.removeChild(field);
    field = document.createElement('div'); field.className = 'hd-field'; field.setAttribute('aria-hidden', 'true');
    if (phone) lede.parentNode.insertBefore(field, lede.nextSibling); else hero.appendChild(field);
    var rect = field.getBoundingClientRect(), FW = rect.width, H = rect.height; lastW = window.innerWidth;
    if (!FW || !H) return;
    var order = ORDER[document.documentElement.getAttribute('data-focus')] || ORDER.def;
    flow = new Flow(phone ? PHONE : DESK, FW, H, order, 7);
    var cfg = phone ? PHONE : DESK;
    flow.onSpawn = function (f) {
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.setAttribute('fetchpriority', 'low');
      im.className = 'hd-f d' + f.d; im.style.zIndex = 3 - f.d;   /* nearer always on top */
      im.style.width = f.w + 'px'; im.style.opacity = cfg[f.d].op;
      im.src = DIR + f.name + '-' + (cfg[f.d].blur ? '200b' : sizeFor(f.w)) + '.webp';
      var x = flow.x(f);
      im.style.transform = 'translate3d(' + x + 'px,' + f.y + 'px,0)';
      field.appendChild(im); f.el = im;
      if (!reduce.matches) startAnim(f);
    };
    flow.onGone = function (f) { if (f.anim) f.anim.cancel(); if (f.el && f.el.parentNode) f.el.parentNode.removeChild(f.el); };
    flow.warm();
    if (reduce.matches) return;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else stop(true); }); });
      io.observe(field);
    } else go();
  }
  function startAnim(f) {
    var x = flow.x(f), dist = x + f.w;
    if (dist <= 1) return;   /* already past the left edge: the flow removes it on the next step */
    f.anim = f.el.animate([{ transform: 'translate3d(' + x + 'px,' + f.y + 'px,0)' }, { transform: 'translate3d(' + (-f.w) + 'px,' + f.y + 'px,0)' }],
      { duration: dist / f.speed * 1000, easing: 'linear', fill: 'forwards' });
  }
  function tick() {
    var now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    flow.step(dt);
  }
  function go() {
    if (running || !flow) return; running = true;
    flow.live.forEach(function (f) { if (f.anim) f.anim.play(); else if (f.el) startAnim(f); });
    last = performance.now(); raf = setInterval(tick, 200);
  }
  function stop(keep) {
    if (raf) clearInterval(raf); raf = 0; running = false;
    if (keep && flow) flow.live.forEach(function (f) { if (f.anim) f.anim.pause(); });
    if (!keep && io) { io.disconnect(); io = null; }
  }
  document.addEventListener('visibilitychange', function () { if (!flow || reduce.matches) return; if (document.hidden) stop(true); else if (field && field.getBoundingClientRect().bottom > 0) go(); });
  function start() { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(build, 0); }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(function () { if (window.innerWidth !== lastW) build(); }, 250); });
})();
