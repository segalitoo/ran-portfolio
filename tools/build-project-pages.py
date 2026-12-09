#!/usr/bin/env python3
"""Project pages in the chosen -g template, one per project on the homepage.

Copy is lifted from the pages each project already had rather than
reinvented. The two Payoneer projects that never had a page get notes
built from the overview/challenge/solution lines design-a carries.
"""
import os, hashlib

ROOT = "/Users/rannsegal/Claude/ran-portfolio"
SITE = "https://segalitoo.github.io/ran-portfolio"

def ver(rel):
    try:
        with open(os.path.join(ROOT, rel), "rb") as f:
            return hashlib.sha1(f.read()).hexdigest()[:8]
    except OSError:
        return "0"

N = "night"; D = "day"

P = [
{
 "slug":"naymo","og":"naymo_2","kind":N,"imgs":"naymo","h1":"Voice tab switching for Chrome",
 "eyebrow":["By night","2026","Built by me, solo","Live, v0.1.5"],
 "video":("naymo","1098 / 868","The Naymo overlay listening, then jumping to the named tab"),
 "lede":"I keep 40 tabs open and never click the right one first time. Naymo listens for a hotkey, "
        "takes any part of a tab name, and puts that tab in front before you finish saying it. It "
        "also saves tabs by voice, so the command still works on something you closed last week.",
 "notes":[("What annoyed me","Forty tabs, and the one I wanted was always the one I could not find. "
           "Every existing switcher still made me read a list."),
          ("What I decided","<b>Speech recognition runs locally in the page, not on a server.</b> "
           "No API cost, no transcript stored, and no round trip to wait on."),
          ("What I built","A Manifest V3 extension: a service worker, a content script injected "
           "across all URLs, and an overlay that matches loosely enough to survive a half-said name.")],
 "scope":[("10+ languages, Hebrew included","Recognition runs in the browser, so the list is the browser's"),
          ("Nothing leaves the machine","No server, no API cost, no transcript stored"),
          ("Manifest V3, service worker and content script","Designed, coded and released by me"),
          ("Live at v0.1.5","Saved tabs reopen after the tab is closed")],
 "shots":["The launcher over a dark browser, one tab matched and lifted above the rest",
          "Saving a tab by voice, so the command outlives the tab",
          "Hotkey to switched tab, the whole path in three steps"],
 "cta":("Try it","https://naymo.vercel.app/"),
},
{
 "slug":"zoom-for-kids","og":"zoom_2","kind":N,"imgs":"zoom","h1":"Kid-friendly Zoom controls",
 "eyebrow":["By night","2026","Built by me, solo","Live, v1.1.0"],
 "video":("zoomi","760 / 950","The panel open in a Zoom class, a reaction sent and the mic toggled"),
 "lede":"My son could not find the mute button in his Zoom class. Zoom is drawn for adults in "
        "meetings, not for seven year olds in lessons, so I built an overlay that puts the four "
        "controls a child actually needs at a size they can hit, in a skin they pick themselves.",
 "notes":[("What annoyed me","Watching a child hunt a grey toolbar for the one control that mattered, "
           "while the lesson carried on without him."),
          ("What I decided","<b>The overlay asks for zero Chrome permissions</b> and its host access "
           "stops at zoom.us meeting URLs. When the user is seven, permissions are the whole safety story."),
          ("What I built","A Manifest V3 content script over the Zoom web client: reactions, hand "
           "raise and mute, mapped to the real controls underneath and sized for small hands.")],
 "scope":[("Four controls, nothing else","Reactions, hand raise and mute, at a size a child can hit"),
          ("Zero Chrome permissions","Host access scoped to zoom.us meeting URLs only"),
          ("Four skins, chosen by the kid","Classic, Gamer, Space and Candy, remembered between calls"),
          ("Five languages","Live at v1.1.0")],
 "shots":["The panel in Hebrew, reactions across the top and mute held apart at the bottom",
          "A reaction going out, mapped to the Zoom control underneath",
          "The skins a child can switch between, remembered for the next call"],
 "cta":("Try it","https://segalitoo.github.io/Zoom-for-kids/"),
},
{
 "slug":"mint","og":"mint_1","kind":N,"imgs":"mint","h1":"On-brand ad generator","anchor":"tools",
 "eyebrow":["By night","2026","Built by me, solo","Live"],
 # Seven seconds built in Remotion from layers lifted out of the
 # recording: the cables draw, then each placement lands with a
 # spring and glows once. motion/ holds the composition,
 # tools/mint-board-reveal.py the layers.
 "video":("mint","1256 / 1218","The Mint canvas: a cable drawing to each placement in turn, the placement landing as it arrives"),
 "video_class":"live--solid",
 "lede":"At Payoneer I watched designers rebuild the same ad in 4 sizes, week after week. Mint "
        "takes a brand kit and a prompt and returns every size, copy included.",
 # The meta and og description keep the previous lede for now (pilot round).
 "meta":"At Payoneer I watched designers rebuild the same ad in four sizes, week after week. Mint "
        "takes a brand kit, a format and a prompt, and returns finished creative with the copy "
        "already written for the platform. The output is real layout, not a model guessing at text.",
 "notes":[("What I decided","<b>Headless Chrome composites the artwork</b>, so the type is real "
           "text, never painted by the model."),
          ("What I built","React 19 and Vite, Supabase for the asset library, Gemini for visuals "
           "and copy.")],
 "scope":[("One prompt, the whole set","Instagram, Facebook, LinkedIn and Stories"),
          ("Copy written per platform","From your brand kit"),
          ("Every result can be remixed","A near miss becomes a starting point")],
 "shots":["The canvas: one prompt panel feeding a set of finished placements",
          "A generated placement with its copy, ready to remix",
          "The same brief carried across formats without a redraw"],
 "cta":("Try it","https://payoneer-ad-generator.vercel.app/"),
},
{
 "slug":"shhh","og":"shhh_2","kind":N,"imgs":"shhh","glue":("not mid-thought.",),"h1":"Voice typing for Mac",
 "eyebrow":["By night","2026","Built by me, solo","Live"],
 "video":None,
 "hero_art_class":"pg-hero__art--flush",
 "hero_html":f"""<!-- Drawn to run off its own bottom edge, so it is hung from the
               bottom of the hero rather than centred in it: the window
               is cut by the fold line instead of stopping short of it.

               The nine wave bars are painted out of the WebP and
               rebuilt as elements, so the one part of the drawing that
               should move does, and the picture keeps its own alpha
               rather than becoming a video with a transparency codec
               to negotiate. Lossless WebP: flat UI with text comes out
               both smaller and sharper that way than it does lossy. -->
          <div class="shhh-art">
            <img class="shhh-art__i" src="../images/opt/shhh_inner_base.webp?v={ver('images/opt/shhh_inner_base.webp')}"
                 width="384" height="394" fetchpriority="high" decoding="async"
                 alt="The Shhh dictation pill listening above a notes window, the phrase it has picked up so far showing inside it">
            <div class="wv" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
          </div>""",
 "lede":"macOS makes you pick English or Hebrew. I write both, often inside one sentence, so Shhh "
        "listens from the menu bar, works out which language is which while you talk, and pastes "
        "into whatever app is in front. Grammar is cleaned up once you stop, not mid-thought.",
 "notes":[("What annoyed me","Switching dictation language mid-sentence, which is exactly when you "
           "cannot spare the attention."),
          ("What I decided","<b>The grammar pass waits until you stop talking.</b> Correcting mid-flow "
           "guesses at a sentence that is not finished, and gets it wrong often enough to be worse."),
          ("What I built","A Python core with a Swift menu bar app on top, streaming to Google Cloud "
           "Speech-to-Text over gRPC so words land while you are still speaking.")],
 "scope":[("English and Hebrew, no mode switch","Language detected as you speak"),
          ("Words appear while you talk","A streaming gRPC connection carries them as you speak"),
          ("Lands in the frontmost app","A global hotkey anywhere, pasted through AppleScript"),
          ("Grammar cleaned on a finished thought","The pass runs once dictation stops")],
 "shots":["Dictating into a document, the pill showing the phrase as it lands",
          "The menu bar app, out of the way until the hotkey",
          "A bilingual sentence transcribed without a mode switch"],
 "cta":("Try it","https://segalitoo.github.io/Shhh/"),
},
{
 "slug":"payoneer-website","og":"website_1","kind":D,"glue":("website redesign",),"imgs":"website","h1":"Payoneer website redesign",
 "eyebrow":["By day","Payoneer","2023","Led by me"],
 # The artwork itself, with the part of it that the project was about
 # put in motion. Built in motion/, rendered by npm run art.
 "video":("payoneer-website","640 / 600","The Payoneer homepage, the brand gradient travelling round its arc"),
 "lede":"I led the initiative to redesign payoneer.com after the rebrand. I set it up as a modular system, "
        "so regional teams could adapt pages to their market without redrawing them.",
 # The whole lede, uncut: the 155-character cut ended mid-sentence.
 "meta_full":"I led the initiative to redesign payoneer.com after the rebrand. I set it up as a modular system, "
             "so regional teams could adapt pages to their market without redrawing them.",
 "notes":[("What I inherited","A legacy interface that predated the rebrand, with page templates that "
           "had drifted apart market by market."),
          ("What I decided","To solve it as a system rather than a redesign. <b>Shared components with "
           "defined flex points</b>, so a market could change what it needed and nothing else."),
          ("What I led","The design direction, the component library, and the flows through to handoff.")],
 "scope":[("Global site, multi-market rollout","One system, many markets, no separate builds"),
          ("Component-based, with defined flex points","A market changes what it needs and nothing else"),
          ("Direction, library and handoff","Led by me across 2023"),
          ("Built to be adapted","Regional teams ship without a designer in the loop")],
 "shots":["The homepage after the rebrand, the arc motif carrying into the product story",
          "A product page assembled from the shared components",
          "The same template adapted for another market"],
 "cta":None,
},
{
 "slug":"email-design-system","og":"email_template_1","kind":D,"imgs":"email_template","h1":"Scalable email design system",
 "eyebrow":["By day","Payoneer","2023","Led by me"],
 # The artwork itself, with the part of it that the project was about
 # put in motion. Built in motion/, rendered by npm run art.
 "video":("payoneer-email","640 / 600","A Payoneer email template, its notification toggles switching off and back on"),
 "lede":"Every team built its emails from scratch, so no two matched and designers spent their week "
        "on production. I led a Figma template system with pre-approved components that lets "
        "marketers assemble on-brand email without a designer in the loop.",
 "notes":[("What I inherited","Fragmented production across teams and regions, with no single source "
           "of truth and no way to tell an approved layout from an improvised one."),
          ("What I decided","That the bottleneck was designers, not templates. <b>The system had to be "
           "usable by someone who had never opened Figma before</b>, or it would not be used at all."),
          ("What I led","The component library, the layout patterns, and the rules that keep an "
           "assembled email on brand once a designer is no longer checking it.")],
 "scope":[("A Figma template library","Approved components that snap together"),
          ("Built for marketers, not designers","Usable by someone who had never opened Figma"),
          ("Rules that hold without review","The layout keeps it on brand on its own"),
          ("Production time off the design team","Led by me in 2023")],
 "shots":["The builder beside the mailer it produces, controls on one side and output on the other",
          "A template assembled from approved blocks",
          "The same system rendering a different campaign"],
 "cta":None,
},
{
 "slug":"brand-portal","og":"brand_portal_1","kind":D,"imgs":"brand_portal","h1":"Payoneer brand portal",
 "eyebrow":["By day","Payoneer","2022 to 2025","Led by me"],
 # The artwork itself, with the part of it that the project was about
 # put in motion. Built in motion/, rendered by npm run art.
 "video":("payoneer-portal","640 / 600","The Payoneer brand portal, its colour swatches cycling through the palette"),
 "lede":"The guidelines lived in PDFs on shared drives, so every office read the brand slightly "
        "differently. I led the build of a portal that made the current guidance the easiest thing "
        "to find, covering logo, typography, colour, photography and tone of voice, with the assets "
        "downloadable in the same place.",
 "notes":[("What I inherited","Brand guidance as a set of PDFs on shared drives, with no way to tell "
           "which version was current. Every office worked from whichever copy it happened to have, "
           "so the brand drifted a little further apart with each campaign."),
          ("What I decided","That the fix was not a better document. <b>The current guidance had to be "
           "the easiest thing in the building to find</b>, and the asset had to sit next to the rule "
           "that governs it, or people would keep reaching for the copy already on their desktop."),
          ("What I led","The build of a portal covering logo, typography, colour, photography and tone "
           "of voice, with searchable guidance, downloadable collections, and the icon and persona "
           "libraries in the same place. Owned and maintained from 2022 to 2025.")],
 "scope":[("Logo, type, colour, photography, tone of voice","The five things every office was interpreting on its own"),
          ("Assets beside the rule that governs them","Downloadable from the page you are already reading"),
          ("Icon and persona libraries included","Searchable, and downloadable as collections"),
          ("Owned and maintained 2022 to 2025","Three years, not a launch")],
 "shots":["Persona photography sets, browsable and downloadable as collections",
          "A single asset with its formats and sizes beside it",
          "The icon library, with the writing guidance next to it"],
 "cta":("View live Brand Portal","https://brand.payoneer.com/d/2se7J1LxhL79/"),
 # Two blocks after Scope, in the page's own components: the metrics as
 # scope facts, then the source and dates in small type, and the vendor note as a
 # decision paragraph. Numbers exactly as Ran supplied them: do not round.
 "extra":"""
      <section class="pg-scope">
        <h2 class="pg-scope__k">Adoption and scale (90-day Frontify snapshot)</h2>
        <div class="pg-scope__g">
          <p class="pg-scope__i">5,120+ total managed assets<span>+211 QoQ</span></p>
          <p class="pg-scope__i">506 registered users<span>131 quarterly active (26%), 62 average monthly active (+11 vs. prior 6 calendar months)</span></p>
          <p class="pg-scope__i">12,455 quarterly asset downloads<span>+2.3k QoQ</span></p>
          <p class="pg-scope__i">11,004 quarterly external integration uses<span>views &amp; downloads</span></p>
          <p class="pg-scope__i">6,354 quarterly guidelines page views<span>across 849 unique visitors (+83 QoQ)</span></p>
          <p class="pg-scope__i">Top active markets<span>China, Israel, Hong Kong, United States</span></p>
        </div>
        <p class="pg-scope__src">Source: Frontify analytics, 90 days from Nov&nbsp;4, 2024 to Feb&nbsp;2, 2025. Monthly active users: Aug&nbsp;2024 to Jan&nbsp;2025.</p>
      </section>

      <section class="pg-scope">
        <h2 class="pg-scope__k">Vendors and governance</h2>
        <p class="pg-note__d">I also owned the operations behind the platform. I sourced and evaluated enterprise creative vendors (including Frontify and Shutterstock), ran the commercial negotiations, worked with Legal on contracts and renewals, and managed the rollout across 8&nbsp;in-house designers (Israel, Germany, Argentina), 4&nbsp;freelancers (Israel, Ukraine, US, UK) and 2&nbsp;Israeli agencies.</p>
      </section>
""",
},
{
 "slug":"customer-image-library","og":"photoshoot_1","kind":D,"imgs":"photoshoot","h1":"Customer image library",
 "eyebrow":["By day","Payoneer","2022","Led by me"],
 # The artwork itself, with the part of it that the project was about
 # put in motion. Built in motion/, rendered by npm run art.
 "video":("payoneer-images","640 / 600","The customer image library, light travelling across the commissioned photography"),
 "lede":"Stock imagery made Payoneer look like every competitor it had, which works against a brand "
        "built on global inclusion. I led one original shoot in South Africa, cast to represent "
        "customers across the markets we serve, and catalogued the results so any team could "
        "find the right frame without asking.",
 "notes":[("What I inherited","Generic stock, interchangeable with what every competitor was running, "
           "and a promise about global inclusion that the pictures did not support."),
          ("What I decided","To commission original photography rather than better stock, and to "
           "cover every market from one shoot. <b>The people in frame are cast models, not "
           "customers</b>."),
          ("What I led","The casting, the shot list and the look, then the catalogue that kept "
           "them findable once the excitement wore off.")],
 "scope":[("One original shoot, on location in South Africa","Commissioned for Payoneer and owned outright"),
          ("Cast to represent customers worldwide","Chosen for the businesses the company serves"),
          ("Catalogued by region, use case and theme","Findable without asking a designer"),
          ("An owned library","No further reliance on generic stock")],
 "shots":["A grid from the library, cast to represent customers worldwide",
          "The same set applied across channels",
          "Scenarios shot to match real use cases rather than generic office stock"],
 "cta":None,
 "extra":"""
      <section class="pg-scope">
        <h2 class="pg-scope__k">Production and agencies</h2>
        <p class="pg-note__d">I ran production for Payoneer&rsquo;s global customer persona photo library and its flagship digital video commercials, with a UK agency. I oversaw the shoots on location in South Africa, and the whole run from scoping vendors and contracting through Legal to delivering the final assets into the Frontify brand portal.</p>
      </section>
""",
},
{
 "slug":"icon-packages","og":"icon_packages_1","kind":D,"glue":("of proportions.",),"imgs":"icon_packages","h1":"Icon packages",
 "eyebrow":["By day","Payoneer","2022 to 2025","Led by me"],
 # Four artefacts of one system, crossing one into the next.
 # Built in motion/, rendered by npm run payoneer.
 "video":("payoneer-icons","1120 / 592","The icon system: the drawn sets, the named library, the sheets, and the four tiers side by side"),
 "video_class":"live--solid",
 "lede":"Icons were drawn fresh for every feature and campaign, so nothing matched and every new "
        "piece of work started with a redraw. I led one tiered system covering functional UI, "
        "illustrative brand and animated icons, sharing a stroke weight and a set of proportions.",
 "notes":[("What I inherited","Ad hoc icons with no shared standard. The visual language fragmented, "
           "and every new feature or campaign waited on someone drawing another set."),
          ("What I decided","Three tiers rather than one library. <b>Functional, illustrative and "
           "animated share a stroke weight and a set of proportions</b>, so they read as one family "
           "while each does a job the others cannot."),
          ("What I led","The system and the usage guidance that came with it, maintained alongside "
           "the brand portal from 2022 to 2025.")],
 "scope":[("Three tiers, one family","Functional, illustrative and animated"),
          ("One stroke weight and proportion set","What makes the tiers read as a single language"),
          ("Usage guidance included","So the tiers are not used&nbsp;interchangeably"),
          ("Maintained 2022 to 2025","Alongside the brand portal")],
 "shots":["The functional grid, drawn to one stroke weight",
          "Illustrative icons against the functional set they sit beside",
          "Animated icons, the third tier of the same family"],
 "cta":None,
},
]

