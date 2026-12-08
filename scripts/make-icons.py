"""Builds the app icons. Uses public/brand/mark.png if you add one, otherwise draws the default mark
(three slanted strokes, white on brand blue). Run: npm run icons"""
from PIL import Image, ImageDraw
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "public", "icons")
CUSTOM = os.path.join(ROOT, "public", "brand", "mark.png")
os.makedirs(OUT, exist_ok=True)
BLUE, WHITE, LIME = (61, 52, 245), (255, 255, 255), (185, 242, 58)

def drawn(size, pad, rounded):
    S = size * 4
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded: d.rounded_rectangle([0, 0, S, S], radius=int(S * 0.25), fill=BLUE)
    else: d.rectangle([0, 0, S, S], fill=BLUE)
    inner = S * (1 - 2 * pad); x0, y0 = S * pad, S * pad
    w, gap, slant = inner * 0.12, inner * 0.2, inner * 0.1
    for i, col in enumerate([WHITE, WHITE, LIME]):
        cx = x0 + inner * 0.25 + i * gap
        top, bot = (cx + slant, y0 + inner * 0.2), (cx - slant, y0 + inner * 0.8)
        d.line([top, bot], fill=col, width=int(w))
        for p in (top, bot): d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=col)
    return img.resize((size, size), Image.LANCZOS)

def custom(size, pad, rounded):
    src = Image.open(CUSTOM).convert("RGBA")
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = int(size * (1 - 2 * pad))
    src.thumbnail((inner, inner), Image.LANCZOS)
    base.paste(src, ((size - src.width) // 2, (size - src.height) // 2), src)
    return base

make = custom if os.path.exists(CUSTOM) else drawn
make(192, 0.1, True).save(f"{OUT}/icon-192.png")
make(512, 0.1, True).save(f"{OUT}/icon-512.png")
make(512, 0.24, False).save(f"{OUT}/maskable-512.png")
make(180, 0.1, False).save(f"{OUT}/apple-touch-icon.png")
make(64, 0.08, True).save(f"{OUT}/favicon-64.png")
print("icons written from", "public/brand/mark.png" if make is custom else "default mark")
