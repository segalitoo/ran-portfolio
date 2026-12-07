/* Even lines for the short text under a heading: every .o-lede, the close
   paragraph and the hero lede. CSS balance gets close, but it can leave the
   last line longer than the one above it or a short first line, and it
   gives up past 6 lines. So each block tries balanced, plain and pretty
   wrapping at a few widths and keeps the widest layout that reads as an even
   block: no line but the last under 88% of the longest, the last no longer
   than the longest of the others (give or take 2px) and at least 40% of the
   longest.

   This file is the only owner of those inline widths and wrap modes,
   including the hero lede. From 641px the hero lede is sized against the
   title's longest line (CSS custom property --o-title-w on the hero box,
   used by options.css); below that it is sized by max-width like the rest.
   Every pass clears what the last pass set, then measures, so crossing 640
   leaves nothing stale. One pass runs after the fonts load (several
   triggers in the same frame are folded into one) and again on width change. */
(function () {
  var els = document.querySelectorAll('.o-lede, .o-close__d');
  var lede = document.getElementById('heroLede');
  var title = document.querySelector('.o-hero__title');
  var box = title && title.parentNode;
  var modes = ['balance', 'wrap', 'pretty'];

  function lines(node, x0) {
    var r = document.createRange(), q, i, t, out = [], l;
    r.selectNodeContents(node); q = r.getClientRects();
    for (i = 0; i < q.length; i++) {
      if (q[i].width < 1) continue;
      t = Math.round(q[i].top); l = out[out.length - 1];
      if (l && Math.abs(l.t - t) < 6) { l.l = Math.min(l.l, q[i].left); l.r = Math.max(l.r, q[i].right); }
      else out.push({ t: t, l: q[i].left, r: q[i].right });
    }
    return out;
  }
  function widths(node) { return lines(node).map(function (o) { return o.r - o.l; }); }
  function cost(L) {
    var n = L.length, mx = Math.max.apply(null, L), c = 0, i, o, h, w = 0;
    if (n < 2) return 0;
    /* No visible hole at the right edge: every line but the last at 88% or
       more of the longest. Short of that, the worst hole counts most. */
    for (i = 0; i < n - 1; i++) { h = Math.max(0, 0.88 - L[i] / mx); c += h * 500; if (h > w) w = h; }
    c += w * 2000;
    c += Math.max(0, 0.4 - L[n - 1] / mx) * 8000;
    o = Math.max.apply(null, L.slice(0, n - 1));
    if (L[n - 1] > o + 2) c += 100 + (L[n - 1] - o);
    return c;
  }
  /* Try every mode and every width from hi down to lo in steps of 2px.
     apply(w) sets the width; tie(w) is a small preference between layouts
     that score the same. Leaves the best one applied. */
  function search(el, hi, lo, apply, tie, reset, pen) {
    var m, w, c, bm = null, bw = 0, bc = 1e9;
    for (m = 0; m < modes.length && bc > 0; m++) {
      el.style.textWrap = modes[m];
      for (w = hi; w >= lo && bc > 0; w -= 2) {
        apply(w);
        c = cost(widths(el)) + tie(w) + m * 0.5 + (pen ? pen() : 0);
        if (c < bc) { bc = c; bm = modes[m]; bw = w; }
      }
    }
    el.style.textWrap = bm || '';
    if (bm) apply(bw); else reset();
  }
  function fitBlock(el) {
    var full;
    el.style.maxWidth = ''; el.style.textWrap = '';
    if (!el.getClientRects().length) return;
    full = el.getBoundingClientRect().width;
    if (cost(widths(el)) === 0) return;
    search(el, full, full * 0.6,
      function (w) { el.style.maxWidth = w + 'px'; },
      function (w) { return (full - w) * 0.0125; },
      function () { el.style.maxWidth = ''; });
  }
  function fitHero() {
    var w = 0, tw, x0, d, base;
    lede.style.maxWidth = ''; lede.style.textWrap = '';
    box.style.removeProperty('--o-title-w');
    if (window.innerWidth <= 640) { fitBlock(lede); return; }
    x0 = title.getBoundingClientRect().left;
    tw = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) if (tw.currentNode.nodeValue.trim())
      lines(tw.currentNode).forEach(function (o) { w = Math.max(w, o.r - x0); });
    if (!w) return;
    /* From 1024px the title wraps to two lines and the lede must reach it:
       the rendered right edge of the widest lede line is a hard band, from
       20px under the title's longest line to 50px past it (a layout outside
       the band costs more than any hole). The max-width itself may run up to
       120px past the title, because balanced text ends short of its box.
       Below 1024 the width is only limited to 60px under to 50px past. */
    if (window.innerWidth >= 1024) {
      search(lede, w + 120, w - 40,
        function (v) { box.style.setProperty('--o-title-w', v + 'px'); },
        function () { return 0; },
        function () { box.style.setProperty('--o-title-w', (w + 24) + 'px'); },
        function () {
          var e = Math.max.apply(null, lines(lede).map(function (o) { return o.r - x0; }));
          if (e < w - 20) return 5000 + (w - 20 - e) * 10;
          if (e > w + 50) return 5000 + (e - w - 50) * 10;
          return Math.abs(e - w - 15) * 0.01;
        });
      return;
    }
    search(lede, w + 50, w - 60,
      function (v) { box.style.setProperty('--o-title-w', v + 'px'); },
      function (v) { return Math.abs(v - w - 24) * 0.01; },
      function () { box.style.setProperty('--o-title-w', (w + 24) + 'px'); });
  }
  function fit() {
    var i;
    if (lede && title) fitHero();
    for (i = 0; i < els.length; i++) fitBlock(els[i]);
    document.documentElement.classList.add('lede-ready');
  }

  var queued = false, lastW = window.innerWidth;
  function soon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; fit(); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon); else window.addEventListener('load', soon);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', soon);
  window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; soon(); } });
})();
