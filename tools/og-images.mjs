#!/usr/bin/env node
/* Link-preview images per view, and the share stubs that point at them.

     node tools/og-images.mjs

   Run by hand after a hero headline, a wall frame or a share text changes.

   Writes:
     images/og/home.jpg (default), ops.jpg, ai.jpg, design.jpg   1200x630 JPEG q86
     ops/index.html, ai/index.html, design/index.html            share stubs

   One rule for all four images: the name, the view's headline, then a strip of
   that view's work in page order, on the brand ink (#0C1330), centred so a
   square crop (WhatsApp) still shows the name and the whole headline.

   Source of truth: the headlines and the group order are READ FROM index.html
   (the hero script's T map, the default H1 in the markup, and the ORDER map),
   so this tool adds no copy of them. The share titles and descriptions below
   are their own texts (they differ from the page titles and ledes).

   Fonts are local: the headline in Recia 600, the site's headline face, the
   name in Inter (tools/fonts). Recia is read from outside the repo,
   ~/Claude/ran-portfolio-sources/fonts/Recia-Semibold.woff2 (the official
   Fontshare file, unmodified; set RECIA_WOFF2 to use another path). The
   licence forbids redistributing it through a public repository, so it
   never goes in this one. The site itself loads it from the Fontshare CDN. The frames are the real hero wall frames (images/hero).

   Fails if a headline runs to three lines, or if any headline line comes
   closer than 50px to the edge of the centred 630px square (WhatsApp's
   crop): every line must fit inside x 335 to 865.

   Playwright: set PLAYWRIGHT_CORE to a playwright-core folder, or it uses the
   copy in ~/Claude/KDP book /node_modules/playwright-core. */
import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE = 'https://segalitoo.github.io/ran-portfolio';
const require = createRequire(import.meta.url);
const RECIA = process.env.RECIA_WOFF2 || path.join(os.homedir(), 'Claude', 'ran-portfolio-sources', 'fonts', 'Recia-Semibold.woff2');
if (!fs.existsSync(RECIA)) { console.error(`og-images: Recia not found at ${RECIA}. It is kept outside the repo: download it from fontshare.com and put Recia-Semibold.woff2 there, or set RECIA_WOFF2.`); process.exit(1); }
const PW = process.env.PLAYWRIGHT_CORE || path.join(os.homedir(), 'Claude', 'KDP book ', 'node_modules', 'playwright-core');
let chromium;
try { ({ chromium } = require(PW)); } catch (e) { console.error(`og-images: playwright-core not found at ${PW}; set PLAYWRIGHT_CORE`); process.exit(1); }

// Share texts per view (the stubs and, for default, index.html's tags).
const SHARE = {
  default: { file: 'home', title: 'Ran Segal | Brand systems and AI workflows',
    desc: '15+ years leading international design teams and enterprise brand systems. Now I build AI production pipelines and custom tools.' },
  ops: { file: 'ops', title: 'Ran Segal | DesignOps and working AI tools',
    desc: '15+ years running multi-site creative teams, a DAM platform and vendor contracts. Now I build AI workflows and internal tools.' },
  ai: { file: 'ai', title: 'Ran Segal | AI does the volume. I direct it.',
    desc: '15+ years of brand and performance creative. Now I art-direct AI image and video work and build my own tools in code.' },
  design: { file: 'design', title: 'Ran Segal | Brand identity and art direction',
    desc: '15+ years designing visual languages, website redesigns, global campaigns and commercial shoots, with AI in the workflow.' },
};
// The strip: one frame per group (images/hero), in the view's group order.
const FRAME = { g1: 'brand-portal', g2: 'mint', g3: 'bingo-bay-keyart', g5: 'zoom-for-kids' };
// The square crop and the headline's margin inside it. 62px is the largest
// Recia size that keeps all four headlines on two lines inside that margin.
const SQUARE = 630, MARGIN = 50;
const HEAD_PX = Number(process.env.OG_HEAD_PX || 62);

