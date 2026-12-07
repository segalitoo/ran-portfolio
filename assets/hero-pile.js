/* Home hero opening (Addendum 9): the pile.
   On load the view's opening items (hero-drift's OPEN_BY list for this ?focus= view) sit in one tidy
   heap in the drift field and breathe. A handwritten "click here" with a drawn arrow points at it.
   A click, a tap, Enter or Space on the heap (a real button, "Scatter the work") bursts it: every
   item flies out and springs into its place in the left-to-right drift. Unclicked, it bursts by
   itself after 7 s or on the first scroll past 30 px. Afterwards the cursor pushes items it passes
   (Wake) and they spring back; press and hold gathers a pile, release bursts it again.
   Same tab session after a burst: no pile, straight to the drift (sessionStorage 'hero-pile').
   Reduced motion: this file does nothing; hero-drift's still frame shows the work at once.
   Needs hero-drift.js's Addendum 9 API (window.__hd: pause, resume, takeOver, now, sx). Items stay
   inside .hd-field, which clips, so nothing can cover the hero text. */
(function () {
  'use strict';
  var HD = window.__hd;
  if (!HD || HD.reduce || !window.requestAnimationFrame) return;

  /* ---- values (see BUILD-SPEC-HERO6-ADD9-PILE.md) ---- */
  var AUTO_MS = 7000, SCROLL_PX = 30, WIGGLE_FROM = 2600, WIGGLE_EVERY = 2200;
  var PILE_K = 40, PILE_ZETA = 0.85, BREATHE_PX = 1.6, BREATHE_HZ = 1.4 / (2 * Math.PI), SWAY_DEG = 0.6, SWELL = 0.04;
  var FAN_STEP = 40, FAN_DEG = 7, PHONE_SCALE = 0.78;
  var BURST_MIN = 850, BURST_RAND = 500, BURST_SPIN = 700;
  var K = 22, ZETA = 0.5, R = 120, PUSH = 0.9, RADIAL = 260, MAX_V = 2500;
  var GATHER_R = 380, GATHER_N = 14, GATHER_K = 38, HOLD_MS = 300, INK_S = 0.45;
  var MASS = { frame: 3, panel: 2.6, char: 2, person: 1.6, mood: 1.2, icon: 1, doodle: 0.6 };
  var KEY = 'hero-pile';
  /* The arrow: the same path data as images/hero-hint/arrow.svg (viewBox 0 0 120 84, tip at 108.3, 58.2).
     When Ran's own arrow arrives, replace these two strings with his (stroked) paths, or see the spec
     for an outlined or PNG version. */
  var ARROW = { vb: '0 0 120 84', tip: [108.3, 58.2], shaft: 'M14.0 6.0 L13.4 8.8 L13.0 11.6 L12.7 14.3 L12.7 17.0 L12.9 19.7 L13.3 22.2 L13.9 24.8 L14.7 27.2 L15.6 29.7 L16.7 32.0 L18.0 34.3 L19.5 36.5 L21.2 38.6 L23.1 40.7 L25.2 42.5 L27.5 44.3 L30.0 45.9 L32.7 47.4 L35.5 48.8 L38.5 50.2 L41.6 51.4 L44.8 52.7 L48.2 53.9 L51.8 55.1 L55.5 56.1 L59.4 57.1 L63.5 58.0 L67.8 58.7 L72.2 59.2 L76.9 59.5 L81.7 59.6 L86.6 59.6 L91.7 59.4 L97.0 59.1 L102.4 58.6 L108.0 58.0', head: 'M90.6 49.1 Q99.0 54.3 108.3 58.2 Q101.5 63.1 95.9 69.2' };

  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === 'scattered'; } catch (e) {}
  var mode = seen ? 'drift' : 'pile';
  var doc = document.documentElement;
  if (seen) doc.classList.add('hp-seen'); else { doc.classList.add('hp-pile'); HD.pause(); }

  var field = null, hero = null, phone = false, bodies = [], byF = new Map(), running = false, visible = true, lastT = 0, T = 0;
  var pile = null, swell = 0, hint = null, btn = null, autoT = 0, wigT = 0, wigI = 0;
  var pt = null, gather = false, gx = 0, gy = 0, ink = [], inkPath = null, holdT = 0, down = null, ring = 0;

  function kindOf(el) {
    var c = el.classList;
    if (c.contains('k-doodle')) return 'doodle'; if (c.contains('k-char')) return 'char'; if (c.contains('k-mood')) return 'mood';
    if (c.contains('k-person')) return 'person'; if (c.contains('k-icon') || c.contains('k-chip')) return 'icon'; if (c.contains('k-panel')) return 'panel';
    return 'frame';
  }
  function home(b, at) { return [HD.sx(b.f, at), b.f.y]; }
  function add(f) {
    if (!f.el || byF.has(f)) return;
    var k = kindOf(f.el), rm = /rotate\(([-\d.]+)deg\)/.exec(f.rot || '');
    var b = { f: f, el: f.el, kind: k, w: f.w, h: f.h, rot: rm ? parseFloat(rm[1]) : 0, mass: Math.max(0.5, MASS[k] * (k === 'frame' ? f.w / 140 : 1)),
      x: 0, y: f.y, vx: 0, vy: 0, r: 0, vr: 0, ring: ring++, z0: f.el.style.zIndex };
    var h0 = home(b, HD.now()); b.x = h0[0]; b.y = h0[1];
    byF.set(f, b); bodies.push(b);
    if (mode === 'pile' && pile) { layout(); placeChrome(); }
  }
  function gone(f) { var b = byF.get(f); if (!b) return; byF.delete(f); bodies.splice(bodies.indexOf(b), 1); }
  function draw(b) { b.el.style.transform = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) rotate(' + (b.rot + b.r).toFixed(2) + 'deg)'; }
  function local(cx, cy) { var r = field.getBoundingClientRect(); return [cx - r.left, cy - r.top]; }
  function near(b, x, y) { var dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h)); return Math.hypot(dx, dy); }

  /* ---- the pile ---- */
  function layout() {
    var fw = field.clientWidth, fh = field.clientHeight, s = phone ? PHONE_SCALE : 1;
    var cx = fw * (phone ? 0.6 : 0.66), cy = fh * 0.52;
    var frames = bodies.filter(function (b) { return b.kind === 'frame' || b.kind === 'panel'; }).sort(function (a, b) { return b.w - a.w; });
    var loose = bodies.filter(function (b) { return b.kind === 'person' || b.kind === 'char' || b.kind === 'icon'; });
    var moods = bodies.filter(function (b) { return b.kind === 'mood'; }), dds = bodies.filter(function (b) { return b.kind === 'doodle'; });
    var n = frames.length, step = FAN_STEP * s, maxW = 0, maxH = 0;
    frames.forEach(function (b, i) {
      var m = i - (n - 1) / 2;
      b.px = cx - b.w / 2 + m * step; b.py = cy - b.h / 2 + Math.abs(m) * 5 * s - 6; b.pr = m * FAN_DEG; b.pz = 10 + i;
      maxW = Math.max(maxW, b.w); maxH = Math.max(maxH, b.h);
    });
    var dw = maxW + step * Math.max(0, n - 1), dh = maxH + 12;
    loose.forEach(function (b, k) {
      var a = Math.PI * (1.12 + 0.76 * (loose.length > 1 ? k / (loose.length - 1) : 0.5));
      b.px = cx + Math.cos(a) * (dw / 2 + 6) - b.w / 2; b.py = cy + Math.sin(a) * (dh / 2 + 8) - b.h / 2; b.pr = k % 2 ? 6 : -6; b.pz = 30 + k;
    });
    moods.forEach(function (b, k) { b.px = cx - b.w / 2 + (k ? 40 : -30) * s; b.py = cy + dh / 2 - b.h / 2 - (k ? 4 : 18) * s; b.pr = k ? 4 : -3; b.pz = 40 + k; });
    dds.forEach(function (b, k) {
      var a = Math.PI * 2 * k / Math.max(1, dds.length) + 0.5;
      b.px = cx + Math.cos(a) * (dw / 2 + 34 * s) - b.w / 2; b.py = cy + Math.sin(a) * (dh / 2 + 22 * s) - b.h / 2; b.pr = k * 25; b.pz = 1;
    });
    var L = 1e9, Tt = 1e9, Rr = -1e9, B = -1e9;
    bodies.forEach(function (b) {
      b.px = Math.max(0, Math.min(fw - b.w, b.px)); b.py = Math.max(2, Math.min(fh - b.h - 2, b.py));
      if (b.kind !== 'doodle') { L = Math.min(L, b.px); Tt = Math.min(Tt, b.py); Rr = Math.max(Rr, b.px + b.w); B = Math.max(B, b.py + b.h); }
    });
    pile = { cx: cx, cy: cy, l: L, t: Tt, r: Rr, b: B };
  }

  /* ---- the loop ---- */
  function step(dt) {
    var at = HD.now();
    if (mode === 'pile') {
      var sw = 1 + SWELL * swell, k = PILE_K, c = 2 * Math.sqrt(k) * PILE_ZETA;
      bodies.forEach(function (b, i) {
        if (b.px == null) return;
        var tx = pile.cx + (b.px + b.w / 2 - pile.cx) * sw - b.w / 2;
        var ty = pile.cy + (b.py + b.h / 2 - pile.cy) * sw - b.h / 2 + Math.sin(T * BREATHE_HZ * 2 * Math.PI + i * 0.7) * BREATHE_PX;
        b.vx += (k * (tx - b.x) - c * b.vx) * dt; b.vy += (k * (ty - b.y) - c * b.vy) * dt;
        b.vr += (40 * (b.pr - b.rot + Math.sin(T * 1.1 + i) * SWAY_DEG - b.r) - 10 * b.vr) * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      });
      return;
    }
    var C = 2 * Math.sqrt(K) * ZETA;
    bodies.forEach(function (b) {
      var h = home(b, at), tx = h[0], ty = h[1], k = K, c = C, sp = b.f.speed;
      if (gather && b.g) {
        var a = b.ring * 2.39996, rr = 26 + 22 * Math.sqrt(b.gi);
        tx = gx + Math.cos(a) * rr - b.w / 2; ty = gy + Math.sin(a) * rr * 0.7 - b.h / 2; k = GATHER_K; c = 2 * Math.sqrt(k) * 0.7; b.vr += 30 * dt; sp = 0;
      }
      b.vx += (k * (tx - b.x) - c * (b.vx - sp)) * dt; b.vy += (k * (ty - b.y) - c * b.vy) * dt;
      b.vr += (-30 * b.r - 5 * b.vr) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
    });
    ink = ink.filter(function (p) { return T - p[2] < INK_S; });
    if (inkPath) inkPath.setAttribute('d', ink.length > 1 ? 'M' + ink.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') : '');
  }
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.034, Math.max(0.001, (now - lastT) / 1000)); lastT = now; T += dt;
    step(dt); bodies.forEach(draw);
    requestAnimationFrame(frame);
  }
  function go() { if (running || !visible || document.hidden || !field) return; running = true; lastT = performance.now(); requestAnimationFrame(frame); }
  function halt() { running = false; }

  /* ---- burst ---- */
  function burst(how) {
    if (mode !== 'pile') return;
    clearTimeout(autoT); clearTimeout(wigT); clearInterval(wigI);
    if (ro) { ro.disconnect(); ro = null; }
    mode = 'drift'; swell = 0; doc.classList.remove('hp-pile');
    try { sessionStorage.setItem(KEY, 'scattered'); } catch (e) {}
    HD.resume();
    bodies.forEach(function (b) {
      var dx = b.x + b.w / 2 - pile.cx, dy = b.y + b.h / 2 - pile.cy, n = Math.hypot(dx, dy) || 1;
      var sp = (BURST_MIN + Math.random() * BURST_RAND) / Math.sqrt(b.mass);
      b.vx = dx / n * sp + (Math.random() - 0.5) * 200; b.vy = dy / n * sp * 0.8 - 120; b.vr = (Math.random() - 0.5) * BURST_SPIN / b.mass;
    });
    setTimeout(function () { bodies.forEach(function (b) { b.el.style.zIndex = b.z0 || ''; }); }, 900);
    if (hint) { var h = hint; h.classList.add('hp-gone'); setTimeout(function () { h.remove(); }, 250); hint = null; }
    if (btn) {
      var had = document.activeElement === btn; btn.remove(); btn = null;
      if (had) { var next = document.querySelector('main .f-card__t a'); if (next) next.focus({ preventScroll: true }); }
    }
    if (window.__hpBurst) window.__hpBurst(how);
  }

  /* ---- hint and button ---- */
  function buildChrome() {
    var NS = 'http://www.w3.org/2000/svg';
    hint = document.createElement('div'); hint.className = 'hp-hint'; hint.setAttribute('aria-hidden', 'true');
    var words = document.createElement('span'); words.className = 'hp-words'; words.textContent = 'click here';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', ARROW.vb); svg.setAttribute('class', 'hp-arrow');
    [['hp-shaft', ARROW.shaft], ['hp-head', ARROW.head]].forEach(function (p) {
      var e = document.createElementNS(NS, 'path'); e.setAttribute('class', p[0]); e.setAttribute('d', p[1]); e.setAttribute('pathLength', '1'); svg.appendChild(e);
    });
    hint.appendChild(words); hint.appendChild(svg);
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hp-btn'; btn.setAttribute('aria-label', 'Scatter the work');
    btn.addEventListener('click', function () { burst('click'); });
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') swell = 1; });
    btn.addEventListener('pointerleave', function () { swell = 0; });
    hero.appendChild(hint); hero.appendChild(btn);
    placeChrome();
  }
  function placeChrome() {
    if (!btn || !pile) return;
    var hr = hero.getBoundingClientRect(), fr = field.getBoundingClientRect(), ox = fr.left - hr.left, oy = fr.top - hr.top, pad = 10;
    btn.style.left = (ox + pile.l - pad) + 'px'; btn.style.top = (oy + pile.t - pad) + 'px';
    btn.style.width = (pile.r - pile.l + 2 * pad) + 'px'; btn.style.height = (pile.b - pile.t + 2 * pad) + 'px';
    /* Put the arrow's tip just left of the heap, a little above its middle. */
    hint.style.left = '0px'; hint.style.top = '0px';
    var a = hint.querySelector('.hp-arrow').getBoundingClientRect(), h0 = hint.getBoundingClientRect();
    var tipX = a.left - h0.left + a.width * ARROW.tip[0] / 120, tipY = a.top - h0.top + a.height * ARROW.tip[1] / 84;
    var gap = phone ? 6 : 10, wantX = ox + pile.l - gap, wantY = oy + pile.t + (pile.b - pile.t) * 0.42;
    hint.style.left = Math.max(ox + 6, wantX - tipX) + 'px';
    hint.style.top = Math.max(oy + 2, wantY - tipY) + 'px';
  }

  /* ---- Wake ---- */
  function push(x, y, vx, vy) {
    bodies.forEach(function (b) {
      var d = near(b, x, y); if (d > R) return;
      var f = Math.pow(1 - d / R, 2) / b.mass, cx = b.x + b.w / 2 - x, cy = b.y + b.h / 2 - y, n = Math.hypot(cx, cy) || 1;
      b.vx += vx * f * PUSH + cx / n * f * RADIAL; b.vy += vy * f * PUSH + cy / n * f * RADIAL; b.vr += (cx * vy - cy * vx) / n * f * 0.004;
    });
  }
  function move(x, y, ts) {
    if (mode !== 'drift') return;
    if (pt) {
      var dt = Math.max(0.008, (ts - pt[2]) / 1000), vx = (x - pt[0]) / dt, vy = (y - pt[1]) / dt, sp = Math.hypot(vx, vy);
      if (sp > MAX_V) { vx *= MAX_V / sp; vy *= MAX_V / sp; }
      if (!gather) push(x, y, vx, vy);
    }
    pt = [x, y, ts]; if (gather) { gx = x; gy = y; }
    ink.push([x, y, T]);
  }
  function startGather(x, y) {
    gather = true; gx = x; gy = y; var n = 0;
    bodies.slice().sort(function (a, b) { return near(a, x, y) - near(b, x, y); }).forEach(function (b) { b.g = near(b, x, y) < GATHER_R && n < GATHER_N; if (b.g) b.gi = n++; });
  }
  function endGather() {
    if (!gather) return; gather = false;
    bodies.forEach(function (b) {
      if (!b.g) return; b.g = false;
      var cx = b.x + b.w / 2 - gx, cy = b.y + b.h / 2 - gy, n = Math.hypot(cx, cy) || 1;
      b.vx += cx / n * 900 / b.mass; b.vy += cy / n * 700 / b.mass; b.vr += (Math.random() - 0.5) * 500 / b.mass;
    });
  }
  function wire() {
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hp-ink'); svg.setAttribute('aria-hidden', 'true');
    inkPath = document.createElementNS(NS, 'path'); svg.appendChild(inkPath); field.insertBefore(svg, field.firstChild);
    var src = phone ? field : hero;
    src.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' && !down) return;
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) clearTimeout(holdT);
      var p = local(e.clientX, e.clientY); move(p[0], p[1], e.timeStamp);
    });
    src.addEventListener('pointerleave', function () { pt = null; });
    field.addEventListener('pointerdown', function (e) {
      if (mode !== 'drift') return;
      var p = local(e.clientX, e.clientY); down = [e.clientX, e.clientY]; pt = [p[0], p[1], e.timeStamp];
      if (e.pointerType === 'mouse') { e.preventDefault(); startGather(p[0], p[1]); field.setPointerCapture(e.pointerId); }
      else holdT = setTimeout(function () { startGather(p[0], p[1]); }, HOLD_MS);
    });
    var up = function () { clearTimeout(holdT); down = null; endGather(); if (phone) pt = null; };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    field.addEventListener('touchmove', function (e) { if (gather) e.preventDefault(); }, { passive: false });
  }

  /* ---- hand-over from hero-drift ---- */
  var io = null, wired = false, ro = null;
  HD.takeOver({ onAdd: add, onGone: gone });
  HD.onBuild = function (f) {
    field = f; byF = new Map(); bodies.forEach(function (b) { if (b.el.isConnected) byF.set(b.f, b); }); hero = document.querySelector('.o-hero'); phone = innerWidth <= 1080;
    bodies = bodies.filter(function (b) { return b.el.isConnected; });
    field.classList.add('hp-on');
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) go(); else halt(); }); io.observe(field);
    if (!wired) { wired = true; wire(); document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); else go(); }); }
    else if (inkPath && !inkPath.isConnected) { var s = inkPath.ownerSVGElement; field.insertBefore(s, field.firstChild); }
    if (mode === 'pile') {
      layout();
      bodies.forEach(function (b) { b.x = b.px; b.y = b.py - 18; b.r = b.pr - b.rot; b.vx = b.vy = b.vr = 0; b.el.style.zIndex = b.pz; draw(b); });
      if (!btn) {
        buildChrome();
        /* Builder fix: lede-fit can reflow the hero text after the pile is placed (after the fonts load, and on a
           width change), which moves the field inside the hero on phones. Place the hint and the button again. */
        if (window.ResizeObserver) {
          ro = new ResizeObserver(function () { if (mode === 'pile') placeChrome(); });
          [hero, hero.querySelector('.o-hero__in'), document.getElementById('heroLede')].forEach(function (el) { if (el) ro.observe(el); });
        }
        autoT = setTimeout(function () { burst('auto'); }, AUTO_MS);
        addEventListener('scroll', function onS() { if (scrollY > SCROLL_PX) { removeEventListener('scroll', onS); burst('scroll'); } }, { passive: true });
        wigT = setTimeout(function () { wigI = setInterval(function () { if (!hint) return; hint.classList.remove('hp-wiggle'); void hint.offsetWidth; hint.classList.add('hp-wiggle'); }, WIGGLE_EVERY); }, WIGGLE_FROM);
      } else placeChrome();
    } else bodies.forEach(draw);
    requestAnimationFrame(function () { field.classList.add('hp-ready'); if (hint) hint.classList.add('hp-in'); });
    go();
  };
  window.__hp = { burst: burst, pile: function () { return pile; }, mode: function () { return mode; }, bodies: function () { return bodies; } };
})();
