#!/usr/bin/env python3
"""The home card for the AI image studio (Crafel Tools): one real before and
after pair the tool made, in a light card, 16:9.

    python3 tools/crafel-card.py

Sources live outside the repo, so they are never published (the same way
the TradersMood tools read ~/Claude/The5ers): ~/Claude/ran-portfolio-sources/crafel/
  host-before.jpeg           the TradersMood show host, an AI image from that project
  host-after-bria-nobg.png   the tool's own cut-out of it (its -bria-nobg export)
Pass another folder with --src.

Nothing is generated: both files take the same crop and are placed. The
checker behind the cut-out is the tool's own transparency pattern
(#ffffff / #ececec). Writes images/card/crafel-tools-1280.webp and -640.webp
(WEBP q84).
"""
import argparse, os, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.expanduser("~/Claude/ran-portfolio-sources/crafel")
FILES = ("host-before.jpeg", "host-after-bria-nobg.png")
W, H = 1280, 720
GROUND = (237, 240, 245)          # #EDF0F5, the G2 frame family
CARD = (150, 70, 1130, 650)       # the white card
PANEL_W, PANEL_H = 450, 540       # each panel, at x 180 and 650, y 90
CROP = (0, 330, 1536, 2173)       # the same crop of both files, 1536x1843


def checker(size, cell):
    im = Image.new("RGB", size, "#ffffff")
    d = ImageDraw.Draw(im)
    for y in range(0, size[1], cell):
        for x in range(0, size[0], cell):
            if (x // cell + y // cell) % 2:
                d.rectangle([x, y, x + cell - 1, y + cell - 1], fill="#ececec")
    return im


def rmask(size, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], r, fill=255)
    return m


def card(canvas, box, r=22):
    """White card: a soft shadow (#0C1330, blur 26, y +18) and a 2px hairline."""
    x0, y0, x1, y1 = box
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 18, x1, y1 + 18], r, fill=60)
    sh = sh.filter(ImageFilter.GaussianBlur(26))
    canvas.paste(Image.new("RGB", (W, H), (12, 19, 48)), (0, 0), sh)
    ImageDraw.Draw(canvas).rounded_rectangle(box, r, fill="#ffffff", outline=(227, 231, 238), width=2)


def place(canvas, img, box, r=14):
    w, h = box[2] - box[0], box[3] - box[1]
    canvas.paste(img.resize((w, h), Image.LANCZOS), box[:2], rmask((w, h), r))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=SRC, help="folder holding the before and after files")
    src = os.path.expanduser(ap.parse_args().src)
    missing = [f for f in FILES if not os.path.isfile(os.path.join(src, f))]
    if missing:
        sys.exit(f"crafel-card: missing source files in {src}: {', '.join(missing)}\n"
                 f"They are kept outside the repo. Put them there or pass --src.")
    before = Image.open(os.path.join(src, FILES[0])).convert("RGB").crop(CROP)
    after = Image.open(os.path.join(src, FILES[1])).convert("RGBA").crop(CROP)
    cut = checker(after.size, max(16, after.size[0] // 28))
    cut.paste(after, (0, 0), after)

    cv = Image.new("RGB", (W, H), GROUND)
    card(cv, CARD)
    place(cv, before, (180, 90, 180 + PANEL_W, 90 + PANEL_H))
    place(cv, cut, (650, 90, 650 + PANEL_W, 90 + PANEL_H))

    for ow, oh in [(1280, 720), (640, 360)]:
        path = os.path.join(ROOT, f"images/card/crafel-tools-{ow}.webp")
        (cv if ow == W else cv.resize((ow, oh), Image.LANCZOS)).save(path, "WEBP", quality=84, method=6)
        print(f"  images/card/crafel-tools-{ow}.webp  {os.path.getsize(path) // 1024} KB")


if __name__ == "__main__":
    main()