// ── Read headlines and order from index.html ──────────────────────────
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const defaultH1 = (index.match(/<h1 class="o-hero__title" id="heroTitle">([\s\S]*?)<\/h1>/) || [])[1];
const tSrc = (index.match(/var T = (\{[\s\S]*?\n\s*\});/) || [])[1];
const oSrc = (index.match(/var ORDER = (\{[\s\S]*?\});/) || [])[1];
if (!defaultH1 || !tSrc || !oSrc) { console.error('og-images: could not read the H1, the T map or ORDER from index.html'); process.exit(1); }
const T = new Function(`return (${tSrc});`)();
const ORDER = Object.assign({ default: ['g1', 'g2', 'g3', 'g5'] }, new Function(`return (${oSrc});`)());
const H1 = { default: defaultH1.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() };
for (const v of ['ops', 'ai', 'design']) {
  if (typeof T[v].h1 !== 'string') { console.error(`og-images: the ${v} H1 is not a single string`); process.exit(1); }
  H1[v] = T[v].h1;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

function template(view) {
  const frames = ORDER[view].map((g) => `<img src="${url(`images/hero/${FRAME[g]}-400.webp`)}" alt="">`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: InterOG; font-weight: 600; src: url("${url('tools/fonts/Inter-SemiBold.woff')}") format("woff"); }
  @font-face { font-family: ReciaOG; font-weight: 600; src: url("${pathToFileURL(RECIA).href}") format("woff2"); }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #0C1330;
    font-family: InterOG, sans-serif; -webkit-font-smoothing: antialiased; }
  .t { position: absolute; left: 0; right: 0; top: 54px; text-align: center; }
  /* 34px, up from the mock's 30, so the name reads at 400px wide. */
  .n { font-size: 34px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, .72); }
  /* Recia, as on the site. ${HEAD_PX}px, not the spec's 74: at 74 the lines
     run wider than the 530px the square crop leaves inside its 50px margins. */
  .h { margin: 20px auto 0; max-width: ${SQUARE - 2 * MARGIN}px; font-family: ReciaOG, serif;
    font-size: ${HEAD_PX}px; line-height: 1.04; font-weight: 600;
    letter-spacing: -0.02em; color: #FFFFFF; text-wrap: balance; }
  .s { position: absolute; left: 48px; right: 48px; bottom: 48px; display: grid;
    grid-template-columns: repeat(4, 1fr); gap: 20px; }
  .s img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px;
    box-shadow: 0 18px 30px -14px rgba(0, 0, 0, .6); }
  </style></head><body>
  <div class="t"><div class="n">Ran Segal</div><div class="h">${esc(H1[view])}</div></div>
  <div class="s">${frames}</div></body></html>`;
}

function stub(view, hash) {
  const s = SHARE[view];
  const target = `../?focus=${view}`;
  const img = `${SITE}/images/og/${s.file}.jpg?v=${hash}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Share link for the ${view} view, written by tools/og-images.mjs: crawlers
     read the tags below, people are sent straight on to the view. -->
<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.desc)}">
<link rel="canonical" href="${SITE}/?focus=${view}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/${view}/">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(s.desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.title)}">
<meta name="twitter:description" content="${esc(s.desc)}">
<meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace('${target}' + location.hash);</script>
</head>
<body>
<noscript><a href="${target}">Ran Segal, portfolio</a></noscript>
<a href="${target}">Ran Segal, portfolio</a>
</body>
</html>
`;
}

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
let failed = false;
for (const view of ['default', 'ops', 'ai', 'design']) {
  const f = path.join(tmp, `${view}.html`);
  fs.writeFileSync(f, template(view));
  await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  const m = await page.evaluate(() => {
    const h = document.querySelector('.h'); const lh = parseFloat(getComputedStyle(h).lineHeight);
    // The real ink extent of each line, not the box.
    const r = document.createRange(); r.selectNodeContents(h);
    const rects = [...r.getClientRects()];
    return { lines: Math.round(h.getBoundingClientRect().height / lh),
      left: Math.min(...rects.map((x) => x.left)), right: Math.max(...rects.map((x) => x.right)),
      font: document.fonts.check('600 34px InterOG') && document.fonts.check('600 64px ReciaOG') };
  });
  const lo = (1200 - SQUARE) / 2 + MARGIN, hi = (1200 + SQUARE) / 2 - MARGIN;
  if (m.lines > 2) { console.error(`og-images: the ${view} headline runs to ${m.lines} lines`); failed = true; }
  if (m.left < lo || m.right > hi) { console.error(`og-images: the ${view} headline spans x ${m.left.toFixed(0)} to ${m.right.toFixed(0)}, outside ${lo} to ${hi}`); failed = true; }
  if (!m.font) { console.error('og-images: a self-hosted font did not load'); failed = true; }
  const out = path.join(ROOT, 'images', 'og', `${SHARE[view].file}.jpg`);
  await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
  const hash = crypto.createHash('sha1').update(fs.readFileSync(out)).digest('hex').slice(0, 8);
  console.log(`  images/og/${SHARE[view].file}.jpg  ${Math.round(fs.statSync(out).size / 1024)} KB  "${H1[view]}" (${m.lines} lines, x ${m.left.toFixed(0)} to ${m.right.toFixed(0)})  v=${hash}`);
  if (view !== 'default') {
    fs.mkdirSync(path.join(ROOT, view), { recursive: true });
    fs.writeFileSync(path.join(ROOT, view, 'index.html'), stub(view, hash));
    console.log(`  ${view}/index.html`);
  }
}
await b.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log('  index.html keeps its own tags; run tools/restamp.py to bump home.jpg?v=');
if (failed) process.exit(1);
