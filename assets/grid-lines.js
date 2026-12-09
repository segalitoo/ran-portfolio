/* Gutter grid (Addendum 5). Draws the lines that options.css places and
   cuts each one 16px above and below any text or card it would cross.
   CSS owns x (the grid tokens); this file only works out y, because CSS
   cannot know where a line of text ends. Decoration: aria-hidden. */
(function () {
  'use strict';
  var main = document.querySelector('main');
  if (!main || !window.ResizeObserver) return;
  var PAD_Y = 16, PAD_X = 8, MIN = 40;
  /* Text is measured tight (its glyph boxes); cards and buttons by box. */
  var TEXT = 'h1, h2, h3, p, dt, dd, .o-eyebrow, .o-end > *';
  var BLOCK = '.f-grid > *, .f-more__btn, .o-close__cta, .mo-stage, .mo-i, .mo-toggle';
  var layer = document.createElement('div');
  layer.className = 'gg'; layer.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('div'); inner.className = 'gg__in'; layer.appendChild(inner);
  var rails = [];
  for (var k = 0; k <= 4; k++) {
    var r = document.createElement('span'); r.className = 'gg__l'; r.style.setProperty('--k', k);
    inner.appendChild(r); rails.push(r);
  }
  main.insertBefore(layer, main.firstChild);
  var raf = 0;

  /* BUILD-SPEC-SCROLL-FEEL part B: a reveal moves an element with the
     translate property until it is in. Measure where it will rest, not
     where it waits: subtract the current translate of the element and of
     its ancestors up to its reveal unit (.rv). Exact mid-transition too,
     since computed style reports the live value. */
  function ty(n) {
    var t = getComputedStyle(n).translate;
    if (!t || t === 'none') return 0;
    var p = t.split(' ');
    return p.length > 1 ? parseFloat(p[1]) || 0 : 0;
  }
  function rest(el) {
    var u = el.closest('.rv');
    if (!u) return 0;
    var dy = 0;
    for (var n = el; n && n !== u.parentElement; n = n.parentElement) dy += ty(n);
    return dy;
  }
  function boxes() {
    var out = [], rg = document.createRange();
    main.querySelectorAll(TEXT).forEach(function (el) {
      if (el.closest('.gg, .hd-field')) return;
      /* Union of the visible text nodes only: .sr labels are clipped to
         1px but their text still reports a full-width box. */
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, L = 1e9, T = 1e9, R = -1e9, B = -1e9;
      while ((t = w.nextNode())) {
        if (!t.nodeValue.trim() || t.parentElement.closest('.sr')) continue;
        rg.selectNodeContents(t); var b = rg.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        L = Math.min(L, b.left); T = Math.min(T, b.top); R = Math.max(R, b.right); B = Math.max(B, b.bottom);
      }
      if (R > L) { var d = rest(el); out.push({ left: L, top: T - d, right: R, bottom: B - d }); }
    });
    main.querySelectorAll(BLOCK).forEach(function (el) {
      var b = el.getBoundingClientRect(), d = rest(el);
      if (b.width && b.height) out.push({ left: b.left, top: b.top - d, right: b.right, bottom: b.bottom - d });
    });
    return out;
  }
  /* Page R1, hero lines: a rail that crosses the hero's drift field is
     cut for the field's full height, flush (no 16px pad), so no line runs
     over the passing frames. options.css says which rails at which width
     (--gg-hero-cut: 1); this only works out y from the field's box. */
  function draw() {
    raf = 0;
    var top = layer.getBoundingClientRect().top, H = layer.clientHeight, bx = boxes();
    var field = document.querySelector('.hd-field'), fb = field && field.getBoundingClientRect();
    rails.forEach(function (rail) {
      var rr = rail.getBoundingClientRect();
      if (!rr.height) { rail.textContent = ''; return; }   /* a rail CSS hides at this width */
      var x = rr.left + 0.5, segs = [[0, H]];
      if (fb && fb.height && getComputedStyle(rail).getPropertyValue('--gg-hero-cut').trim() === '1') {
        var fa = fb.top - top, fz = fb.bottom - top;
        segs = [[0, fa], [fz, H]].filter(function (s) { return s[1] - s[0] >= MIN; });
      }
      bx.forEach(function (b) {
        if (x < b.left - PAD_X || x > b.right + PAD_X) return;
        var a = b.top - top - PAD_Y, z = b.bottom - top + PAD_Y;
        segs = segs.reduce(function (acc, s) {
          if (z <= s[0] || a >= s[1]) acc.push(s);
          else { if (a - s[0] >= MIN) acc.push([s[0], a]); if (s[1] - z >= MIN) acc.push([z, s[1]]); }
          return acc;
        }, []);
      });
      var f = document.createDocumentFragment();
      segs.forEach(function (s) {
        var i = document.createElement('i');
        var t = Math.ceil(s[0]);   /* round inward, so a cut is never under 16px */
        i.style.top = t + 'px'; i.style.height = (Math.floor(s[1]) - t) + 'px';
        f.appendChild(i);
      });
      rail.textContent = ''; rail.appendChild(f);
    });
  }
  function queue() { if (!raf) raf = requestAnimationFrame(draw); }
  new ResizeObserver(queue).observe(main);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  window.addEventListener('load', queue);
  /* hero-drift.js adds the field two frames after DOMContentLoaded. On a
     warm (cached) load that lands after the first draw and after load, and
     nothing resizes main, so the hero cut above would never be made. Redraw
     once the field is in the page. */
  if (!document.querySelector('.hd-field') && window.MutationObserver) {
    var mo = new MutationObserver(function () {
      if (document.querySelector('.hd-field')) { mo.disconnect(); queue(); }
    });
    mo.observe(main, { childList: true, subtree: true });
  }
  queue();
})();
