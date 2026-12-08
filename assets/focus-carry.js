/* Carry a ?focus= track from page to page.

   The home page has three tailored views (?focus=ops, ai, design). A
   reader who opens a project from one of them should come back to the
   same view, so every link to a page of this site gets the same
   ?focus= added: the home page's project links, and on each project
   page its Back link, its nav and its links to other project pages.

   Nothing is stored. Without ?focus= in the address, or with a value
   that is not a track, this does nothing and every link stays as
   written. Loaded with defer, so every link is already parsed. */
(function () {
  'use strict';

  var f;
  try {
    f = (new URLSearchParams(location.search).get('focus') || '').trim().toLowerCase();
  } catch (e) { return; }
  if (f !== 'ops' && f !== 'ai' && f !== 'design') return;

  /* The nav follows the track: the same group order as the home page,
     Contact last, in the bar and in the phone sheet. Keep this map in
     sync with ORDER in the group-order script in index.html and
     assets/hero-drift.js. */
  var ORDER = {
    ops: ['g1', 'g2', 'g5', 'g3', 'g4'],
    ai: ['g3', 'g4', 'g2', 'g5', 'g1'],
    design: ['g1', 'g4', 'g3', 'g2', 'g5']
  };
  try {
    Array.prototype.forEach.call(document.querySelectorAll('.nav__links, .nav__sheet'), function (box) {
      var contact = null;
      Array.prototype.forEach.call(box.querySelectorAll('a'), function (a) {
        if (!a.hasAttribute('data-group')) contact = a;
      });
      ORDER[f].forEach(function (g) {
        var a = box.querySelector('a[data-group="' + g + '"]');
        if (a) box.appendChild(a);
      });
      if (contact) box.appendChild(contact);
    });
  } finally {
    /* The project pages' head script hid the links until now. */
    document.documentElement.classList.remove('is-navsort');
  }

  /* The site root is one level above this file, wherever the page is:
     work/x.html and work/brief-generator/x.html both resolve it right.
     Other sites on the same origin (github.io) are left alone. */
  var me = document.currentScript;
  if (!me || !me.src) return;
  var root = new URL('../', me.src).pathname;

  Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;

    var u;
    try { u = new URL(href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname.indexOf(root) !== 0) return;
    if (!/(\/|\.html)$/.test(u.pathname)) return;

    var i = href.indexOf('#');
    var base = i < 0 ? href : href.slice(0, i);
    var hash = i < 0 ? '' : href.slice(i);
    if (/[?&]focus=/.test(base)) return;
    a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + 'focus=' + f + hash);
  });
})();
