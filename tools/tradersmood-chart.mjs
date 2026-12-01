// TradersMood home card, "The chart they felt" (direction B1, picked by Ran 2026-12-01).
// The market as a thin chart line, the week as it felt as one clean yellow line over it.
// Writes the card masters and the hero drift frame:
//   images/card/tradersmood-chart-{800,1600}.webp           desktop and tablet card (16:9)
//   images/card/tradersmood-chart-phone-{720,1280}.webp     phone card, logo and labels about 1.6x
//   images/hero-drift/g3-chart-{200,200b,320,480,720}.webp  hero drift frame (3:2, no logo, no labels)
//
//   node tools/tradersmood-chart.mjs            (OUT=<dir> to write somewhere else than the repo)
//
// Instrument Sans (SIL OFL) is kept outside the repo: INSTRUMENT_SANS=<ttf>, default
// ~/Claude/The5ers/reference/fonts/InstrumentSans[wdth,wght].ttf. Needs playwright-core (PLAYWRIGHT_CORE,
// same default as og-images.mjs) and python3 with Pillow for the WEBP encode.
// Shapes: the clear mood line from The5ers/site-v3/line.js without its hand noise, drawn as one even
// stroke; the market line from The5ers/explorations/chart-they-felt/build.js (seeded, example data).
import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = process.env.OUT || ROOT;
const require = createRequire(import.meta.url);
const FONT = process.env.INSTRUMENT_SANS || path.join(os.homedir(), 'Claude', 'The5ers', 'reference', 'fonts', 'InstrumentSans[wdth,wght].ttf');
if (!fs.existsSync(FONT)) { console.error(`tradersmood-chart: Instrument Sans not found at ${FONT}; set INSTRUMENT_SANS`); process.exit(1); }
const PW = process.env.PLAYWRIGHT_CORE || path.join(os.homedir(), 'Claude', 'KDP book ', 'node_modules', 'playwright-core');
let chromium;
try { ({ chromium } = require(PW)); } catch (e) { console.error(`tradersmood-chart: playwright-core not found at ${PW}; set PLAYWRIGHT_CORE`); process.exit(1); }
const LOGO = fs.readFileSync(path.join(ROOT, 'images', 'tradersmood', 'tradersmood-logo-paper.svg'), 'utf8').replace('<svg ', '<svg class="logo" ');

const CLEAR = '#F2C14E', INK = '#16120E', PAPER = '#F3EBDD', W = 1600, H = 900;
const f1 = (v) => v.toFixed(1);

// The market week: seeded, so every build draws the same chart.
function market(seed, shape, { W, y0, amp, n, x0 }) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - .5;
  const pts = []; let nz = 0;
  for (let i = 0; i <= n; i++) { const t = i / n; nz = nz * .55 + rnd() * .7; pts.push([x0 + t * W, y0 - (shape(t) + nz * .16) * amp]); }
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');
}
// The clear line: a scribble that settles, then a climb. Shape units are the 1080-wide post.
function clear() {
  const u0 = -24, u1 = 1104, x0 = -30, x1 = 1630, sx = (x1 - x0) / (u1 - u0), base = 660, k = 1.22, a = 1080 * .42, pts = [];
  for (let u = u0; u <= u1; u += 3) {
    const v = u < a ? Math.sin(u / 24) * 70 * (1 - u / a) : -(u - a) / (1080 - a) * 190;
    pts.push([x0 + (u - u0) * sx, base + v * k * sx]);
  }
  return 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L');
}

function page(o) {
  const PW_ = o.w || W, PH = o.h || H, vb = o.vb || `0 0 ${W} ${H}`;
  const mk = market(7, (t) => Math.sin(t * 9) * .3 - t * .2, { W: W + 40, y0: 600, amp: 170, n: 150, x0: -20 });
  const labels = o.labels === false ? '' : `
    <p class="lab" style="right:${o.lx}px;top:${o.my}px;color:${PAPER};opacity:.62">The market</p>
    <p class="lab" style="right:${o.lx}px;top:${o.hy}px;color:${CLEAR}">How it felt</p>`;
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: IS; src: url("file://${FONT}"); }
    * { margin: 0; box-sizing: border-box; }
    html, body { width: ${PW_}px; height: ${PH}px; overflow: hidden; }
    body { font-family: IS, sans-serif; position: relative; background: ${INK}; }
    svg.art { position: absolute; left: 0; top: 0; }
    .logo { position: absolute; left: ${o.lx}px; top: ${o.ly}px; height: ${o.lh}px; width: auto; }
    .lab { position: absolute; font-weight: 600; font-size: ${o.ls}px; letter-spacing: -.01em; line-height: 1; }
  </style><body>
  <svg class="art" width="${PW_}" height="${PH}" viewBox="${vb}">
    <path d="${mk}" fill="none" stroke="${PAPER}" stroke-opacity=".62" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="${clear()}" fill="none" stroke="${CLEAR}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>${o.logo === false ? '' : LOGO}${labels}</body>`;
}

const JOBS = [
  ['desktop', { lx: 88, ly: 78, lh: 54, ls: 40, hy: 232, my: 690 }],
  ['phone', { lx: 80, ly: 70, lh: 86, ls: 66, hy: 196, my: 700 }],
  ['drift', { w: 1440, h: 960, vb: '80 110 1350 900', labels: false, logo: false }],
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tm-chart-'));
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, o] of JOBS) {
  await p.setViewportSize({ width: o.w || W, height: o.h || H });
  await p.setContent(page(o)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(tmp, name + '.png') });
}
await b.close();

const py = `
import sys, os
from PIL import Image, ImageFilter
tmp, out = sys.argv[1], sys.argv[2]
card = os.path.join(out, 'images', 'card'); drift = os.path.join(out, 'images', 'hero-drift')
os.makedirs(card, exist_ok=True); os.makedirs(drift, exist_ok=True)
def save(im, p, q): im.save(p, 'WEBP', quality=q, method=6); print('  %s  %dx%d  %d KB' % (os.path.relpath(p, out), im.width, im.height, os.path.getsize(p) // 1024))
d = Image.open(os.path.join(tmp, 'desktop.png')).convert('RGB')
ph = Image.open(os.path.join(tmp, 'phone.png')).convert('RGB')
r = Image.open(os.path.join(tmp, 'drift.png')).convert('RGB')
save(d, os.path.join(card, 'tradersmood-chart-1600.webp'), 84)
save(d.resize((800, 450), Image.LANCZOS), os.path.join(card, 'tradersmood-chart-800.webp'), 84)
save(ph.resize((1280, 720), Image.LANCZOS), os.path.join(card, 'tradersmood-chart-phone-1280.webp'), 84)
save(ph.resize((720, 405), Image.LANCZOS), os.path.join(card, 'tradersmood-chart-phone-720.webp'), 84)
for w, h in [(720, 480), (480, 320), (320, 213), (200, 133)]:
    save(r.resize((w, h), Image.LANCZOS), os.path.join(drift, 'g3-chart-%d.webp' % w), 80)
# 200b: the blurred far-depth frame, matched to the existing g3-guests-200b (Gaussian radius 6 at 200 px).
save(r.resize((200, 133), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6)), os.path.join(drift, 'g3-chart-200b.webp'), 80)
`;
execFileSync('python3', ['-c', py, tmp, OUT], { stdio: 'inherit' });
