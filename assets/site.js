/* ══════════════════════════════════════════════════════════
   Ran Segal · shared behaviour
   Theme, scroll reveal, lightbox, video fallback, nav state.
   Loaded by the overview and every page in /work.
   ══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ══ THEME ══
     Applied as early as this file runs so the page does not flash light
     before switching to dark. */
  try {
    var saved = localStorage.getItem('v2-theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked */ }

  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  document.addEventListener('DOMContentLoaded', function () {

    var themeBtn = document.getElementById('themeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('v2-theme', next); } catch (e) { /* storage blocked */ }
      });
    }

    /* ══ VIDEO FALLBACK ══
       Each tool page has a video slot. Until the mp4 exists the poster
       carries it, so a missing file never shows a broken player. */
    Array.prototype.forEach.call(document.querySelectorAll('video[data-poster]'), function (vid) {
      function toPoster() {
        var frame = vid.parentElement;
        if (!frame) return;
        var badge = frame.querySelector('.stage__badge') ||
          (frame.parentElement && frame.parentElement.querySelector('.stage__badge'));
        var img = document.createElement('img');
        img.src = vid.getAttribute('data-poster');
        img.alt = vid.getAttribute('aria-label') || '';
        img.decoding = 'async';
        frame.innerHTML = '';
        frame.appendChild(img);
        frame.classList.add('is-loaded');
        if (badge) badge.remove();
      }
      vid.addEventListener('error', toPoster, { once: true });
      /* A missing file 404s fast, often before DOMContentLoaded, so the
         listener above can be bound too late to ever hear it. Checking
         the error that already happened is what actually catches an
         empty slot: without this the page keeps a "Recording" badge
         over a still, which claims something that is not true. */
      if (vid.error) toPoster();
    });

    /* ══ IMAGE LOAD ══
       Release the placeholder ratio once the real dimensions are known. */
    Array.prototype.forEach.call(document.querySelectorAll('.stage__frame img, .note__shot img, .card__shot img'), function (im) {
      var done = function () {
        if (im.parentElement) im.parentElement.classList.add('is-loaded');
      };
      if (im.complete && im.naturalWidth) done();
      else im.addEventListener('load', done, { once: true });
    });

    /* ══ REVEAL ══ (BUILD-SPEC-SCROLL-FEEL.md, part B)
       Section heads, the rules and the work frames ease in once, as they
       first enter. Nothing is hidden until this has run (html.rv-on), so
       without this file, without IntersectionObserver or under reduced
       motion every element simply shows. Whatever is on screen when the
       page arms (the first screen, a restored scroll, a #hash landing) is
       shown at once, never animated. */
    var sweep = function () { };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var UNITS = [
      ['.o-head, .o-close__say, .pg-scope', 'rv-head'],
      ['main > .o-sec + .o-sec', 'rv-rule'],
      ['.f-grid > .f-card, .pg-gal__i', 'rv-card'],
      ['.pg-next', 'rv-block']
    ];

    if (!reduced && 'IntersectionObserver' in window) {
      var pending = new Set();
      UNITS.forEach(function (u) {
        Array.prototype.forEach.call(document.querySelectorAll(u[0]), function (n) {
          /* A closed panel reports no box, so an observer would never see it. */
          if (n.closest('[hidden], .f-more__panel')) return;
          n.classList.add('rv', u[1]);
          pending.add(n);
        });
      });

      var vh = function () { return window.innerHeight; };
      var now = function (n) {
        /* Shown with no animation: on screen at arm time, or already
           scrolled past (an anchor jump or a fast drag skipped it). */
        pending.delete(n);
        if (io) io.unobserve(n);
        n.classList.add('rv-now', 'is-in');
        requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.remove('rv-now'); }); });
      };
      var reveal = function (list) {
        /* One batch = what entered together. Cards in a batch step 90 ms
           apart in reading order, at most 3 steps (270 ms). */
        list.sort(function (a, b) {
          var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
          return (ra.top - rb.top) || (ra.left - rb.left);
        });
        var k = 0;
        list.forEach(function (n) {
          if (!pending.has(n)) return;
          pending.delete(n);
          if (io) io.unobserve(n);
          if (n.classList.contains('rv-card')) {
            n.style.setProperty('--rv-delay', Math.min(k++, 3) * 90 + 'ms');
            setTimeout(function () { n.style.removeProperty('--rv-delay'); }, 1600);
          }
          n.classList.add('is-in');
        });
      };
      var firstScreen = function () {
        Array.from(pending).forEach(function (n) {
          var r = n.getBoundingClientRect();
          if (r.top < vh() && r.bottom > 0) now(n);
        });
      };

      var io = null;
      firstScreen();                                  /* before arming: no paint in between */
      document.documentElement.classList.add('rv-on');

      /* Starts when the top of an element crosses 88% of the window height. */
      io = new IntersectionObserver(function (entries) {
        reveal(entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; }));
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
      pending.forEach(function (n) { io.observe(n); });

      /* Safety net for what the observer can miss. Above the window: shown
         at once, so scrolling back up never plays a reveal backwards. */
      var raf = null;
      sweep = function () {
        if (!pending.size || raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var line = vh() * 0.88, late = [];
          Array.from(pending).forEach(function (n) {
            var r = n.getBoundingClientRect();
            if (r.bottom <= 0) now(n);
            else if (r.top < line) late.push(n);
          });
          if (late.length) reveal(late);
        });
      };
      window.addEventListener('resize', sweep);
      /* A restored scroll or a #hash lands after this ran: whatever is on
         screen at load is part of the first screen too. */
      window.addEventListener('load', firstScreen, { once: true });
      /* Scroll restoration can land after load. A scroll that arrives in
         the first seconds with no wheel, touch, key or pointer input is
         that restoration (or a layout settling): show what it brought on
         screen, without animating. */
      var human = false, t0 = Date.now();
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (t) {
        window.addEventListener(t, function () { human = true; }, { passive: true, once: true });
      });
      window.addEventListener('scroll', function restored() {
        if (human || Date.now() - t0 > 4000) { window.removeEventListener('scroll', restored); return; }
        firstScreen();
      }, { passive: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(firstScreen);
      window.addEventListener('pageshow', function (e) { if (e.persisted) firstScreen(); });
    }

    /* ══ NAV ══
       Only the bar's own links take part. The phone sheet holds copies of
       them, and those must not join the list. */
    var nav = document.getElementById('nav');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links .nav__a[href^="#"]'));
    var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var contactLink = document.querySelector('.nav__links .nav__a[href="#contact"]');
    var navRaf = null;

    function onScroll() {
      if (navRaf) return;
      navRaf = requestAnimationFrame(function () {
        navRaf = null;
        if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);
        sweep();

        if (navLinks.length) {
          /* The nearest section above the line, not the last one in nav
             order: a ?focus= track reorders the sections on the home
             page. At the very bottom the contact section can never reach
             the line, so the bottom of the page counts as Contact. */
          var current = null, best = -Infinity;
          var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
          if (atEnd && contactLink) {
            current = contactLink;
          } else {
            sections.forEach(function (s, i) {
              if (!s) return;
              var top = s.getBoundingClientRect().top;
              if (top <= 140 && top > best) { best = top; current = navLinks[i]; }
            });
          }
          navLinks.forEach(function (a) {
            var on = a === current;
            a.classList.toggle('is-current', on);
            if (on) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        }
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    /* ══ MENU ══
       860px and below the bar shows a Menu button instead of the links.
       It opens a sheet with the same links: opening moves focus to the
       first one; a link, Escape (focus back to the button) or a click
       outside closes it. */
    (function () {
      var btn = document.getElementById('menuBtn');
      var sheet = document.getElementById('navSheet');
      if (!btn || !sheet) return;

      function isOpen() { return !sheet.hidden; }
      function setOpen(open, refocus) {
        sheet.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          var first = sheet.querySelector('a');
          if (first) first.focus();
        } else if (refocus) {
          btn.focus();
        }
      }

      btn.addEventListener('click', function () { setOpen(!isOpen(), false); });
      sheet.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false, false);
      });
      document.addEventListener('click', function (e) {
        if (!isOpen()) return;
        if (sheet.contains(e.target) || btn.contains(e.target)) return;
        setOpen(false, false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen()) setOpen(false, true);
      });
      /* Wider than 860px the sheet is never shown, so it is closed too. */
      var wide = window.matchMedia('(min-width: 861px)');
      var onWide = function () { if (wide.matches && isOpen()) setOpen(false, false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide);
    })();

    /* ══ SWAP STAGE ══
       The one authored moment on a project page: the frame beside the notes
       swaps to whichever note you have reached. Everything else holds still.
       Below the collapse breakpoint the stage is display:none and each note
       carries its own inline frame, so this observer simply finds nothing. */
    (function () {
      var proj = document.querySelector('.proj');
      if (!proj) return;
      var stage = proj.querySelector('.proj__stage');
      if (!stage) return;

      var notes = Array.prototype.slice.call(proj.querySelectorAll('.note[data-frame]'));
      var frames = Array.prototype.slice.call(stage.querySelectorAll('.stage__frame'));
      var caps = Array.prototype.slice.call(stage.querySelectorAll('.stage__cap'));
      if (!notes.length || !frames.length) return;

      var current = -1;

      function show(i) {
        if (i === current) return;
        current = i;
        frames.forEach(function (f, n) { f.classList.toggle('is-on', n === i); });
        caps.forEach(function (c, n) { c.classList.toggle('is-on', n === i); });
        notes.forEach(function (n) {
          n.classList.toggle('is-active', +n.dataset.frame === i);
        });
      }

      show(0);
      // Dimming only switches on once the pairing is actually driven, so a
      // no-JS or reduced-motion reader never gets a page of faded text.
      proj.classList.add('is-live');

      // Nearest note to a band a third of the way down the viewport. Reading
      // position, not first-intersection, or fast scrolling picks the wrong one.
      var raf = null;
      function pick() {
        raf = null;
        var line = window.innerHeight * 0.34;
        var best = 0, bestD = Infinity;
        for (var i = 0; i < notes.length; i++) {
          var r = notes[i].getBoundingClientRect();
          var d = Math.abs(r.top + r.height * 0.3 - line);
          if (d < bestD) { bestD = d; best = i; }
        }
        show(+notes[best].dataset.frame);
      }

      function onScroll() { if (!raf) raf = requestAnimationFrame(pick); }
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      pick();
    })();

    /* ══ LIGHTBOX ══ */
    var lb = document.getElementById('lb');
    var lbImg = document.getElementById('lbImg');

    if (lb && lbImg) {
      document.addEventListener('click', function (e) {
        var img = e.target.closest('.stage__frame img, .note__shot img');
        if (img) {
          lbImg.src = img.currentSrc || img.src;
          lbImg.alt = img.alt || '';
          lb.classList.add('is-open');
          document.body.classList.add('is-locked');
          return;
        }
        if (e.target.closest('.lb__x') || e.target === lb) closeLb();
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeLb();
      });

      /* An iPhone can scroll a page whose overflow is hidden, so one finger
         on the open picture is held here. Two fingers still zoom, and a
         zoomed picture can still be moved around. */
      lb.addEventListener('touchmove', function (e) {
        var zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
        if (e.touches.length === 1 && !zoomed && e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    function closeLb() {
      if (!lb) return;
      lb.classList.remove('is-open');
      document.body.classList.remove('is-locked');
    }
  });
})();
