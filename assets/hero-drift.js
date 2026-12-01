/* Home hero: a continuous flow of work frames, left to right, in depth.
   Each depth is split into horizontal bands. Every band spawns its next frame
   just past the left edge when the previous frame in that band has moved a
   random gap clear, so frames keep coming at scattered heights and sizes and
   same-depth frames never overlap. Motion is WAAPI on transform (compositor),
   one rAF loop only decides when to spawn. Speeds, widths and gaps are the
   depth tables below. The flow is computed mirrored (spawns at the right, moves left); flow.sx mirrors it onto the screen. Keep ORDER in sync with the group-order script in
   index.html and assets/focus-carry.js. */
(function () {
  'use strict';
  var ORDER = { def: ['g1', 'g2', 'g3', 'g5'], ops: ['g1', 'g2', 'g5', 'g3'], ai: ['g3', 'g2', 'g5', 'g1'], design: ['g1', 'g3', 'g2', 'g5'] };
  var GROUPS = {
    g1: ['g1-website', 'g1-email', 'g1-portal', 'g1-library'],
    g2: ['g2-workflow', 'g2-brief', 'g2-mint', 'g2-studio', 'g2-blueprint'],
    g3: ['g3-keyart', 'g3-guests', 'g3-lobby'],
    g5: ['g5-naymo', 'g5-shhh']
  };
  /* Loose elements (Addendum 6): out of the frame, by group. s = height as a share of the
     slot height (w / 1.5); ar = width / height; line items size by width (bw = share of slot width). */
  /* Depths without loose elements (far, and the phone's back depth) keep today's full frame list. */
  var FULL = {
    g1: ['g1-website', 'g1-email', 'g1-portal', 'g1-library', 'g1-icons'],
    g2: ['g2-workflow', 'g2-brief', 'g2-mint', 'g2-studio', 'g2-blueprint'],
    g3: ['g3-keyart', 'g3-guests', 'g3-lobby', 'g3-calm'],
    g5: ['g5-naymo', 'g5-zoom', 'g5-shhh']
  };
  var LOOSE_BY = {
    g1: ['ic-user', 'pp-a', 'ic-idmag', 'pp-big', 'ic-upgrade', 'chip-dark', 'ic-faceid', 'pp-b', 'pp-c'],
    g2: [],
    g3: ['tm-calm', 'bb-mango', 'tm-tense', 'bb-shelly', 'tm-heavy', 'bb-coral', 'tm-clear'],
    g5: ['zoom-panel']
  };
  var P = 'images/hero-loose/';
  var LOOSE = {
    /* Characters at 70% of round 2, each on a soft oval behind its middle. */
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
    'zoom-panel': { src: P + 'zoom-panel.webp', ar: 1422 / 1932, s: 1.05, kind: 'panel' }
  };
  /* One loose element after every EVERY frames. The frame order repeats until every loose element
     has a place, so the share stays one in EVERY + 1 however long the loose list is. */
  var EVERY = 1;   /* Addendum 7: frame, loose, frame, loose */
  function mix(groups, loose) {
    var fr = [], lo = [], gi;
    var fl = groups.map(function (g) { return (loose ? GROUPS : FULL)[g].slice(); }), ll = groups.map(function (g) { return loose ? LOOSE_BY[g].slice() : []; });
    for (var k = 0; fl.some(function (a) { return a.length; }); k++) { gi = k % fl.length; if (fl[gi].length) fr.push(fl[gi].shift()); }
    for (var j = 0; ll.some(function (a) { return a.length; }); j++) { gi = j % ll.length; if (ll[gi].length) lo.push(ll[gi].shift()); }
    if (!lo.length) return fr;
    var per = Math.max(1, Math.floor(fr.length / EVERY)), rounds = Math.ceil(lo.length / per), out = [], li = 0;
    for (var r = 0; r < rounds; r++) fr.forEach(function (f, i) { out.push(f); if ((i + 1) % EVERY === 0 && li < lo.length) out.push(lo[li++]); });
    return out;
  }
  /* The opening: what Ran wants on screen first, in this order. Each depth takes the ones its groups hold, in order,
     the first of them one per band (website top lane, library bottom lane, where a depth has both). A loose opener
     waits until the frames before it are placed. In the first fill at most one Bingo Bay frame, and never one of the
     first five frames (Ran asked for not the first two; the opening has five). The flow is seeded, so the opening is the same on every visit. */
  var OPEN = ['g1-website', 'g1-library', 'g3-guests', 'g2-studio', 'zoom-panel'];
  var BINGO = { 'g3-keyart': 1, 'g3-lobby': 1 };
  var DIR = 'images/hero-drift/';
  var BREAK = 1080;
  /* Addendum 7: three distinct layers. Per depth: groups (indexes into the view order), widths,
     band kinds ('all' = frames and loose elements, alternating; 'doodle'), each band's lane (share of
     the field height; default equal thirds), edge-to-edge gaps, speed in px/s. The front uses the top and
     bottom thirds, the middle the centre third, so nothing in the front and middle ever crosses. The far
     layer is doodles only and passes behind everything. */
  var DESK = [
    { g: [0, 1], w: [172, 154, 140, 126], bands: ['all', 'all'], lanes: [[0, 1 / 3], [2 / 3, 1]], gap: [76, 180], speed: 30, op: 1 },
    { g: [2, 3], w: [112, 100, 90], bands: ['all'], lanes: [[1 / 3, 2 / 3]], gap: [90, 210], speed: 19, op: 1 },
    { doodle: 1, w: [39, 32, 26], bands: ['doodle', 'doodle', 'doodle'], gap: [110, 300], speed: 11, op: 1 }
  ];
  var PHONE = [
    { g: [0, 1, 2, 3], w: [99, 90, 82], bands: ['all', 'all'], gap: [20, 64], speed: 18, op: 1 },
    { doodle: 1, w: [27, 22], bands: ['doodle', 'doodle'], gap: [70, 180], speed: 10, op: 1 }
  ];
  /* Up to 640px the strip is 240px high (hero-drift.css). Items keep the scale of the 184px version (1.394 x the 132px
     strip of 641 to 1080). pad = clear space inside the strip's top and bottom; lanes leave 24px between the two bands
     (216px usable: 96 + 24 + 96); gap = at least 32px between neighbours in a band (not shrunk on narrow fields). */
  var SMALL = [
    { g: [0, 1, 2, 3], w: [138, 125, 114], bands: ['all', 'all'], pad: 12, lanes: [[0, 96 / 216], [120 / 216, 1]], gap: [34, 76], speed: 18, op: 1 },
    { doodle: 1, w: [38, 31], bands: ['doodle', 'doodle'], pad: 12, lanes: [[0, 96 / 216], [120 / 216, 1]], gap: [70, 180], speed: 10, op: 1 }
  ];
  SMALL.small = true;
  /* Frames that read dark: never two near each other (mean luminance under 0.4, measured on the 200px files). */
  var DARK = { 'g1-library': 1, 'g2-mint': 1, 'g3-guests': 1, 'g5-naymo': 1 };
  /* Seeded random, so the still state is the same every visit. */
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* The flow, with no DOM: used for the page and for measuring coverage. */
  function Flow(cfg, FW, H, order, seed) {
    var r = rng(seed || 7), t = 0, live = [], self = this, warming = false, used = {}, nFrames = 0, nBingo = 0;
    /* Gaps shrink on narrow fields so no full-height empty column opens (reference field 860 px desktop, 390 px phone). */
    var BIG = H > 200 && !cfg.small, GS = cfg.small ? 1 : Math.min(1, FW / (BIG ? 860 : 390));
    this.live = live;
    var depths = cfg.map(function (D, d) {
      var list = D.doodle ? window.__doodle.names.map(function (n) { return 'dd-' + n; })
        : mix(D.g.map(function (i) { return order[i]; }), BIG || d === 0);
      var lists = { all: list, loose: list.filter(function (n) { return LOOSE[n]; }), doodle: list };
      /* Desktop: keep 20px clear under the nav and 16px above the hero's bottom edge. */
      var PT = D.pad !== undefined ? D.pad : BIG ? 20 : 0, PB = D.pad !== undefined ? D.pad : BIG ? 16 : 0, U = H - PT - PB, n = D.bands.length, bands = [];
      D.bands.forEach(function (k, b) { var ln = D.lanes ? D.lanes[b] : [b / n, (b + 1) / n];
        bands.push({ i: b, top: PT + ln[0] * U, h: (ln[1] - ln[0]) * U, kind: k, right: 0, t: 0, gap: 0, last: '' }); });
      return { D: D, d: d, lists: lists, q: { all: 0, loose: 0, doodle: 0 }, bands: bands };
    });
    /* Next frame in page order with no copy anywhere in the field (all depths);
       else the first whose nearest copy is at least MIN_DUP px from the spawn point;
       else none: the band waits and tries again on the next check. */
    var MIN_DUP = Math.max(FW * 0.5, 240), DARK_GAP = 120;
    function isFrame(n) { return !LOOSE[n] && n.indexOf('dd-') !== 0; }
    /* A dark frame waits while another dark frame of its depth is within DARK_GAP px of the spawn point. */
    /* Depths move at different speeds, so a dark frame in another depth will meet this one sooner or later:
       while one is in the field, the other depths wait. */
    function darkNear(x, d) { return live.some(function (f) { if (!DARK[f.name]) return false; var fx = self.x(f);
      return f.d !== d ? fx + f.w > 0 : fx < x + 172 + DARK_GAP && fx + f.w > x - DARK_GAP; }); }
    function opener(dep, band, x, want) {
      var avail = OPEN.filter(function (n) { return dep.lists.all.indexOf(n) >= 0; }), nb = dep.bands.length;
      for (var k = 0; k < avail.length; k++) {
        var n = avail[k], isF = isFrame(n);
        if (used[n] || live.some(function (f) { return f.name === n; })) continue;
        if (k < nb && band.i !== k) continue;
        if (isF !== (want === 'frame')) continue;
        if (!isF && avail.slice(0, k).some(function (m) { return !used[m] && !(DARK[m] && darkNear(x, dep.d)); })) continue;   /* a dark frame held back by the spacing rule does not hold the loose one back */
        if (DARK[n] && darkNear(x, dep.d)) continue;
        return n;
      }
      return null;
    }
    /* In an 'all' band the type alternates: after a frame the band prefers a loose element, and back. */
    function pick(dep, band, x, force) {
      var list = dep.lists[band.kind], n = list.length, best = null, bestD = -1, want = band.kind === 'all' ? (band.last === 'frame' ? 'loose' : 'frame') : '';
      if (band.kind === 'all') { var op = opener(dep, band, x, want); if (op) return op; }
      for (var pass = 0; pass < 2; pass++) {
        for (var k = 0; k < n; k++) {
          var name = list[(dep.q[band.kind] + k) % n], near = Infinity;
          if (pass === 0 && want && (want === 'frame') !== isFrame(name)) continue;
          if (DARK[name] && darkNear(x, dep.d)) continue;
          if (warming && BINGO[name] && (nBingo >= 1 || nFrames < 5)) continue;
          live.forEach(function (f) { if (f.name === name) near = Math.min(near, Math.abs(self.x(f) - x)); });
          if (near === Infinity) { dep.q[band.kind] = (dep.q[band.kind] + k + 1) % n; return name; }
          if (near > bestD) { bestD = near; best = k; }
        }
        if (bestD >= MIN_DUP || force) break;
      }
      if (best === null || (bestD < MIN_DUP && !force)) return null;
      var nm = list[(dep.q[band.kind] + best) % n]; dep.q[band.kind] = (dep.q[band.kind] + best + 1) % n; return nm;
    }
    function make(dep, band, x, force) {
      var name = pick(dep, band, x, force); if (!name) return null;
      if (OPEN.indexOf(name) >= 0) used[name] = 1;
      if (warming && isFrame(name)) { nFrames++; if (BINGO[name]) nBingo++; }
      var D = dep.D, w = D.w[Math.floor(r() * D.w.length)], h = w / 1.5, L = LOOSE[name], dd = name.indexOf('dd-') === 0;
      if (dd) { h = w / window.__doodle.ar(name.slice(3)); }
      else if (L) { if (L.bw) { w = w * L.bw; h = w / (L.mood ? window.__mood.ar(L.mood) : L.ar); } else { h = h * L.s; w = h * L.ar; } }
      if (h > band.h) { w = w * band.h / h; h = band.h; }   /* never taller than its band */
      var y = band.top + r() * Math.max(0, band.h - h);
      if (dd) r();   /* the draw that used to pick a tint: kept so the seeded layout stays as it was */
      var f = { name: name, d: dep.d, x0: x, t0: t, w: w, h: h, y: y, speed: D.speed, tint: dd ? 'ink' : '' };   /* doodles are grey only */
      var gp = band.kind === 'loose' && D.gapL ? D.gapL : D.gap;
      band.right = x + w; band.t = t; band.gap = (gp[0] + r() * (gp[1] - gp[0])) * GS; band.last = isFrame(name) ? 'frame' : 'loose';
      live.push(f); if (self.onSpawn) self.onSpawn(f);
      return f;
    }
    /* Direction: items drift left to right. The flow itself is laid out mirrored (it spawns at the right edge and
       moves left, so every spacing rule is unchanged); sx is the on-screen left edge: a mirror of x across the field. */
    this.sx = function (f, at) { return FW - self.x(f, at) - f.w; };
    this.x = function (f, at) { return f.x0 - f.speed * ((at === undefined ? t : at) - f.t0); };
    /* Fill the field at t = 0: every band laid out from a random start left of the fade to past the right edge. */
    this.warm = function () {
      warming = true;
      depths.forEach(function (dep) {
        /* Bands fill together, nearest the edge first, so the opening list runs in screen order across bands. */
        var nx = dep.bands.map(function () { return -r() * dep.D.w[0] * 0.1; });
        for (;;) {
          var bi = -1;
          nx.forEach(function (x, i) { if (x < FW && (bi < 0 || x < nx[bi])) bi = i; });
          if (bi < 0) break;
          var band = dep.bands[bi]; make(dep, band, nx[bi], true); nx[bi] = band.right + band.gap;
        }
      });
      warming = false;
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
  window.__hdFlow = Flow; window.__hdCfg = { DESK: DESK, PHONE: PHONE, SMALL: SMALL, ORDER: ORDER };

  var field, fieldW = 0, io, raf, flow, last = 0, running = false, lastW = 0, timer;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function sizeFor(w) { var px = w * (window.devicePixelRatio || 1); return px <= 200 ? 200 : px <= 320 ? 320 : px <= 480 ? 480 : 720; }

  function build() {
    var hero = document.querySelector('.o-hero'), lede = document.getElementById('heroLede');
    if (!hero || !lede) return;
    stop();
    var phone = window.innerWidth <= BREAK, TBL = window.innerWidth <= 640 ? SMALL : PHONE;
    if (field && field.parentNode) field.parentNode.removeChild(field);
    field = document.createElement('div'); field.className = 'hd-field'; field.setAttribute('aria-hidden', 'true');
    if (phone) lede.parentNode.insertBefore(field, lede.nextSibling); else hero.appendChild(field);
    var rect = field.getBoundingClientRect(), FW = rect.width, H = rect.height; lastW = window.innerWidth; fieldW = FW;
    if (!FW || !H) return;
    var order = ORDER[document.documentElement.getAttribute('data-focus')] || ORDER.def;
    flow = new Flow(phone ? TBL : DESK, FW, H, order, 7);
    var cfg = phone ? TBL : DESK;
    flow.onSpawn = function (f) {
      var L = LOOSE[f.name], im;
      if (f.name.indexOf('dd-') === 0) { im = window.__doodle.el(f.name.slice(3), !reduce.matches); }
      else if (L && L.mood) { im = window.__mood.el(L.mood, !reduce.matches); }
      else if (L && L.ground) { im = document.createElement('div'); var g = document.createElement('i'), ci = new Image(); ci.alt = ''; ci.decoding = 'async'; ci.src = L.src; g.className = 'hd-g'; im.appendChild(g); im.appendChild(ci); }
      else { im = new Image(); im.alt = ''; im.decoding = 'async'; im.setAttribute('fetchpriority', 'low'); im.src = L ? L.src : DIR + f.name + '-' + (cfg[f.d].blur ? '200b' : sizeFor(f.w)) + '.webp'; }
      var dd = f.name.indexOf('dd-') === 0;
      im.setAttribute('class', dd ? im.getAttribute('class') + ' hd-f hd-l k-doodle d' + f.d : L ? 'hd-f hd-l k-' + L.kind + (L.ground ? ' g-' + L.ground : '') + ' d' + f.d : 'hd-f d' + f.d); im.style.zIndex = 3 - f.d;   /* nearer always on top */
      im.style.width = f.w + 'px'; if (L || dd) im.style.height = f.h + 'px'; im.style.opacity = cfg[f.d].op;
      /* A character tilts on its ground; the ground stays level. */
      f.rot = ''; if (L && L.rot && L.ground) im.lastChild.style.rotate = L.rot + 'deg'; else if (L && L.rot) f.rot = ' rotate(' + L.rot + 'deg)';
      var x = flow.sx(f);
      im.style.transform = 'translate3d(' + x + 'px,' + f.y + 'px,0)' + f.rot;
      field.appendChild(im); f.el = im;
      /* Chrome starts a SMIL timeline only after the first geometry read; without this a mood line sits still for its whole first cycle (calm 9 s). */
      if (L && L.mood) im.getBBox();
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
    var x = flow.sx(f), dist = fieldW - x;
    if (dist <= 1) return;   /* already past the right edge: the flow removes it on the next step */
    f.anim = f.el.animate([{ transform: 'translate3d(' + x + 'px,' + f.y + 'px,0)' + (f.rot || '') }, { transform: 'translate3d(' + fieldW + 'px,' + f.y + 'px,0)' + (f.rot || '') }],
      { duration: dist / f.speed * 1000, easing: 'linear', fill: 'forwards' });
  }
  function tick() {
    var now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    flow.step(dt);
  }
  function go() {
    if (running || !flow) return; running = true;
    flow.live.forEach(function (f) { if (f.anim) f.anim.play(); else if (f.el) startAnim(f); if (f.el && f.el.unpauseAnimations) f.el.unpauseAnimations(); });
    if (field) field.classList.remove('hd-paused');
    last = performance.now(); raf = setInterval(tick, 200);
  }
  function stop(keep) {
    if (raf) clearInterval(raf); raf = 0; running = false;
    if (field) field.classList.toggle('hd-paused', !!keep);
    if (keep && flow) flow.live.forEach(function (f) { if (f.anim) f.anim.pause(); if (f.el && f.el.pauseAnimations) f.el.pauseAnimations(); });
    if (!keep && io) { io.disconnect(); io = null; }
  }
  document.addEventListener('visibilitychange', function () { if (!flow || reduce.matches) return; if (document.hidden) stop(true); else if (field && field.getBoundingClientRect().bottom > 0) go(); });
  function start() { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(build, 0); }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(function () { if (window.innerWidth !== lastW) build(); }, 250); });
})();
