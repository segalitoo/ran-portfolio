/* TradersMood mood lines for the hero (Addendum 6). Same maths as The5ers/site-v3/line.js
   (Y per mood, k = .85), drawn as one stroked centre line with round caps, so the ends are round.
   Each line breathes with its mood through SMIL <animate> on d (keyframes precomputed here):
   calm = the wave travels left to right, with the drift; tense = a quick jitter; heavy = the fall sinks deeper and recovers; clear =
   the scribble settles and shifts while the climb lifts. Under reduced motion no <animate> is added. */
(function () {
  'use strict';
  var COL = { calm: '#47B7F1', tense: '#F0914A', heavy: '#AE84F2', clear: '#F2C14E' };
  var noise = function (x, s) { return Math.sin(x / 37 + s) * .5 + Math.sin(x / 13 + s * 2) * .3 + Math.sin(x / 5.3 + s * 3) * .2; };
  var tri = function (x, p) { var t = ((x % p) + p) % p / p; return t < .5 ? t * 4 - 1 : 3 - t * 4; };
  var K = .85, SW = 40, STEP = 8;
  /* y(x) for a mood at keyframe parameter v (0..1 around the loop). */
  var Y = {
    calm: function (x, v) { return K * (34 * Math.sin(2 * Math.PI * x / 560 + .4 - v * 2 * Math.PI) + noise(x, 1) * 2); },
    tense: function (x, v) { var a = [1, .7, 1.28, .82][v], s = [0, 14, -10, 6][v]; return K * (40 * a * tri(x + 18 + s, 74) * (.85 + .15 * Math.sin(x / 90)) + noise(x + s, 2) * 2); },
    clear: function (x, v) { var W = 1080, a = W * .42, sc = 1 - .45 * v, up = 1 + .24 * v; if (x < a) { var q = 1 - x / a; return K * (Math.sin(x / 24 + v * 2.2) * 70 * q * sc + noise(x, 3) * 4); } return K * (-(x - a) / (W - a) * 190 * up + noise(x, 4) * 2.5); },
    heavy: function (x, v) { var W = 1080, a = W * .3, b = W * .55, d = 150 + 70 * v, s = 18 * v; if (x < a) return K * (-30 - s + noise(x, 5) * 3); if (x < b) { var t = (x - a) / (b - a); return K * (-30 - s + (t * t * (3 - 2 * t)) * (d + s) + noise(x, 6) * 3); } return K * (120 + 70 * v + (x - b) / (W - b) * (18 + 30 * v) + Math.sin(x / 22) * 4 + noise(x, 7) * 2); }
  };
  /* Keyframe parameters and timing per mood. */
  var KF = {
    calm: { v: [0, .125, .25, .375, .5, .625, .75, .875, 1], dur: 9, mode: 'linear' },
    tense: { v: [0, 1, 2, 3, 0], dur: 1.1, mode: 'linear' },
    heavy: { v: [0, 1, 0], dur: 4.5, mode: 'spline' },
    clear: { v: [0, 1, 0], dur: 4.5, mode: 'spline' }
  };
  function pts(m, v) { var out = []; for (var x = 0; x <= 1080; x += STEP) out.push([x, Y[m](x, v)]); return out; }
  function d(p) { return 'M' + p.map(function (q) { return q[0] + ' ' + q[1].toFixed(1); }).join('L'); }
  var cache = {};
  function build(m) {
    if (cache[m]) return cache[m];
    var f = KF[m], frames = f.v.map(function (v) { return pts(m, v); }), lo = Infinity, hi = -Infinity;
    frames.forEach(function (p) { p.forEach(function (q) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }); });
    var pad = SW / 2 + 2, vb = [-pad, lo - pad, 1080 + 2 * pad, hi - lo + 2 * pad];
    return (cache[m] = { vb: vb, ar: vb[2] / vb[3], frames: frames.map(d) });
  }
  window.__mood = {
    ar: function (m) { return build(m).ar; },
    el: function (m, animate) {
      var b = build(m), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
      svg.setAttribute('viewBox', b.vb.join(' ')); svg.setAttribute('aria-hidden', 'true');
      p.setAttribute('d', b.frames[0]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', COL[m]);
      p.setAttribute('stroke-width', SW); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      if (animate) {
        var a = document.createElementNS(NS, 'animate'), f = KF[m];
        a.setAttribute('attributeName', 'd'); a.setAttribute('dur', f.dur + 's'); a.setAttribute('repeatCount', 'indefinite');
        a.setAttribute('values', b.frames.join(';'));
        if (f.mode === 'spline') { a.setAttribute('calcMode', 'spline'); a.setAttribute('keyTimes', '0;0.5;1'); a.setAttribute('keySplines', '.45 0 .55 1;.45 0 .55 1'); }
        p.appendChild(a);
      }
      svg.appendChild(p); return svg;
    }
  };
})();
