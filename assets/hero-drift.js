/* Home hero: work frames, loose elements, icons and doodles drift left to right (Addendum 8).
   Every item has its own speed, drawn from its kind's range: doodles and icons fastest, loose
   elements in between, thumbnails slowest (bigger thumbnails lean slower). There are no lanes or
   depths: each item gets its own height in the field. Overtaking is solved at spawn time: a new
   item enters only at a height and speed that keep it clear of everything of its class for as
   long as both are on screen (its path and theirs are straight lines, so this is exact). Classes:
   solids (thumbnails, loose elements and icons) never touch each other; doodles never touch each
   other and pass behind everything. Motion is WAAPI on transform, one timer decides spawns.
   The flow is computed mirrored (spawns at the right, moves left); sx() mirrors it onto the screen.
   Keep ORDER in sync with the group-order script in index.html and assets/focus-carry.js. */
(function () {
  'use strict';
  var ORDER = { def: ['g1', 'g2', 'g3', 'g4', 'g5'], ops: ['g1', 'g2', 'g5', 'g3', 'g4'], ai: ['g3', 'g4', 'g2', 'g5', 'g1'], design: ['g1', 'g4', 'g3', 'g2', 'g5'] };
  var GROUPS = {
    g1: ['g1-website', 'g1-email', 'g1-portal', 'g1-library'],
    g2: ['g2-workflow', 'g2-brief', 'g2-mint', 'g2-studio', 'g2-blueprint'],
    g3: ['g3-keyart', 'g3-chart', 'g3-lobby'],
    g4: [],
    g5: ['g5-naymo', 'g5-shhh']
  };
  var LOOSE_BY = {
    g1: ['ic-user', 'pp-a', 'ic-idmag', 'pp-big', 'ic-upgrade', 'chip-dark', 'ic-faceid', 'pp-b', 'pp-c'],
    g2: [],
    g3: ['tm-calm', 'bb-mango', 'tm-tense', 'bb-shelly', 'tm-heavy', 'bb-coral', 'tm-clear'],
    g4: [],
    g5: ['zoom-panel']
  };
  var P = 'images/hero-loose/';
  /* s = height as a share of the slot height (slot w / 1.5); ar = width / height; bw = width as a share of the slot (lines). */
  var LOOSE = {
    'bb-mango': { src: P + 'bb-mango.webp', ar: 723 / 720 * 1.25, s: 0.6, kind: 'char', rot: -3, ground: 'leaf' },
    'bb-shelly': { src: P + 'bb-shelly.webp', ar: 511 / 720 * 1.25, s: 0.6, kind: 'char', rot: 2, ground: 'oval' },
    'bb-coral': { src: P + 'bb-coral.webp', ar: 851 / 720 * 1.25, s: 0.5, kind: 'char', rot: 0, ground: 'wide' },
    'tm-calm': { mood: 'calm', bw: 1.0, kind: 'mood' },
    'tm-tense': { mood: 'tense', bw: 0.9, kind: 'mood' },
    'tm-heavy': { mood: 'heavy', bw: 0.95, kind: 'mood' },
    'tm-clear': { mood: 'clear', bw: 0.95, kind: 'mood' },
    'pp-a': { src: P + 'pp-a.webp', ar: 0.9799, s: 0.98, kind: 'person' },
    'pp-b': { src: P + 'pp-b.webp', ar: 0.9811, s: 1.0, kind: 'person' },
    'pp-c': { src: P + 'pp-c.webp', ar: 0.963, s: 1.0, kind: 'person' },
    'pp-big': { src: P + 'pp-big.webp', ar: 1.1632, s: 1.0, kind: 'person' },
    'ic-user': { src: P + 'ic-user.svg', ar: 1, s: 0.6, kind: 'icon' },
    'ic-idmag': { src: P + 'ic-idmag.svg', ar: 180 / 189, s: 0.7, kind: 'icon' },
    'ic-upgrade': { src: P + 'ic-upgrade.svg', ar: 1, s: 0.7, kind: 'icon' },
    'ic-faceid': { src: P + 'ic-faceid.svg', ar: 1, s: 0.6, kind: 'icon' },
    'chip-dark': { src: P + 'chip-dark.svg', ar: 1, s: 1.0, kind: 'chip' },
    'zoom-panel': { src: P + 'zoom-panel.webp', ar: 1422 / 1932, s: 1.05, kind: 'panel' },
    'ih-nadia': { src: P + 'ih-nadia.webp', ar: 231 / 240, s: 0.95, kind: 'person' }
  };
  /* Inhouse goes where its card is: INHOUSE_IN is 'g5' (Side projects) today; 'g2' also works. Its frames and Nadia move
     together. Each frame goes in at its index in the group's list (inserted in this order). The card picture leads, so it
     is seen about as soon as the other mid-queue frames; the others are spread so two Inhouse frames rarely meet.
     All are real Inhouse work: the card picture, the landing's "Your seat" team, and a Sumday ad (the brand made in it). */
  var INHOUSE_IN = 'g5', INHOUSE_AT = [['inhouse', 0], ['inhouse-seat', 2], ['inhouse-sumday-tax', 4]];
  INHOUSE_AT.forEach(function (a) { GROUPS[INHOUSE_IN].splice(a[1], 0, a[0]); });
  LOOSE_BY[INHOUSE_IN].unshift('ih-nadia');
  /* The opening, in screen order from the right edge: website, library, the chart frame, the studio frame; the Zoom panel is the first loose element. */
  /* Addendum 9: each ?focus= view opens with its own track. The opening is also the hero pile
     (assets/hero-pile.js), so these are the first things a visitor of that view sees. The DARK
     spacing rule still applies to openers (fits() holds a dark one until there is room). */
  var OPEN_BY = {
    def: ['g1-website', 'g1-library', 'g3-chart', 'g2-studio'],
    design: ['g1-website', 'g3-keyart', 'g1-email', 'g3-chart'],
    ops: ['g2-workflow', 'g1-portal', 'g2-brief', 'g1-email'],
    ai: ['g3-keyart', 'g3-chart', 'g2-workflow', 'g2-mint']
  };
  var VIEW = ORDER[document.documentElement.getAttribute('data-focus')] ? document.documentElement.getAttribute('data-focus') : 'def';
  /* The first loose element stays the Zoom panel in every view: loose elements move faster than
     thumbnails, so a forced first one has usually left the field by the end of warm(); per-view
     loose openers were tried and did not hold. Loose elements follow the view's group order. */
  var OPEN = OPEN_BY[VIEW], OPEN_L = 'zoom-panel';
  var BINGO = { 'g3-keyart': 1, 'g3-lobby': 1 };
  /* Frames that read dark (mean luminance under 0.4): two never come within DARK px of each other, however their speeds differ. */
  var DARK = { 'g1-library': 1, 'g2-mint': 1, 'g3-chart': 1, 'g5-naymo': 1, 'inhouse': 1 };
  var DIR = 'images/hero-drift/';
  var BREAK = 1080;
  /* Per layout. Speeds in px/s, [min, max] per kind; every item draws its own. n = items of the kind on screen, on average.
     w = thumbnail widths (loose elements size off the same slots); dd = doodle widths; pad = clear space top and bottom;
     gx / gy = least gap between two items of one class (px); dark = least gap between two dark thumbnails. */
  var CFG = {
    desk: { pad: [20, 16], w: [172, 160, 148, 136, 124, 112, 100], dd: [40, 33, 27],
      v: { F: [22, 31], L: [30, 42], S: [44, 60], D: [40, 56] }, n: { F: 6, L: 3.2, S: 2.4, D: 4 }, gx: 28, gy: 14, dark: 120 },
    tab: { pad: [0, 0], w: [99, 90, 82], dd: [27, 22],
      v: { F: [16, 23], L: [23, 31], S: [32, 44], D: [30, 40] }, n: { F: 4.2, L: 2, S: 1.4, D: 2.4 }, gx: 16, gy: 6, dark: 80 },
    phone: { pad: [14, 14], w: [184, 170, 156, 142], dd: [44, 37, 31],
      v: { F: [17, 24], L: [24, 32], S: [32, 44], D: [30, 42] }, n: { F: 3, L: 1.9, S: 1.3, D: 2.6 }, gx: 18, gy: 10, dark: 90 }
  };
  /* Stacking: smalls behind, solids in front. Loose elements above thumbnails only by order; they never touch. */
  var Z = { D: 1, S: 2, F: 4, L: 4 };
  var SAME = 1.5;
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function interleave(groups, src) {
    var ls = groups.map(function (g) { return src[g].slice(); }), out = [];
    for (var k = 0; ls.some(function (a) { return a.length; }); k++) { var a = ls[k % ls.length]; if (a.length) out.push(a.shift()); }
    return out;
  }

  /* The flow, with no DOM: used for the page and for measuring. */
  function Flow(C, FW, H, order, seed) {
    var r = rng(seed || 7), t = 0, live = [], self = this, warming = false, nFrames = 0, nBingo = 0;
    var loose = interleave(order, LOOSE_BY);
    var lists = {
      F: interleave(order, GROUPS),
      L: loose.filter(function (n) { var k = LOOSE[n].kind; return k !== 'icon' && k !== 'chip'; }),
      S: loose.filter(function (n) { var k = LOOSE[n].kind; return k === 'icon' || k === 'chip'; }),
      D: window.__doodle ? window.__doodle.names.map(function (n) { return 'dd-' + n; }) : []
    };
    var q = { F: 0, L: 0, S: 0, D: 0 }, next = { F: 0, L: 0.8, S: 0.3, D: 0 };
    var PT = C.pad[0], PB = C.pad[1], wMin = Math.min.apply(null, C.w), wMax = Math.max.apply(null, C.w);
    this.live = live;
    function cls(k) { return k === 'D' ? 'small' : 'solid'; }   /* icons keep clear of thumbnails too; only doodles pass behind */
    function mean(k) { var v = C.v[k]; return (v[0] + v[1]) / 2; }
    /* Average time between spawns so that n items of the kind are on screen. */
    function every(k) { return C.n[k] ? (FW + 120) / (mean(k) * C.n[k]) : Infinity; }
    this.x = function (f, at) { return f.x0 - f.speed * ((at === undefined ? t : at) - f.t0); };
    this.sx = function (f, at) { return FW - self.x(f, at) - f.w; };
    /* Size of an item: thumbnails take a width; loose elements and icons size off a slot; doodles take their own widths. */
    function size(k, name) {
      if (k === 'D') { var w = C.dd[Math.floor(r() * C.dd.length)]; return [w, w / window.__doodle.ar(name.slice(3))]; }
      var sw = C.w[Math.floor(r() * C.w.length)];
      if (k === 'F') return [sw, sw / 1.5];
      var L = LOOSE[name];
      if (L.bw) { var lw = sw * L.bw; return [lw, lw / (L.mood ? window.__mood.ar(L.mood) : L.ar)]; }
      var h = sw / 1.5 * L.s; return [h * L.ar, h];
    }
    function speed(k, w) {
      var v = C.v[k];
      if (k !== 'F') return v[0] + r() * (v[1] - v[0]);
      /* Thumbnails: bigger leans slower (55%), the rest is chance (45%), so no two share a pace for long. */
      var big = wMax > wMin ? (w - wMin) / (wMax - wMin) : 0.5;
      return v[0] + (v[1] - v[0]) * (0.55 * (1 - big) + 0.45 * r());
    }
    /* Will a new item (entering now at x = FW, speed v, rows y..y+h) stay clear of live item j until j has left?
       Both move on straight lines, so the gap is linear in time: check it now and at the moment j leaves. */
    function clearOf(j, v, w, y, h, gx, gy, ignoreY) {
      if (!ignoreY && (y + h + gy <= j.y || j.y + j.h + gy <= y)) return true;
      var xj = self.x(j), gap0 = FW - (xj + j.w);
      if (gap0 < gx) return false;
      if (v <= j.speed) return true;
      var tLeave = (xj + j.w) / j.speed;
      return gap0 - (v - j.speed) * tLeave >= gx;
    }
    function fits(k, name, v, w, y, h) {
      var c = cls(k);
      for (var i = 0; i < live.length; i++) {
        var j = live[i];
        if (cls(j.k) === c && !clearOf(j, v, w, y, h, C.gx, C.gy, false)) return false;
        if (DARK[name] && DARK[j.name] && !clearOf(j, v, w, y, h, C.dark, 0, true)) return false;
        /* No pairs: an item never shares a pace (within SAME px/s) with anything whose rows it meets. */
        if (Math.abs(v - j.speed) < SAME && y < j.y + j.h + C.gy && j.y < y + h + C.gy) return false;
      }
      return true;
    }
    function isLive(n) { return live.some(function (f) { return f.name === n; }); }
    /* Next name of the kind in page order that is not on screen and is allowed now. */
    function names(k) {
      var list = lists[k], out = [];
      for (var i = 0; i < list.length && out.length < 3; i++) {
        var n = list[(q[k] + i) % list.length];
        if (isLive(n)) continue;
        if (k === 'F' && warming && BINGO[n] && (nBingo >= 1 || nFrames < 5)) continue;
        out.push([n, (q[k] + i) % list.length]);
      }
      return out;
    }
    function spawn(k, forced, vForced) {
      var cand = forced ? [[forced, -1]] : names(k);
      for (var c = 0; c < cand.length; c++) {
        var name = cand[c][0];
        for (var tries = 0; tries < 14; tries++) {
          var wh = size(k, name), w = wh[0], h = wh[1], room = H - PT - PB;
          if (h > room) { w = w * room / h; h = room; }
          var y = PT + r() * (room - h), v = vForced || speed(k, w);
          if (!fits(k, name, v, w, y, h)) continue;
          var f = { name: name, k: k, x0: FW, t0: t, w: w, h: h, y: y, speed: v };
          live.push(f);
          if (cand[c][1] >= 0) q[k] = (cand[c][1] + 1) % lists[k].length;
          if (warming && k === 'F') { nFrames++; if (BINGO[name]) nBingo++; }
          if (self.onSpawn) self.onSpawn(f);
          return f;
        }
      }
      return null;
    }
    /* The opening: the first thumbnails are OPEN, in order, at speeds 2 px/s apart and falling (none overtakes the one before);
       the first loose element is OPEN_L. A held opener (a dark one waiting for room) holds the kind's queue. */
    var opened = 0, openedL = lists.L.indexOf(OPEN_L) < 0;
    function schedule() {
      ['D', 'S', 'L', 'F'].forEach(function (k) {
        if (!lists[k].length || t < next[k]) return;
        var f;
        if (k === 'F' && opened < OPEN.length) {
          while (opened < OPEN.length && lists.F.indexOf(OPEN[opened]) < 0) opened++;
          if (opened < OPEN.length) { f = spawn('F', OPEN[opened], C.v.F[1] - opened * 2); if (f) opened++; }
          else f = spawn(k);
        } else if (k === 'L' && !openedL) { f = spawn('L', OPEN_L); if (f) openedL = true; }
        else f = spawn(k);
        next[k] = f ? t + every(k) * (0.55 + 0.9 * r()) : t + 0.25;
      });
    }
    this.step = function (dt) {
      t += dt;
      for (var i = live.length - 1; i >= 0; i--) { var f = live[i]; if (self.x(f) + f.w < 0) { live.splice(i, 1); if (self.onGone) self.onGone(f); } }
      schedule();
    };
    /* Fill the field before the first paint by running the flow from empty, without DOM, until the
       first opening thumbnail (the website) is 24 px from the right edge. */
    this.warm = function () {
      warming = true;
      var hold = self.onSpawn, web = null; self.onSpawn = null;
      for (var guard = 0; guard < 6000; guard++) {
        self.step(0.05);
        if (!web) web = live.filter(function (f) { return f.name === OPEN[0]; })[0] || null;
        if (web && self.sx(web) + web.w >= FW - 24) break;
      }
      self.onSpawn = hold; warming = false;
    };
    this.time = function () { return t; };
  }
  window.__hdFlow = Flow; window.__hdCfg = { CFG: CFG, ORDER: ORDER, DARK: DARK };

  var field, fieldW = 0, io, raf, flow, last = 0, running = false, lastW = 0, timer;
  /* Addendum 9: held = the flow clock is paused (no tick, no spawns, nothing leaves), set by
     __hd.pause() while the hero pile is up. manual = a controller (hero-pile.js) draws the items
     itself, so no WAAPI drift is started; it reads each item's drift position from __hd.sx(). */
  var held = false, manual = null;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function sizeFor(w) { var px = w * (window.devicePixelRatio || 1); return px <= 200 ? 200 : px <= 320 ? 320 : px <= 480 ? 480 : 720; }
  function makeEl(f) {
    var L = LOOSE[f.name], im, dd = f.name.indexOf('dd-') === 0;
    if (dd) { im = window.__doodle.el(f.name.slice(3), !reduce.matches); }
    else if (L && L.mood) { im = window.__mood.el(L.mood, !reduce.matches); }
    else if (L && L.ground) { im = document.createElement('div'); var g = document.createElement('i'), ci = new Image(); ci.alt = ''; ci.decoding = 'async'; ci.src = L.src; g.className = 'hd-g'; im.appendChild(g); im.appendChild(ci); }
    else { im = new Image(); im.alt = ''; im.decoding = 'async'; im.setAttribute('fetchpriority', 'low'); im.src = L ? L.src : DIR + f.name + '-' + sizeFor(f.w) + '.webp'; }
    im.setAttribute('class', dd ? im.getAttribute('class') + ' hd-f hd-l k-doodle' : L ? 'hd-f hd-l k-' + L.kind + (L.ground ? ' g-' + L.ground : '') + ' d0' : 'hd-f d0');
    im.style.zIndex = Z[f.k];
    im.style.width = f.w + 'px'; if (L || dd) im.style.height = f.h + 'px';
    f.rot = ''; if (L && L.rot && L.ground) im.lastChild.style.rotate = L.rot + 'deg'; else if (L && L.rot) f.rot = ' rotate(' + L.rot + 'deg)';
    im.style.transform = 'translate3d(' + flow.sx(f) + 'px,' + f.y + 'px,0)' + f.rot;
    field.appendChild(im); f.el = im;
    if (L && L.mood) im.getBBox();   /* Chrome starts a SMIL timeline only after the first geometry read */
    if (manual) { if (manual.onAdd) manual.onAdd(f); return; }
    if (!reduce.matches && running) startAnim(f);
  }
  function build() {
    var hero = document.querySelector('.o-hero'), lede = document.getElementById('heroLede');
    if (!hero || !lede) return;
    stop();
    var phone = window.innerWidth <= BREAK, C = window.innerWidth <= 640 ? CFG.phone : phone ? CFG.tab : CFG.desk;
    if (field && field.parentNode) field.parentNode.removeChild(field);
    field = document.createElement('div'); field.className = 'hd-field'; field.setAttribute('aria-hidden', 'true');
    if (phone) lede.parentNode.insertBefore(field, lede.nextSibling); else hero.appendChild(field);
    var rect = field.getBoundingClientRect(), FW = rect.width, H = rect.height; lastW = window.innerWidth; fieldW = FW;
    if (!FW || !H) return;
    var order = ORDER[document.documentElement.getAttribute('data-focus')] || ORDER.def;
    flow = new Flow(C, FW, H, order, 7);
    flow.warm();
    flow.live.forEach(makeEl);
    flow.onSpawn = makeEl;
    flow.onGone = function (f) { if (manual && manual.onGone) manual.onGone(f); if (f.anim) f.anim.cancel(); if (f.el && f.el.parentNode) f.el.parentNode.removeChild(f.el); };
    if (window.__hd && window.__hd.onBuild) window.__hd.onBuild(field, flow.live.slice());
    if (reduce.matches) return;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else stop(true); }); });
      io.observe(field);
    } else go();
  }
  function startAnim(f) {
    if (manual) return;
    var x = flow.sx(f), dist = fieldW - x;
    if (dist <= 1) return;
    f.anim = f.el.animate([{ transform: 'translate3d(' + x + 'px,' + f.y + 'px,0)' + (f.rot || '') }, { transform: 'translate3d(' + fieldW + 'px,' + f.y + 'px,0)' + (f.rot || '') }],
      { duration: dist / f.speed * 1000, easing: 'linear', fill: 'forwards' });
  }
  function tick() {
    var now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    flow.step(dt);
  }
  function go() {
    if (running || !flow || held) return; running = true;
    flow.live.forEach(function (f) { if (f.anim) f.anim.play(); else if (f.el) startAnim(f); if (f.el && f.el.unpauseAnimations) f.el.unpauseAnimations(); });
    if (field) field.classList.remove('hd-paused');
    last = performance.now(); raf = setInterval(tick, 100);
  }
  function stop(keep) {
    if (raf) clearInterval(raf); raf = 0; running = false;
    if (field) field.classList.toggle('hd-paused', !!keep);
    if (keep && flow) flow.live.forEach(function (f) { if (f.anim) f.anim.pause(); if (f.el && f.el.pauseAnimations) f.el.pauseAnimations(); });
    if (!keep && io) { io.disconnect(); io = null; }
  }
  document.addEventListener('visibilitychange', function () { if (!flow || reduce.matches) return; if (document.hidden) stop(true); else if (field && field.getBoundingClientRect().bottom > 0) go(); });
  /* Addendum 9 API. pause/resume hold the flow clock (resume restarts it from now, no jump).
     takeOver(ctrl) stops every WAAPI drift for good and hands the items to ctrl: ctrl.onAdd(f) for
     each live and new item, ctrl.onGone(f) before one is removed. now() is the flow time between
     ticks, so sx(f, now()) is an item's exact drift x for any frame. Not used under reduced motion. */
  window.__hd = window.__hd || {};
  window.__hd.pause = function () { if (held) return; held = true; if (running) stop(true); };
  window.__hd.resume = function () { if (!held) return; held = false; if (field && field.getBoundingClientRect().bottom > 0 && !document.hidden) go(); };
  window.__hd.takeOver = function (ctrl) {
    manual = ctrl;
    if (flow) flow.live.forEach(function (f) { if (f.anim) { f.anim.cancel(); f.anim = null; } if (f.el && ctrl.onAdd) ctrl.onAdd(f); });
  };
  window.__hd.now = function () { return flow ? flow.time() + (running ? Math.min(0.5, (performance.now() - last) / 1000) : 0) : 0; };
  window.__hd.sx = function (f, at) { return flow.sx(f, at); };
  window.__hd.field = function () { return field; };
  window.__hd.reduce = reduce.matches;
  function start() { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(build, 0); }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(function () { if (window.innerWidth !== lastW) build(); }, 250); });
})();
