/* Home hero: work frames drifting right to left, in depth.
   Decoration only (aria-hidden, empty alts, no links): the same work is
   listed in full below. Built after first paint, so no frame is in the way
   of the headline. Layout numbers: BUILD-SPEC-HERO6. Speeds, hero height and
   depth looks are CSS custom properties (options.css, hero-drift.css).
   Keep ORDER in sync with the group-order script in index.html and
   assets/focus-carry.js. */
(function () {
  'use strict';
  var ORDER = {
    def: ['g1', 'g2', 'g3', 'g5'],
    ops: ['g1', 'g2', 'g5', 'g3'],
    ai: ['g3', 'g2', 'g5', 'g1'],
    design: ['g1', 'g3', 'g2', 'g5']
  };
  var GROUPS = {
    g1: ['g1-website', 'g1-email', 'g1-portal', 'g1-library', 'g1-icons'],
    g2: ['g2-workflow', 'g2-brief', 'g2-mint', 'g2-studio', 'g2-blueprint'],
    g3: ['g3-keyart', 'g3-guests', 'g3-lobby', 'g3-calm'],
    g5: ['g5-naymo', 'g5-zoom', 'g5-shhh']
  };
  var DIR = 'images/hero-drift/';
  /* Slots: [x, y, width, depth] on a reference field. Desktop 879 x 464,
     phone and tablet strip 390 x 132. x scales with the real width. */
  var DESK = [
    [-120, 324, 184, 0], [100, 207, 139, 0], [366, 14, 139, 0], [417, 150, 184, 0], [258, 324, 184, 0], [547, 344, 126, 0], [624, 227, 126, 0], [790, 82, 139, 0],
    [0, 50, 139, 1], [184, 112, 126, 1], [624, 50, 126, 1], [770, 375, 126, 1],
    [195, 38, 85, 2], [424, 298, 85, 2]
  ];
  var DESK_REF = 879;
  var PHONE = [
    [-30, 56, 106, 0], [104, 7, 111, 0], [196, 65, 92, 0], [316, 18, 99, 0],
    [40, 0, 74, 1], [262, 84, 67, 1], [128, 92, 62, 1]
  ];
  var PHONE_REF = 390;
  /* Which view groups sit at each depth (indexes into the view's order). */
  var DEPTH_G_DESK = [[0, 1], [2], [3]];
  var DEPTH_G_PHONE = [[0, 1], [2, 3]];
  var BREAK = 1080;

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var field, io, lastW = 0, lastPhone = null, timer;

  function sizeFor(w) {
    var px = w * (window.devicePixelRatio || 1);
    return px <= 200 ? 200 : px <= 320 ? 320 : px <= 480 ? 480 : 720;
  }

  function build() {
    var hero = document.querySelector('.o-hero');
    var lede = document.getElementById('heroLede');
    if (!hero || !lede) return;
    var phone = window.innerWidth <= BREAK;
    if (field && field.parentNode) field.parentNode.removeChild(field);
    if (io) io.disconnect();
    field = document.createElement('div');
    field.className = 'hd-field';
    field.setAttribute('aria-hidden', 'true');
    if (phone) lede.parentNode.insertBefore(field, lede.nextSibling); else hero.appendChild(field);
    var FW = field.getBoundingClientRect().width;
    lastW = window.innerWidth; lastPhone = phone;
    if (!FW) return;
    var focus = document.documentElement.getAttribute('data-focus');
    var order = ORDER[focus] || ORDER.def;
    var slotsAll = phone ? PHONE : DESK;
    var SX = FW / (phone ? PHONE_REF : DESK_REF);
    var depths = phone ? DEPTH_G_PHONE : DEPTH_G_DESK;
    var calm = mq.matches;
    var made = [];

    depths.forEach(function (gs, d) {
      var list = [];
      gs.forEach(function (i) { list = list.concat(GROUPS[order[i]]); });
      var ss = slotsAll.filter(function (s) { return s[3] === d; })
        .map(function (s) { return [s[0] * SX, s[1], s[2]]; })
        .sort(function (a, b) { return a[0] - b[0]; });
      /* Fewer frames than slots: drop the extra slots, leftmost first, so no frame repeats. */
      while (ss.length > list.length) ss.shift();
      var maxW = Math.max.apply(null, ss.map(function (s) { return s[2]; }));
      var dx = maxW + (phone ? 30 : 60);
      /* More frames than slots: the rest wait off the right edge, one dx
         apart, reusing the lanes (y, width) of the slots in turn. */
      var k = 0;
      while (ss.length < list.length) {
        var src = ss[k % ss.length];
        ss.push([Math.max(FW + maxW, ss[ss.length - 1][0]) + dx, src[1], src[2]]);
        k++;
      }
      var Xmax = Math.max(FW + maxW, ss[ss.length - 1][0] + dx);
      var dist = Xmax + maxW;
      /* The page order starts at the first slot clear of the left fade. */
      var n = ss.length;
      var s0 = 0;
      for (var q = 0; q < n; q++) { if (ss[q][0] >= FW * 0.26) { s0 = q; break; } }
      ss.forEach(function (s, i) {
        var name = list[((i - s0 + n) % n) % list.length];
        var w = Math.round(s[2]);
        var im = new Image();
        im.alt = '';
        im.decoding = 'async';
        im.setAttribute('fetchpriority', 'low');
        im.className = 'hd-f d' + d;
        im.style.width = w + 'px';
        im.style.top = s[1] + 'px';
        im.style.left = Xmax.toFixed(1) + 'px';
        im.style.zIndex = 10 - d;
        im.style.setProperty('--dist', dist.toFixed(1));
        im.style.setProperty('--off', (Xmax - s[0]).toFixed(1));
        if (calm) im.style.transition = 'none';
        im.onload = function () { im.classList.add('is-in'); };
        im.src = DIR + name + '-' + sizeFor(w) + '.webp';
        made.push(im);
      });
    });
    made.forEach(function (im) { field.appendChild(im); });

    /* Pause when the field is off screen. */
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { field.classList.toggle('hd-paused', !e.isIntersecting); });
      });
      io.observe(field);
    }
  }

  /* After first paint: the frames are decoration, the headline is not. */
  function start() {
    var go = function () { setTimeout(build, 0); };
    if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(go); }); else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* Rebuild when the window width changes (devtools resize, rotate). Height
     changes alone, such as a phone address bar, do nothing. */
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (window.innerWidth !== lastW) build();
    }, 250);
  });
})();
