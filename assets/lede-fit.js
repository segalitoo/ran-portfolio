/* Even lines for the short text under a heading (every .o-lede and the
   close paragraph). CSS balance gets close, but it can leave the last line
   a little longer than the one above it, or a short middle line, and it
   gives up past 6 lines. So each block tries balanced and plain wrapping
   at a few max-widths, from its natural measure down to 70% of it, and keeps the widest one that reads
   as an even block: no line but the last under 75% of the longest, the last
   no longer than the longest of the others (give or take 2px) and at least 40% of the longest.
   Runs again when fonts load and when the width changes. */
(function () {
  var els = document.querySelectorAll('.o-lede, .o-close__d, .o-hero__lede');
  if (!els.length) return;
  function lines(el) {
    var r = document.createRange(), q, i, t, out = [];
    r.selectNodeContents(el); q = r.getClientRects();
    for (i = 0; i < q.length; i++) {
      if (q[i].width < 1) continue;
      t = Math.round(q[i].top);
      if (out.length && Math.abs(out[out.length - 1].t - t) < 6) {
        out[out.length - 1].l = Math.min(out[out.length - 1].l, q[i].left);
        out[out.length - 1].r = Math.max(out[out.length - 1].r, q[i].right);
      } else out.push({ t: t, l: q[i].left, r: q[i].right });
    }
    return out.map(function (o) { return o.r - o.l; });
  }
  function cost(L) {
    var n = L.length, mx = Math.max.apply(null, L), c = 0, i, o;
    if (n < 2) return 0;
    for (i = 0; i < n - 1; i++) c += Math.max(0, 0.75 - L[i] / mx) * 1000;
    c += Math.max(0, 0.4 - L[n - 1] / mx) * 2000;
    o = Math.max.apply(null, L.slice(0, n - 1));
    if (L[n - 1] > o + 2) c += 100 + (L[n - 1] - o);
    return c;
  }
  function fit() {
    var i, el, full, w, m, best, bc, c, modes = ['balance', 'wrap'];
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!el.getClientRects().length) continue;
      /* The hero lede is fitted to the title's width by the script in index.html from 641px up. */
      if (el.classList.contains('o-hero__lede') && window.innerWidth > 640) continue;
      el.style.maxWidth = ''; el.style.textWrap = '';
      full = el.getBoundingClientRect().width;
      best = null; bc = cost(lines(el));
      for (m = 0; m < modes.length && bc > 0; m++) {
        el.style.textWrap = modes[m];
        for (w = full; w >= full * 0.7 && bc > 0; w -= 1) {
          el.style.maxWidth = w + 'px';
          c = cost(lines(el)) + (full - w) * 0.0125 + m * 0.5;
          if (c < bc) { bc = c; best = [modes[m], w + 'px']; }
        }
      }
      el.style.textWrap = best ? best[0] : '';
      el.style.maxWidth = best ? best[1] : '';
    }
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fit);
  window.addEventListener('load', fit);
  var last = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== last) { last = window.innerWidth; fit(); } });
})();
