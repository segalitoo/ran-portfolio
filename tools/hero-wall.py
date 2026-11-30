#!/usr/bin/env python3
"""The hero wall's frames: two per home-page group, 400x300 WEBP (q78), cropped
to 4:3 from images the site already has.

    python3 tools/hero-wall.py

The card 640s are 640x600, so they take a centred 640x480 crop. The wide
sources take a centred 4:3 crop. Output goes to images/hero/<name>-400.webp.

g1 leads with the customer image library (the people shoot) instead of the
website screenshot: the wall's first frame in every view that opens on g1
(default, ops, design) has to be a colourful one, not a pale screenshot of
the cards just below it.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images", "hero")

# (output name, source) in the wall's markup order: column 1, then column 2.
FRAMES = [
    ("customer-image-library", "images/card/customer-image-library-640.webp"),  # g1, column 1
    ("brand-portal", "images/card/brand-portal-640.webp"),                      # g1, column 2
    ("mint", "images/card/mint-640.webp"),                                      # g2
    ("ai-workflow", "images/card/ai-workflow-640.webp"),                        # g2
    ("bingo-bay-keyart", "images/bingo-bay/keyart-1440.webp"),                  # g3
    ("tradersmood-guests", "images/card/tradersmood-guests-1600.webp"),         # g3
    ("zoom-for-kids", "images/card/zoom-for-kids-640.webp"),                    # g5
    ("naymo", "images/card/naymo-640.webp"),                                    # g5
]


def crop43(im):
    w, h = im.size
    if w / h > 4 / 3:
        cw, ch = round(h * 4 / 3), h
    else:
        cw, ch = w, round(w * 3 / 4)
    x, y = (w - cw) // 2, (h - ch) // 2
    return im.crop((x, y, x + cw, y + ch))


def main():
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for name, src in FRAMES:
        im = crop43(Image.open(os.path.join(ROOT, src)).convert("RGB")).resize((400, 300), Image.LANCZOS)
        path = os.path.join(OUT, f"{name}-400.webp")
        im.save(path, "WEBP", quality=78, method=6)
        total += os.path.getsize(path)
        print(f"  images/hero/{name}-400.webp  {os.path.getsize(path) // 1024} KB")
    print(f"  {len(FRAMES)} frames, {total // 1024} KB")


if __name__ == "__main__":
    main()
