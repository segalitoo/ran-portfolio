/* Smooth scroll on desktop (BUILD-SPEC-SCROLL-FEEL.md, part A).
   Wheel and trackpad glide on a fine pointer only. Touch, reduced motion,
   and any browser without the library keep native scrolling: this file
   then does nothing at all. Keyboard, the scrollbar, find-in-page and
   focus moves stay native; the library follows them.
   Same-page anchor links clicked with a mouse glide to the target and
   land where a native jump lands (scroll-padding-top); a link activated
   from the keyboard keeps the native jump.
   The page lock (body.is-locked, used by every lightbox) stops the glide
   and the unlock starts it again. Loaded with defer, after the library. */
(function () {
  'use strict';
  if (!window.Lenis || !window.matchMedia) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || calm.matches) return;

  var root = document.documentElement;
  var lenis = new window.Lenis({
    lerp: 0.1,                 /* 90% of a wheel notch in ~0.38 s, settled by ~0.65 s */
    wheelMultiplier: 1,
    smoothWheel: true,
    syncTouch: false,          /* touch stays native */
    autoRaf: true,
    anchors: false,            /* handled below, so keyboard links stay native */
    allowNestedScroll: true,   /* code blocks, strips, the brief output box */
    prevent: function (n) { return !!(n.closest && n.closest('[data-lenis-prevent], .lb, .nav__sheet')); }
  });
  window.__lenis = lenis;

  /* Anchor glide. Duration grows with distance: 0.6 s for a short hop,
     1.2 s at most across the whole page. In-out cubic, so a long jump
     neither lurches off nor brakes hard. */
  function inOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  /* Where a native jump lands: the page's scroll-padding-top plus the
     target's own scroll-margin-top. */
  function pad(t) {
    return (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) +
      (t && t.nodeType === 1 ? parseFloat(getComputedStyle(t).scrollMarginTop) || 0 : 0);
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.detail === 0) return;                      /* keyboard: native jump */
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var t = id === '#' || id === '#top' ? 0 : document.getElementById(decodeURIComponent(id.slice(1)));
    if (t === null) return;
    e.preventDefault();
    var y = t === 0 ? 0 : t.getBoundingClientRect().top + window.scrollY - pad(t);
    var d = Math.abs(y - window.scrollY);
    /* A number, not the element: measured with the real library, passing
       the element plus an offset landed one scroll-padding too low. */
    lenis.scrollTo(y, {
      duration: Math.min(1.2, 0.6 + d / 6000),
      easing: inOut
    });
    if (id.length > 1 && location.hash !== id) history.pushState(null, '', id);
  });

  /* A key that scrolls the page natively (Space, PageUp/Down, Home, End,
     arrows) pressed while a wheel glide is still settling would be pulled
     back by the glide. Settle the glide where the page is, then let the
     browser do the key's own scroll. */
  var KEYS = { ' ': 1, PageDown: 1, PageUp: 1, Home: 1, End: 1, ArrowDown: 1, ArrowUp: 1 };
  document.addEventListener('keydown', function (e) {
    if (!KEYS[e.key] || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (lenis.isScrolling === 'smooth' && !document.body.classList.contains('is-locked')) { lenis.stop(); lenis.start(); }
  }, true);

  /* Lightboxes lock the page with body.is-locked. */
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (document.body.classList.contains('is-locked')) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* Settings changed mid-visit: back to native for good. */
  function off() { if (calm.matches || !fine.matches) { lenis.destroy(); window.__lenis = null; } }
  [calm, fine].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', off); });
})();
