/* Hand-drawn doodles for the hero's far layer (Addendum 7). Same language as the TradersMood
   mood lines: a centre line drawn as a filled outline whose width wavers with hand pressure, with
   round caps (the outline() of The5ers/site-v3/line.js). Inline SVG, no images. A few idle very
   slightly (CSS on an inner <g>, off under reduced motion). */
(function () {
  'use strict';
  var noise = function (x, s) { return Math.sin(x / 7 + s) * .5 + Math.sin(x / 3.1 + s * 2) * .3 + Math.sin(x / 1.7 + s * 3) * .2; };
  var f1 = function (v) { return v.toFixed(1); };
  /* One stroke: points -> outline with round caps; hw = half width in box units. */
  function stroke(P, hw, seed) {
    var L = [], R = [], n = P.length - 1;
    for (var i = 0; i <= n; i++) {
      var a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var w = hw * (1 + .22 * noise(i * 1.3, seed));
      L.push([P[i][0] - dy / len * w, P[i][1] + dx / len * w]); R.push([P[i][0] + dy / len * w, P[i][1] - dx / len * w]);
    }
    var rr = function (p, q) { return (Math.hypot(p[0] - q[0], p[1] - q[1]) / 2 * 1.001).toFixed(2); };
    return 'M' + L.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L')
      + 'A' + rr(L[n], R[n]) + ' ' + rr(L[n], R[n]) + ' 0 0 0 ' + f1(R[n][0]) + ' ' + f1(R[n][1])
      + 'L' + R.slice().reverse().map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L')
      + 'A' + rr(L[0], R[0]) + ' ' + rr(L[0], R[0]) + ' 0 0 0 ' + f1(L[0][0]) + ' ' + f1(L[0][1]) + 'Z';
  }
  function range(n, fn) { var o = []; for (var i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
  /* Shapes: [box w, box h, strokes (centre lines), idle]. Hand wobble comes from noise in the points. */
  var S = {
    squiggle: [100, 34, [range(40, function (t) { var x = 4 + 92 * t; return [x, 17 + 10 * Math.sin(t * 4.6 * Math.PI) + noise(x, 1) * 1.2]; })], ''],
    star: [100, 96, [(function () { var o = []; for (var i = 0; i <= 5.12; i += .04) { var k = Math.floor(i), f = i - k, a0 = -Math.PI / 2 + k * 4 * Math.PI / 5, a1 = a0 + 4 * Math.PI / 5;
      var p0 = [50 + 44 * Math.cos(a0), 52 + 44 * Math.sin(a0)], p1 = [50 + 44 * Math.cos(a1), 52 + 44 * Math.sin(a1)]; o.push([p0[0] + (p1[0] - p0[0]) * f + noise(i * 9, 2) * .8, p0[1] + (p1[1] - p0[1]) * f + noise(i * 9, 3) * .8]); } return o; })()], 'twinkle'],
    arrow: [100, 70, [range(30, function (t) { return [6 + 82 * t, 60 - 46 * t - 22 * Math.sin(t * Math.PI) + noise(t * 40, 4)]; }), [[62, 8], [88, 14.5], [78, 38]]], ''],
    circle: [100, 86, [range(46, function (t) { var a = -2.2 + t * (2 * Math.PI + .5), rr = 1 + .05 * Math.sin(t * 9); return [50 + 44 * rr * Math.cos(a), 43 + 36 * rr * Math.sin(a)]; })], 'sway'],
    sparkle: [100, 100, [[[50, 8], [51, 40]], [[50, 62], [49, 92]], [[8, 50], [38, 51]], [[62, 50], [92, 49]], [[22, 22], [34, 34]], [[66, 66], [76, 76]]], 'twinkle'],
    loop: [100, 46, [range(60, function (t) { return [6 + 80 * t - 9 * Math.sin(t * 6 * Math.PI), 27 - 15 * Math.cos(t * 6 * Math.PI) + noise(t * 60, 5) * .6]; })], ''],
    underline: [100, 30, [range(30, function (t) { var x = 4 + 90 * t; return [x, 12 - 5 * t + noise(x, 6) * 1.1]; }), range(24, function (t) { var x = 14 + 74 * t; return [x, 24 - 4 * t + noise(x, 8) * 1.1]; })], '']
  };
  var HW = 2.9;   /* half width in box units: 60% of the old stroke on screen at 85% size (was 4.2) */
  var cache = {};
  function d(name) { if (!cache[name]) { var s = S[name]; cache[name] = s[2].map(function (P, i) { return stroke(P, HW, i + name.length); }).join(''); } return cache[name]; }
  window.__doodle = {
    names: Object.keys(S),
    ar: function (n) { var s = S[n]; return (s[0] + 2 * HW + 4) / (s[1] + 2 * HW + 4); },
    el: function (n, animate) {
      var s = S[n], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
      var pad = HW + 2; svg.setAttribute('viewBox', [-pad, -pad, s[0] + 2 * pad, s[1] + 2 * pad].join(' ')); svg.setAttribute('aria-hidden', 'true');
      p.setAttribute('d', d(n)); g.appendChild(p); svg.appendChild(g);
      svg.setAttribute('class', 'dd t-ink' + (animate && s[3] ? ' i-' + s[3] : ''));
      return svg;
    }
  };
})();