# The site nav: one link per home-page group, then Contact. The same six
# labels as the home page. focus-carry.js puts them in a track's order.
NAV = [("work", "g1", "Brand systems"), ("tools", "g2", "AI systems"),
       ("bay", "g3", "AI creative"), ("motion", "g4", "Motion"), ("ai", "g5", "Side projects"),
       ("contact", None, "Contact")]

def nav_links(ind):
    return "".join(
        ind + ('<a class="nav__a" href="../#%s" data-group="%s">%s</a>\n' % (h, g, t) if g
               else '<a class="nav__a" href="../#%s">%s</a>\n' % (h, t))
        for h, g, t in NAV)

CHEV = ('<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" '
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M6 9l6 6 6-6"/></svg>')

BY = {p["slug"]: p for p in P}
ORDER = [p["slug"] for p in P]

# "Next project" runs as one loop over every project page on the home
# page, in its default order: G1 (with Icon packages from the
# disclosure), G2, G3, G5, then back to the start. Agent Blueprint is an
# external app and the iteration log is a tool page, so neither is in
# the loop. ad-studio.html and ad-motion.html are off the home page and
# out of the loop. Four of these pages are hand-written; their Next
# links follow this same list and have to be changed by hand if it
# changes.
CHAIN = [
    ("payoneer-website-g.html", "Payoneer website redesign"),
    ("email-design-system-g.html", "Scalable email design system"),
    ("brand-portal-g.html", "Payoneer brand portal"),
    ("customer-image-library-g.html", "Customer image library"),
    ("icon-packages-g.html", "Icon packages"),
    ("ai-workflow.html", "AI production workflow"),
    ("brief-generator.html", "Brief generator"),
    ("mint-g.html", "On-brand ad generator"),
    ("bingo-bay.html", "Bingo Bay, art&#8209;directed with&nbsp;AI"),
    ("tradersmood.html", "What the chart doesn&rsquo;t&nbsp;show."),
    ("naymo-g.html", "Voice tab switching for Chrome"),
    ("zoom-for-kids-g.html", "Kid-friendly Zoom controls"),
    ("shhh-g.html", "Voice typing for Mac"),
]
CHAIN_FILES = [f for f, _ in CHAIN]

# No line may end on one word by itself (Ran's rule). CSS balance and
# pretty handle most of it; where they cannot, a page lists the last two
# words that must stay together. Only the visible H1 and lede change (the
# title, meta and og text stay as they are). In a lede the pair gets a
# non-breaking space. In an H1 the words are too big for that: two of
# them can be wider than a phone, so the pair goes in a .pg-keep span
# that only holds together from the width where it fits (inner-g.css).
def glue(text, p, heading=False):
    for pair in p.get("glue", ()):
        a, b = pair.rsplit(" ", 1)
        if heading:
            text = text.replace(pair, '<span class="pg-keep">' + pair + '</span>')
        else:
            text = text.replace(pair, a + "&nbsp;" + b)
    return text

for _p in P:
    for _pair in _p.get("glue", ()):
        if _pair not in _p["h1"] and _pair not in _p["lede"]:
            raise SystemExit("glue pair not in the H1 or lede of %s: %s" % (_p["slug"], _pair))

def next_of(filename):
    return CHAIN[(CHAIN_FILES.index(filename) + 1) % len(CHAIN)]

THEME = ('<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         'stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4'
         'M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>\n        '
         '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         'stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>')


def img_name(p, i):
    """mint borrows three Payoneer frames; every other project has its own four."""
    if p["imgs"] == "mint":
        return ["mint_1", "payoneer_1", "payoneer_2", "payoneer_3"][i]
    return "%s_%d" % (p["imgs"], i + 1)


def hero(p):
    # A project may supply its own hero markup. Shhh does: its dictation
    # pill is nine divs and one keyframe on the product site, so the page
    # carries the real component instead of a screenshot of it.
    if p.get("hero_html"):
        return p["hero_html"]
    if p["video"]:
        stem, ar, label = p["video"]
        cls = " " + p["video_class"] if p.get("video_class") else ""
        return f'''<figure class="live{cls}" data-live style="--ar:{ar}">
            <video class="live__v" poster="../assets/media/{stem}-poster.webp" muted loop playsinline preload="none"
                   aria-label="{label}">
              <source src="../assets/media/{stem}.webm" type="video/webm">
              <source src="../assets/media/{stem}.mp4" type="video/mp4">
            </video>
            <img class="live__print" src="../assets/media/{stem}-poster.webp" alt="" aria-hidden="true">
          </figure>'''
    n = img_name(p, 0)
    return f'''<figure class="pg-shot">
            <img src="../images/opt/{n}-1440.webp"
                 srcset="../images/opt/{n}-720.webp 720w, ../images/opt/{n}-1440.webp 1440w"
                 sizes="(max-width: 900px) 100vw, 620px"
                 alt="{p['shots'][0]}" width="1440" height="761" fetchpriority="high" decoding="async">
          </figure>'''


def gallery(p):
    out = ""
    for i in range(1, 4):
        n = img_name(p, i)
        cap = p["shots"][i - 1]
        out += f'''          <figure class="pg-gal__i">
            <button class="pg-gal__b" type="button" aria-label="View larger: {cap}">
              <img src="../images/opt/{n}-1440.webp"
                   srcset="../images/opt/{n}-720.webp 720w, ../images/opt/{n}-1440.webp 1440w"
                   sizes="(max-width: 900px) calc(100vw - 40px), 1168px"
                   alt="{cap}" width="1440" height="761" loading="lazy" decoding="async">
            </button>
          </figure>
'''
    return out


def page(p):
    # A page can give a whole meta description that ends on a full sentence
    # (meta_full); otherwise the old 155-character cut stands, unchanged.
    desc = p["meta_full"] if "meta_full" in p else p.get("meta", p["lede"])[:155]
    # The loop is CHAIN, above. It runs through the hand-written pages too.
    nxt_href, nxt_t = next_of(p["slug"] + "-g.html")
    # Mint sits with the team tooling (#tools), not with the shipped code.
    anchor = p.get("anchor") or ("ai" if p["kind"] == N else "work")
    notes = "".join(f'''        <div>
          <h2 class="pg-note__k">{k}</h2>
          <p class="pg-note__d">{d}</p>
        </div>
''' for k, d in p["notes"])
    scope = "".join(f'          <p class="pg-scope__i">{a}<span>{b}</span></p>\n' for a, b in p["scope"])
    art_mod = (" " + p["hero_art_class"]) if p.get("hero_art_class") else ""
    cta = ""
    if p["cta"]:
        cta = ('\n          <div class="acts"><a class="btn btn--fill" href="%s" target="_blank" '
               'rel="noopener">%s <i>&rarr;</i></a></div>' % (p["cta"][1], p["cta"][0]))

    return f'''<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0C1020" media="(prefers-color-scheme: dark)">
  <title>{p['h1']} &middot; Ran Segal</title>
  <meta name="description" content="{desc}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="{SITE}/work/{p['slug']}-g.html">
  <meta property="og:title" content="{p['h1']} &middot; Ran Segal">
  <meta property="og:description" content="{desc}">
  <!-- JPEG at the canonical 1200x630, not the WebP export. LinkedIn and X
       do not reliably render WebP previews, and this site is circulated
       as a bare link, so the card is a functional requirement. Built by
       tools/make-og.py from the same source image. -->
  <meta property="og:image" content="{SITE}/images/og/{p['slug']}.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{p['h1']} &middot; Ran Segal">
  <meta name="twitter:image" content="{SITE}/images/og/{p['slug']}.jpg">
  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://api.fontshare.com">
  <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
  <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=recia@600&amp;display=swap">
  <link rel="preload" href="https://cdn.fontshare.com/wf/PBY56LM5FFEBDIZDNUUO76YQXDZJGC42/2CTKRJA5DZMZ47NTYGQOXKSH3D32R4QS/GPQV7JYHDGWFCQ75A2JN2FRBNZESM3IN.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap">
  <link rel="stylesheet" href="../brand-system/fonts.css?v={ver('brand-system/fonts.css')}">
  <link rel="stylesheet" href="../brand-system/tokens.css?v={ver('brand-system/tokens.css')}">
  <link rel="stylesheet" href="../assets/site.css?v={ver('assets/site.css')}">
  <link rel="stylesheet" href="../assets/live.css?v={ver('assets/live.css')}">
  <link rel="stylesheet" href="../assets/inner-g.css?v={ver('assets/inner-g.css')}">
  <script src="../assets/analytics.js?v={ver('assets/analytics.js')}" defer></script>
  <script src="../assets/vendor/lenis.min.js?v={ver('assets/vendor/lenis.min.js')}" defer></script>
  <script src="../assets/scroll.js?v={ver('assets/scroll.js')}" defer></script>
  <script src="../assets/site.js?v={ver('assets/site.js')}" defer></script>
  <script src="../assets/live.js?v={ver('assets/live.js')}" defer></script>
  <script src="../assets/focus-carry.js?v={ver('assets/focus-carry.js')}" defer></script>
  <script>
    /* ?focus= on a project page: the nav links wait, hidden, until
       focus-carry.js has put them in the track's order, so the default
       order never paints (site.css, .is-navsort). DOMContentLoaded comes
       after every deferred script has run or failed, and the timer is a
       last resort, so the nav cannot stay hidden. */
    (function () {{
      try {{
        var f = (new URLSearchParams(location.search).get('focus') || '').trim().toLowerCase();
        if (f !== 'ops' && f !== 'ai' && f !== 'design') return;
        var r = document.documentElement;
        var show = function () {{ r.classList.remove('is-navsort'); }};
        r.classList.add('is-navsort');
        document.addEventListener('DOMContentLoaded', show);
        setTimeout(show, 3000);
      }} catch (e) {{ }}
    }})();
  </script>
</head>

<body class="pg">
  <nav class="nav" id="nav">
    <div class="nav__in">
      <a class="nav__me" href="../">Ran Segal</a>
      <div class="nav__links" id="navLinks">
{nav_links('        ')}      </div>
      <button class="nav__menu" id="menuBtn" type="button" aria-expanded="false" aria-controls="navSheet">Menu {CHEV}</button>
      <button class="nav__theme" id="themeBtn" aria-label="Toggle light and dark theme">
        {THEME}
      </button>
    </div>
  </nav>
  <div class="nav__sheet" id="navSheet" hidden>
{nav_links('    ')}  </div>

  <main>
    <header class="pg-hero">
      <div class="pg-wrap pg-hero__in">
        <div>
          <a class="pg-back" href="../#{anchor}"><i>&larr;</i> All work</a>
          <h1 class="pg-h1">{glue(p['h1'], p, heading=True)}</h1>
          <p class="pg-lede">{glue(p['lede'], p)}</p>{cta}
        </div>
        <div class="pg-hero__art{art_mod}">
          {hero(p)}
        </div>
      </div>
    </header>

    <div class="pg-wrap">
      <section class="pg-notes">
{notes}      </section>

      <section class="pg-scope">
        <h2 class="pg-scope__k">Scope</h2>
        <div class="pg-scope__g">
{scope}        </div>
      </section>
{p.get("extra", "")}
      <section class="pg-ev" aria-label="Screens from the project">
        <div class="pg-gal">
{gallery(p)}        </div>
      </section>

      <nav class="pg-next">
        <a href="{nxt_href}">
          <span><span class="pg-next__k">Next</span><span class="pg-next__t" style="display:block">{nxt_t}</span></span>
          <i>&rarr;</i>
        </a>
      </nav>

      <footer class="pg-foot">
        <span>Ran Segal &copy; 2026</span>
        <span class="pg-foot__links">
          <a href="https://www.linkedin.com/in/ran-segal-d/" target="_blank" rel="noopener">LinkedIn</a>
          <a href="mailto:segalitoo@gmail.com">Email</a>
        </span>
      </footer>
    </div>
  </main>

  <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Image viewer">
    <button class="lb__x" aria-label="Close image viewer">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
    <img id="lbImg" alt="">
  </div>

  <script>
    /* site.js wires the viewer to its own frame classes. The gallery
       uses neither, so it hands its own figures over.

       The gallery is the evidence on this page, so the viewer has to be
       reachable without a mouse: each figure is a real button, opening
       moves focus to Close, Tab is held inside the dialog while it is
       open, and closing hands focus back to the button that opened it.
       Escape is already handled in site.js. */
    (function () {{
      var lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg');
      var closeBtn = lb && lb.querySelector('.lb__x');
      var opener = null;

      document.addEventListener('click', function (e) {{
        var btn = e.target.closest('.pg-gal__b');
        if (!btn || !lb) return;
        var img = btn.querySelector('img');
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lb.classList.add('is-open');
        document.body.classList.add('is-locked');
        opener = btn;
        /* The overlay is visibility:hidden until the class lands, and a
           hidden element cannot take focus, so this waits a frame. */
        if (closeBtn) requestAnimationFrame(function () {{ closeBtn.focus(); }});
      }});

      /* Without this the tab order walks the page behind the overlay,
         which is worse than no dialog at all: the reader is moving
         through things they cannot see. */
      document.addEventListener('keydown', function (e) {{
        if (!lb || !lb.classList.contains('is-open')) return;
        if (e.key === 'Tab' && closeBtn) {{ e.preventDefault(); closeBtn.focus(); }}
      }});

      /* site.js owns closing; it only toggles the class, so watch for that
         and return focus rather than duplicating its close paths. */
      if (lb && window.MutationObserver) {{
        new MutationObserver(function () {{
          if (!lb.classList.contains('is-open') && opener) {{ opener.focus(); opener = null; }}
        }}).observe(lb, {{ attributes: true, attributeFilter: ['class'] }});
      }}
    }})();
  </script>
</body>

</html>
'''


for p in P:
    path = os.path.join(ROOT, "work", "%s-g.html" % p["slug"])
    with open(path, "w") as f:
        f.write(page(p))
    print("wrote work/%s-g.html" % p["slug"])
