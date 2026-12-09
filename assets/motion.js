/* Motion group (g4): one stage and an index.

   The stage shows one piece at a time, at its own ratio. Until someone
   picks, it runs the five campaign loops as a relay while it is in view:
   each plays once, then the next, the blue line showing how far through.
   Picking a loop plays it on repeat. Picking a phone video stops the relay
   and shows its first frame with one play button; sound only starts on
   that press. When it ends it stays on its last frame with a replay button.
   Out of view, everything pauses. Pause stops the relay for
   good until Play. Reduced motion: nothing starts by itself; a pick or a
   press still plays, once.

   There is only one video element on the page, so only one thing can
   ever play. Loaded with defer; does nothing if the group is missing. */
(function () {
  'use strict';
  var root = document.getElementById('moGroup');
  if (!root) return;
  var stage = document.getElementById('moStage'), fit = document.getElementById('moFit');
  var v = document.getElementById('moVideo'), still = document.getElementById('moStill');
  var play = document.getElementById('moPlay'), bar = document.getElementById('moBar');
  var now = document.getElementById('moNow'), T = document.getElementById('moT');
  var M = document.getElementById('moM'), L = document.getElementById('moL');
  var tog = document.getElementById('moToggle');
  if (!stage || !fit || !v || !still) return;

  var items = Array.prototype.slice.call(root.querySelectorAll('.mo-i'));
  var loops = items.filter(function (b) { return b.getAttribute('data-kind') === 'loop'; });
  var rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var cur = null;          /* the item on stage */
  var picked = false;      /* someone used the index: the relay is over */
  var held = false;        /* someone pressed Pause */
  var inView = false, raf = 0, sizeRaf = 0;

  function reduced() { return rm.matches; }
  function isLoop(b) { return b.getAttribute('data-kind') === 'loop'; }
  function d(b, k) { return b.getAttribute('data-' + k) || ''; }

  /* The piece's box: as large as the stage allows at its own ratio. On a
     phone the stage itself takes the piece's shape, never taller than 4:5. */
  function size() {
    sizeRaf = 0;
    if (!cur) return;
    var r = parseFloat(d(cur, 'r')) || 16 / 9, phone = window.innerWidth <= 640;
    stage.style.aspectRatio = phone ? String(Math.max(r * 0.92, 0.8)) : '';
    var pad = phone ? 14 : 40;
    var W = stage.clientWidth - 2 * pad, H = stage.clientHeight - 2 * pad;
    if (W <= 0 || H <= 0) return;
    var w = W, h = w / r;
    if (h > H) { h = H; w = h * r; }
    fit.style.width = Math.round(w) + 'px';
    fit.style.height = Math.round(h) + 'px';
  }
  function queueSize() { if (!sizeRaf) sizeRaf = requestAnimationFrame(size); }

  function setTog() {
    if (!tog) return;
    var on = !v.paused && !v.ended;
    tog.textContent = on ? 'Pause' : 'Play';
  }

  function tick() {
    raf = 0;
    if (!bar || !cur || !isLoop(cur)) return;
    var p = v.duration ? Math.min(1, v.currentTime / v.duration) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (!v.paused && !v.ended) raf = requestAnimationFrame(tick);
  }

  function start() {
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      /* Autoplay refused (power saving, data saver): rest on the still. */
      stage.classList.remove('is-playing'); setTog();
    });
  }

  /* Put an item on the stage. autoplay: start it now. */
  function load(b, autoplay) {
    var loop = isLoop(b);
    v.pause();
    v.controls = false; v.removeAttribute('controls');
    v.muted = true; v.defaultMuted = true;   /* sound only after the press */
    v.loop = loop && picked && !reduced();
    cur = b;
    items.forEach(function (x) { x.classList.toggle('is-now', x === b); });
    /* A loop that starts now keeps the still hidden: it builds in from its
       own empty first frame. Anything else rests on its still. */
    if (!(autoplay && loop)) stage.classList.remove('is-playing');
    stage.classList.toggle('is-sound', !loop);
    if (bar) bar.style.transform = 'scaleX(0)';
    if (play) { play.hidden = loop; play.classList.remove('is-replay'); play.setAttribute('aria-label', loop ? '' : d(b, 'play')); }
    if (tog) tog.hidden = !loop;
    if (T) T.textContent = d(b, 't');
    if (M) M.textContent = d(b, 'm');
    if (L) L.textContent = d(b, 'l');
    v.setAttribute('aria-label', d(b, 'alt'));
    still.src = d(b, 'poster');
    still.setAttribute('width', d(b, 'pw')); still.setAttribute('height', d(b, 'ph'));
    fit.style.setProperty('--r', d(b, 'r'));
    size();
    v.src = d(b, 'src');
    setTog();
    if (autoplay) start();
  }

  v.addEventListener('playing', function () {
    stage.classList.add('is-playing'); setTog();
    if (!raf) raf = requestAnimationFrame(tick);
  });
  v.addEventListener('pause', setTog);
  v.addEventListener('ended', function () {
    /* The relay: the next loop, while nobody has picked or paused. */
    if (isLoop(cur) && !picked && !held && !reduced() && inView && loops.length > 1) {
      load(loops[(loops.indexOf(cur) + 1) % loops.length], true);
      return;
    }
    v.controls = false; v.removeAttribute('controls');
    if (!isLoop(cur)) {
      /* A phone video stays on its last frame (the still stays hidden, the
         time is not reset) with a replay button over it. */
      if (play) {
        play.classList.add('is-replay');
        play.setAttribute('aria-label', 'Replay ' + d(cur, 't'));
        play.hidden = false;
        play.focus({ preventScroll: true });
      }
    } else stage.classList.remove('is-playing');
    if (bar) bar.style.transform = 'scaleX(0)';
    setTog();
  });

  /* The index. The first touch of it turns the caption into a live
     region, so the relay's own changes are never announced. */
  function wake() { if (now) now.setAttribute('aria-live', 'polite'); }
  root.addEventListener('focusin', function (e) { if (e.target.closest('.mo-i')) wake(); });
  root.addEventListener('pointerdown', function (e) { if (e.target.closest('.mo-i')) wake(); });

  items.forEach(function (b) {
    b.addEventListener('click', function () {
      wake();
      picked = true; held = false;
      items.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var loop = isLoop(b);
      load(b, loop);
      if (!loop && play) play.focus({ preventScroll: true });
      /* Stacked layouts: bring the stage back into view. */
      if (window.innerWidth <= 1080) {
        var r = stage.getBoundingClientRect();
        if (r.top < 64 || r.bottom > window.innerHeight) {
          /* With the desktop glide on, the glide does it (part A). */
          if (window.__lenis) window.__lenis.scrollTo(Math.max(0, stage.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)), { duration: 0.8 });
          else stage.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
        }
      }
    });
  });

  if (play) play.addEventListener('click', function () {
    Array.prototype.forEach.call(document.querySelectorAll('video, audio'), function (m) { if (m !== v) m.pause(); });
    if (play.classList.contains('is-replay')) { play.classList.remove('is-replay'); play.setAttribute('aria-label', d(cur, 'play')); v.currentTime = 0; }
    v.muted = false; v.controls = true; play.hidden = true;
    start();
    v.focus({ preventScroll: true });
  });

  if (tog) tog.addEventListener('click', function () {
    if (!v.paused && !v.ended) { held = true; v.pause(); }
    else { held = false; start(); }
  });

  /* In view: the relay or a picked loop runs (never sound by itself).
     Out of view: everything pauses. */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting;
        if (!inView) { if (!v.paused) v.pause(); return; }
        if (cur && isLoop(cur) && !held && !reduced() && v.paused) start();
      });
    }, { threshold: 0.4 }).observe(stage);
  }

  if (window.ResizeObserver) new ResizeObserver(queueSize).observe(stage);
  window.addEventListener('resize', queueSize);

  load(items[0], false);
})();
