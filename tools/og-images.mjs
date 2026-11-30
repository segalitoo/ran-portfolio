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

   Fonts are self-hosted (tools/fonts), and the frames are the real hero wall
   frames (images/hero). Fails if a headline runs to three lines.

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
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #0C1330;
    font-family: InterOG, sans-serif; -webkit-font-smoothing: antialiased; }
  .t { position: absolute; left: 0; right: 0; top: 54px; text-align: center; }
  /* 34px, up from the mock's 30, so the name reads at 400px wide. */
  .n { font-size: 34px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, .72); }
  .h { margin: 20px auto 0; max-width: 640px; font-size: 72px; line-height: 1.04; font-weight: 600;
    letter-spacing: -0.04em; color: #FFFFFF; text-wrap: balance; }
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
    return { lines: Math.round(h.getBoundingClientRect().height / lh), font: document.fonts.check('600 72px InterOG') };
  });
  if (m.lines > 2) { console.error(`og-images: the ${view} headline runs to ${m.lines} lines`); failed = true; }
  if (!m.font) { console.error('og-images: the self-hosted font did not load'); failed = true; }
  const out = path.join(ROOT, 'images', 'og', `${SHARE[view].file}.jpg`);
  await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
  const hash = crypto.createHash('sha1').update(fs.readFileSync(out)).digest('hex').slice(0, 8);
  console.log(`  images/og/${SHARE[view].file}.jpg  ${Math.round(fs.statSync(out).size / 1024)} KB  "${H1[view]}" (${m.lines} lines)  v=${hash}`);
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
