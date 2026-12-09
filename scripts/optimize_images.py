"""Convert source screenshots into responsive, web-optimised WebP files.

Usage:  python3 scripts/optimize_images.py <source-dir>
Each entry in MAP becomes src/assets/images/work/<name>-{900,1600}.webp
(only real project screenshots belong here, never generated UI).
"""
import sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "src-images")
OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "images"
MAP = {
    "work/learning-pod": "pr-5-img.png",
    "work/chargemate": "chargemate-howtocharge.png",  # captured from the ChargeMate-Frontend source (/howtocharge)
    "work/jaadu": "pr-4-img.png",
    "work/one-o-eight": "pr-10-img.png",
    "work/whiskk-avenue": "pr-9-img.png",
    "work/resource-explorer": "pr-8-img.png",
    "work/little-paws": "Screenshot (1679).png",
    "work/serene-beauty": "pr-1-img.png",
}
WIDTHS = (900, 1600)
# trim black letterbox bands from the JAADU mockup
CROPS = {"work/jaadu": (0, 162, 1876, 1150)}


def export(img, dest, width, quality=78):
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = img.copy()
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dest, "WEBP", quality=quality, method=6)
    return im.size


for name, file in MAP.items():
    path = SRC / file
    if not path.exists():
        print("skip (missing)", path)
        continue
    img = Image.open(path).convert("RGB")
    if name in CROPS:
        img = img.crop(CROPS[name])
    for w in WIDTHS:
        size = export(img, OUT / f"{name}-{w}.webp", w)
        print(f"{name}-{w}.webp", size)

portrait = SRC / "myimg.jpg"
if portrait.exists():
    print("portrait", export(Image.open(portrait).convert("RGB"), OUT / "about/portrait-560.webp", 560, 80))
