# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hiring managers and design leaders evaluating candidates for an in-house creative
or design leadership role. They arrive from a job application, a LinkedIn profile,
or an emailed link, usually with other candidates open in adjacent tabs and a few
minutes to decide. Their job is to decide whether to interview.

Recruiters and freelance enquiries are secondary and were not confirmed as an
audience to design for.

## Product Purpose

A personal portfolio for Ran Segal. Success is an interview invitation.

It exists to close the gap between how Ran is read on paper and what he actually
does: the CV reads as someone who oversees design work, while four shipped
products were designed, coded and released by him personally. The site's job is to
make the second thing the first thing a reader encounters.

## Positioning

Builds the tools the team uses.

Not a portfolio of side products, but of production tooling that makes real
creative teams faster. The origin story is the mechanism: Mint exists because Ran
watched Payoneer designers rebuild the same ad in four sizes, over and over.
A design manager who briefs tools cannot honestly make this claim; one who ships
them can.

## Operating Context

- Published at `https://segalitoo.github.io/ran-portfolio/` from GitHub Pages.
- Circulated as a bare link in applications, LinkedIn messages and email, so
  link-preview cards and per-project deep links are functional requirements, not
  polish. A single project is often the thing worth sending, not the whole site.
- Read on desktop first, phone second.
- The home page has four fixed groups: Payoneer systems (`#work`), AI team
  tooling (`#tools`: AI production workflow, brief generator, Mint, then the
  two live apps as a pair: AI image studio, external at
  https://rebg-ruddy.vercel.app/, and Agent Blueprint), AI creative craft
  (`#bay`, nav label "AI creative": Bingo Bay and TradersMood, two equal
  cards) and shipped code (`#ai`: Naymo, Zoom
  for Kids, Shhh). The old `#brand` group is gone; an empty `#brand` anchor
  in the `#bay` head catches old links. Cards never move between groups.
  `?focus=ops`, `?focus=ai` and `?focus=design` only reorder whole groups,
  and change the hero and the document title; anything else is the default
  view. Nothing is stored, and the track is carried on links only
  (`assets/focus-carry.js`).
- The home hero opens as a pile of the view's opening work that the visitor
  scatters into the drift (Addendum 9, `assets/hero-pile.js`); reduced motion
  and return visits in the same session go straight to the drift.

## Capabilities and Constraints

- **Binding:** the Crafel design system (see Brand Commitments).
- **Current implementation, explicitly not confirmed as durable:** vanilla
  HTML, CSS and JavaScript with no framework and no build step, served statically.
  `CLAUDE.md` states this as a convention, but it was not marked as a constraint
  future work must preserve. A rebuild may change stack.
- **Present but not marked binding:** light and dark themes (persisted to
  `localStorage` under `v2-theme`), and Hebrew/RTL support. Both exist in the
  wider workspace; neither was confirmed as a requirement for this site.
- Both "Icon packages" and "Customer image library" are live again: the first
  in the Payoneer grid, the second behind the "One more project" disclosure.
  The earlier note that they were cut no longer describes the site.
- Every one of the 36 screenshots in `images/` is 2120x1120, a single 1.893:1
  landscape ratio. No portrait, square or detail-crop exports exist yet. Varied
  re-exports are outstanding; `ASSET-SPEC.md` records what is needed.
- Hero loops are live for the four tools and the five Payoneer projects, in
  `assets/media/` as paired `.webm` (VP9 with alpha) and `.mp4` (HEVC with
  alpha), each with a `.webp` poster. The earlier note that no recordings
  existed was left behind by the rewrite.

## Brand Commitments

- The **Crafel design system** is authoritative and binding. Cobalt `#2563EB`
  primary, coral `#FF5D52` accent, near-navy `#0C1330` ink. Headlines use
  Recia 600 (Fontshare, ITF Free Font License, loaded from the Fontshare CDN,
  never hosted in this repo); body, nav, card titles and buttons use Inter.
  Tokens live in `brand-system/tokens.css`
  and are the source of truth; colours are not to be hardcoded.
- Name: Ran Segal. No fixed title in the nav or footer: the nav reads
  "Ran Segal" only, and the hero headline frames each `?focus=` track.
  "Creative Lead" is no longer used as his title. Career, as on his CVs:
  Graphic Designer, Marimedia, November 2011 to October 2012; Head of
  Studio, Taptica, October 2012 to March 2020; Brand & Marketing Design
  Manager, Payoneer, March 2020 to December 2025; independent AI workflows
  and design systems builder since January 2026. Experience is written
  as 15+ years everywhere.
- **No em dashes** in any generated copy. Standing instruction.
- The "Ad production with AI" section, parked on the `parked/ads-section`
  branch in October 2026, is back on `main`: its two cards (spec ads and
  motion from a static) opened the AI creative craft group (`#bay`),
  with their 640 and 320 card images restored from that branch. Since
  2026-11-30 the two cards are off the home page again (see the spec-ad
  pages note below). The
  branch and its `_parked/ads-section.html` stay as the record. Keep
  parked material off `main`: everything on `main` is published, and an
  underscore directory is NOT skipped here.
- 16 unreferenced stylesheets and scripts (128.5 KB: the inner-v3..v7 and
  opt-g/h/i iterations, cards-opt, dbar, inner-demo, projects.js, review.*,
  components.css) were removed from `main`. Nothing linked them and every
  file on `main` is published. They are in history at 8144fb4, so
  `git show 8144fb4:assets/opt-g.css` brings any of them back.
  `review.css`/`review.js` in particular carried a header saying they were
  not part of the shipped site.
- The source images (49 MB, 433 files: the full-size PNGs that
  `tools/optimize-images.py` reads to build `images/opt/`) are on the
  `sources/images` branch, not on `main`. No page referenced them and
  everything on `main` is published. Restore with
  `git checkout sources/images -- images/` before re-running the
  optimiser, and do not commit them back.
- Project copy is written in the first person about decisions made, not
  deliverables produced.

## Evidence on Hand

Real and verifiable:

- Four live tools with public URLs: Naymo (voice tab switching), Zoom for Kids,
  Mint (ad generator), Shhh (bilingual dictation).
- Technical claims verified against source, not marketing copy: Manifest V3 in
  both extensions, **zero Chrome permissions** requested by Zoom for Kids,
  Google Cloud Speech-to-Text over streaming gRPC in Shhh, Gemini plus Supabase
  in Mint.
- Three Payoneer programmes: website redesign (2023), email design system (2023),
  brand portal (2022 to 2025).
- 36 product screenshots in `images/`.
- Bingo Bay (`work/bingo-bay.html`): a take-home brief for an AI Creative
  Manager role at a large casual games studio. The studio is deliberately not
  named anywhere on the site, and neither is its own live game (referred to as
  "the category leader" if at all). Real: 55 logged generations with the
  rejection reason for each, 6 keepers, the locked palette and prompt template,
  the finished key art and two UI screens, an 81-second Suno loop mastered by
  hand. (The take-home's tool picks, Bria, Rive and Meshy, were cut from the
  page as the least essential part.) Sources are
  pulled in by `tools/bingo-bay-assets.py`.
- AI production workflow (`work/ai-workflow.html`): part 1 of the same
  take-home. It is a design, not a system anyone adopted; what keeps it honest
  is that seven of the nine stages link to where Bingo Bay actually ran them,
  and the two that do not (copy, whose chapter was cut from the Bingo Bay
  page, and delivery) say so. Keep that rule for any stage added later.
- Brief generator (`work/brief-generator.html`): the automation part of the same
  take-home. The assembly step runs live in the page; the n8n, Slack and Jira
  flow around it is a design, not a deployed system. The "7 to 9 hours a week"
  figure is an estimate from stated assumptions and is labelled as one; keep it
  that way. The Iteration Log (`work/brief-generator/iteration-log.html`) is a
  working in-browser tool with the 55 entries seeded.

- The spec-ad pages (`work/ad-studio.html`, `work/ad-motion.html`) are hidden:
  their cards are off the home page and they are out of the Next loop. The
  pages stay in the repo, unchanged and unlinked (they still link to each
  other). The notes below describe them as they are.
- Spec ads (`work/ad-studio.html`): unsolicited spec work for two real brands,
  Byoma and Lucy & Yak, named on the page and marked as spec, not affiliated and
  never run. Real: 12 ads (34 static files), motion loops for both, 13 signed gate
  decisions saved on review pages, 62 logged generations with verdicts, about
  30 paid credits, the 0 to 30 flag count (old checks against new checks on the
  same 30 v1 files, re-rendered from git history), and the public toolchain at
  github.com/segalitoo/video-ad-art-direction-. The toolchain was built with
  Claude Code as the engineer; the page says so. Images come from
  `tools/ad-studio-assets.py`. The brand claims in the ads (price,
  fragrance-free, vegan, the 3-1-1 ratio) are unverified with the brand, and
  the page says that too.

- TradersMood (`work/tradersmood.html`): a take-home for an Art Director role at
  a trading firm: a brand for a new video podcast. On the home page it sits in
  the AI creative craft group (`#bay`, nav label "AI creative"), the second of
  two equal cards after Bingo Bay.
  Real: the logo, four moods, 17 cover templates in Figma, a 12-second vertical
  video, and the 19-screen presentation live at tradersmood.vercel.app. All
  TradersMood imagery (guests, studio set, video) was made with AI, and the
  page says so. The feed test (6th of 6, then 1st, a check with AI models, not
  viewers) is no longer on the page. The home card shows the show's website mock-up
  (`images/card/tradersmood-site-*`), not the guests. The L1 files
  (`tradersmood-landing-*`) and the old B1 card exports
  (`tradersmood-chart-*` in `images/card/`) were deleted 2026-12-02. The B1
  chart line stays as the hero drift frame (`images/hero-drift/g3-chart-*`,
  built by `tools/tradersmood-chart.mjs`, which can re-export the card files). Images come from
  `tools/tradersmood-assets.py`. Copy is plain language for readers who never saw
  the process: no internal terms (ink, ground, swipe, renderer) on the page.
- Link-preview images live in `images/og/` and are referenced only from `<meta>`
  tags, so a check for "images a page shows" misses them. They were removed with
  the source images once and restored; keep them on main.

Absent, and not to be fabricated by future work:

- **No performance, conversion, adoption or revenue metrics of any kind,**
  with one sourced exception: the brand portal's 90-day Frontify analytics
  snapshot (November 4, 2024 to February 2, 2025), which Ran supplied and
  which is quoted on `work/brand-portal-g.html` exactly as given. The
  "Results" copy was deliberately rewritten from outcome claims to verifiable
  scope facts because no measurable outcomes were available. Do not reintroduce
  numbers that cannot be sourced.
- No testimonials, client quotes, press, or named customers.
- No screen recordings of any tool running.
- **Evidence gap against the positioning:** three of the four tools (Naymo,
  Zoom for Kids, Shhh) are personal-use software. Only Mint targets a team
  workflow, and it was built after leaving that team rather than deployed to it.
  The "tools the team uses" claim currently runs ahead of what the artefacts
  prove. The brief generator is the closest thing to team tooling on the site,
  but it too is a prototype, not something a team adopted. Future work should either strengthen the Mint evidence or phrase the
  claim so it stays true.

## Product Principles

1. **Evidence of building outranks description of leading.** Where a claim can be
   shown running, show it running rather than describing it.
2. **Every factual claim is checkable in a source or it is cut.** Scope facts
   beat adjectives; invented metrics are worse than no metrics.
3. **The self-built tools lead and the Payoneer systems corroborate.** Ordering
   is the argument, not a matter of taste.
4. **A single project must survive being sent on its own** with its own URL,
   its own preview card, and enough context to make sense cold.
5. **Write about decisions, not deliverables.** What was inherited, what was
   decided, and why.
