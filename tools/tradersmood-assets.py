#!/usr/bin/env python3
"""Images and video for work/tradersmood.html, pulled from the TradersMood take-home repo.

Copies what the page shows, at the sizes the page uses, and nothing else.

    python3 tools/tradersmood-assets.py --src ~/Claude/The5ers
    python3 tools/tradersmood-assets.py --guests-only   # just the home card
    python3 tools/tradersmood-assets.py --guest-videos-only   # just the three guest clips
"""
import argparse, json, os, shutil, subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images", "tradersmood")
MEDIA = os.path.join(ROOT, "assets", "media", "tradersmood")
MOODS = ["calm", "tense", "clear", "heavy"]
COL = {"calm": "#47B7F1", "tense": "#F0914A", "clear": "#F2C14E", "heavy": "#AE84F2"}


def save(im, rel, w, q=82):
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA") else "RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    return im.size


def pair(src, rel, w):
    """A 1x and a 2x export: rel-<w>.webp and rel-<2w>.webp."""
    im = Image.open(src)
    save(im, f"{rel}-{w}.webp", w)
    save(im, f"{rel}-{w * 2}.webp", w * 2)


def guests(src):
    """The home card: three guests from the Short, each on the set under the
    neon brackets in their mood colour (Maya calm blue, Priya tense orange,
    Marcus heavy purple). 16:9, 1600x900 and 800x450.

    Each 768x1376 start frame is scaled to a 533px column and cropped to
    900px tall from 30 per cent of the overflow, which keeps the bracket
    tops and the faces in. A 4px seam the colour of the set sits between
    the columns, so the three read as three takes of one set."""
    W, H = 1600, 900
    ground = (14, 14, 16)  # #0E0E10
    col = W // 3
    canvas = Image.new("RGB", (W, H), ground)
    for i, n in enumerate(["maya", "priya", "marcus"]):
        f = Image.open(os.path.join(src, f"assets/tradersmood/short/{n}-start-frame.png")).convert("RGB")
        f = f.resize((col, round(f.height * col / f.width)), Image.LANCZOS)
        top = round((f.height - H) * 0.30)
        canvas.paste(f.crop((0, top, col, top + H)), (i * col, 0))
    for i in (1, 2):
        canvas.paste(Image.new("RGB", (4, H), ground), (i * col - 2, 0))
    os.makedirs(os.path.join(ROOT, "images", "card"), exist_ok=True)
    canvas.save(os.path.join(ROOT, "images/card/tradersmood-guests-1600.webp"), "WEBP", quality=84, method=6)
    canvas.resize((800, 450), Image.LANCZOS).save(os.path.join(ROOT, "images/card/tradersmood-guests-800.webp"), "WEBP", quality=84, method=6)
    print("home card written to images/card/tradersmood-guests-{1600,800}.webp")


# The three guest clips at the end of "Every format": one per mood, the
# guest speaking on the set. Priya is take 2: take 1 holds a hard scowl and
# its audio clips at 0 dBFS; take 2 moves from worried to a small smile.
GUEST_CLIPS = [("maya", "maya-flow-set-take1"), ("priya", "priya-flow-set-take2"),
               ("marcus", "marcus-flow-set-take1")]


def guest_videos(src):
    """4:5 crops from y=110 (brackets and face stay in), 640x800, H.264 CRF 27
    with faststart, loudness -20 LUFS, AAC 96k. The poster is frame 0, the
    clip's own start still, as a WEBP."""
    short = os.path.join(src, "assets/tradersmood/short")
    os.makedirs(MEDIA, exist_ok=True)
    for key, name in GUEST_CLIPS:
        out = os.path.join(MEDIA, f"guest-{key}.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(short, name + ".mp4"),
                        "-vf", "crop=720:900:0:110,scale=640:800:flags=lanczos,format=yuv420p",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-profile:v", "high",
                        "-movflags", "+faststart",
                        "-af", "loudnorm=I=-20:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "96k", "-ac", "2",
                        out], check=True)
        png = f"/tmp/guest-{key}-poster.png"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0", "-i", out, "-frames:v", "1", png], check=True)
        Image.open(png).save(os.path.join(MEDIA, f"guest-{key}-poster.webp"), "WEBP", quality=80, method=6)
        os.remove(png)
        print(f"  guest-{key}.mp4 {os.path.getsize(out) // 1024} KB, poster "
              f"{os.path.getsize(os.path.join(MEDIA, f'guest-{key}-poster.webp')) // 1024} KB")


def main():
    ap = argparse.ArgumentParser()
    # The take-home repo lives at ~/Claude/The5ers, not ~/The5ers.
    ap.add_argument("--src", default=os.path.expanduser("~/Claude/The5ers"))
    ap.add_argument("--guests-only", action="store_true", help="only rebuild the home card")
    ap.add_argument("--guest-videos-only", action="store_true", help="only rebuild the three guest clips")
    a = ap.parse_args()
    if a.guests_only:
        guests(a.src)
        return
    if a.guest_videos_only:
        guest_videos(a.src)
        return
    fig = os.path.join(a.src, "assets/covers/figma-v3")
    v3 = os.path.join(a.src, "site-v3/public")

    for m in MOODS:
        save(Image.open(os.path.join(fig, f"YouTube · {m}.png")), f"yt-{m}-720.webp", 720)
    save(Image.open(os.path.join(fig, "YouTube · calm.png")), "yt-calm-1440.webp", 1440)
    # Chapter 06 shows two posts, one quote card and one story; only those are exported.
    for kind, m, rel, w in [("Post", "calm", "post-calm", 360), ("Post", "tense", "post-tense", 360),
                            ("Quote card", "clear", "card-clear", 360), ("Story", "heavy", "story-heavy", 300)]:
        save(Image.open(os.path.join(fig, f"{kind} · {m}.png")), f"{rel}-{w}.webp", w)
    pair(os.path.join(v3, "img/fig2-yt-calm.webp"), "yt-brackets", 640)
    for n in ["test-before", "test-after"]:
        pair(os.path.join(v3, f"img/{n}.webp"), n, 720)
    pair(os.path.join(a.src, "assets/tradersmood/scenes/studio-set-neon.jpg"), "set", 720)

    # The four line shapes, drawn by the same maths as the covers (site-v3/line.js).
    js = ("const {moodLine}=require(process.argv[1]);"
          "console.log(JSON.stringify(Object.fromEntries(['calm','tense','clear','heavy']"
          ".map(m=>[m,moodLine(m,{base:150,k:.85,wk:1.4})]))))")
    paths = json.loads(subprocess.check_output(["node", "-e", js, os.path.join(a.src, "site-v3/line.js")]))
    for m, d in paths.items():
        with open(os.path.join(OUT, f"line-{m}.svg"), "w") as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 300"><path d="{d}" fill="{COL[m]}"/></svg>\n')
    for name in ["tradersmood-logo-ink.svg", "tradersmood-logo-paper.svg"]:
        shutil.copy(os.path.join(a.src, "assets/logo", name), os.path.join(OUT, name))

    # Video: the Short (the hero) and the post being built layer by layer.
    os.makedirs(MEDIA, exist_ok=True)
    for n in ["short.mp4", "short-poster.webp", "anatomy.mp4", "anatomy-poster.webp"]:
        shutil.copy(os.path.join(v3, "media", n), os.path.join(MEDIA, n))

    # Home card (640x600 and 320x300) and the link-preview card (1200x630), from the clear YouTube cover.
    src = Image.open(os.path.join(fig, "YouTube · clear.png")).convert("RGB")
    W, H = src.size
    card = src.crop((W - round(H * 640 / 600), 0, W, H)).resize((640, 600), Image.LANCZOS)
    os.makedirs(os.path.join(ROOT, "images", "card"), exist_ok=True)
    card.save(os.path.join(ROOT, "images/card/tradersmood-640.webp"), "WEBP", quality=82, method=6)
    card.resize((320, 300), Image.LANCZOS).save(os.path.join(ROOT, "images/card/tradersmood-320.webp"), "WEBP", quality=82, method=6)
    for w in (800, 1600):  # the wide card on desktop, 16:9
        src.resize((w, round(H * w / W)), Image.LANCZOS).save(os.path.join(ROOT, f"images/card/tradersmood-wide-{w}.webp"), "WEBP", quality=82, method=6)
    og = src.resize((1200, round(H * 1200 / W)), Image.LANCZOS)
    og = og.crop((0, (og.height - 630) // 2, 1200, (og.height - 630) // 2 + 630))
    os.makedirs(os.path.join(ROOT, "images", "og"), exist_ok=True)
    og.save(os.path.join(ROOT, "images/og/tradersmood.jpg"), "JPEG", quality=86)
    guests(a.src)
    guest_videos(a.src)
    print("tradersmood assets written to", os.path.relpath(OUT, ROOT), "and", os.path.relpath(MEDIA, ROOT))


if __name__ == "__main__":
    main()
