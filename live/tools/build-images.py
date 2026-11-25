"""Resize the real 5by5.live images into web sizes.

Usage: python -I build-images.py <folder with the originals downloaded from 5by5.live> <output img folder>

Originals (all from https://5by5.live/images/...):
  slider/IMG_3936.JPG, slider/IMG_3940.JPG, 2020/08/20/webcasting.png (3 MB on the live homepage),
  2019/06/25/applause-audience-band-196652.jpg, 2019/07/01/photo-1490971688337-f2c79913ea7d.jpg,
  2019/07/02/team.jpg, 2020/08/21/5by5_live_big5.png,
  5x5_visual_identity_simple_wordmark_white_outline.png, favicon.png,
  "5X5 Visual Identity with Clarifier Color GREEN.png"
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

src = Path(sys.argv[1])
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def trim_black(im, thresh=14):
    """The slider photos were padded with black bars; crop them off."""
    g = im.convert("L").point(lambda v: 255 if v > thresh else 0)
    box = g.getbbox()
    return im.crop(box) if box else im


def photo(name, slug, widths, trim=False, q=70):
    im = Image.open(src / name)
    im = ImageOps.exif_transpose(im).convert("RGB")
    if trim:
        im = trim_black(im)
    for w in widths:
        if w > im.width:
            continue
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS)
        r.save(out / f"{slug}-{w}.webp", "WEBP", quality=q, method=6)
        r.save(out / f"{slug}-{w}.avif", "AVIF", quality=q - 18)
    print(slug, im.size)


photo("IMG_3936.JPG", "foh-gala", [480, 800, 1200, 1600, 1920], trim=True)
photo("IMG_3940.JPG", "crew-laptops", [240, 480, 800, 1200, 1600], trim=True)
photo("webcasting.png", "webcast-camera", [240, 480, 800, 1200, 1600])
photo("applause-audience-band-196652.jpg", "concert-crowd", [240, 480, 800, 1200, 1600])
photo("photo-1490971688337-f2c79913ea7d.jpg", "camera-rig", [240, 480, 800, 1050])
photo("team.jpg", "team", [480, 800, 1024])

# Logos
wm = Image.open(src / "5x5_visual_identity_simple_wordmark_white_outline.png").convert("RGBA")
wm.save(out / "logo-wordmark-white.png", optimize=True)
wm.save(out / "logo-wordmark-white.webp", "WEBP", lossless=True)

big = Image.open(src / "5by5_live_big5.png").convert("RGBA")
r, g, b, a = big.split()
inv = Image.merge("RGB", (r, g, b)).point(lambda v: 255 - v)
white = Image.merge("RGBA", (*inv.split(), a))
white.save(out / "logo-5by5-live-white.png", optimize=True)
white.save(out / "logo-5by5-live-white.webp", "WEBP", lossless=True)
# Header/footer size (2x of the 98 x 50 display size)
small = white.resize((196, 100), Image.LANCZOS)
small.save(out / "logo-5by5-live-white-196.webp", "WEBP", lossless=True)
small.save(out / "logo-5by5-live-white-196.png", optimize=True)

green = Image.open(src / "5X5_Visual_Identity_with_Clarifier_Color_GREEN.png").convert("RGBA")
green.save(out / "logo-clarifier-green.webp", "WEBP", quality=90)
green.resize((200, 206), Image.LANCZOS).save(out / "logo-clarifier-green-200.webp", "WEBP", quality=90)

fav = Image.open(src / "favicon.png").convert("RGBA")
fav.resize((32, 32), Image.LANCZOS).save(out / "favicon-32.png", optimize=True)
canvas = Image.new("RGBA", (180, 180), (11, 11, 11, 255))
f = fav.resize((150, 150), Image.LANCZOS)
canvas.paste(f, (15, 15), f)
canvas.convert("RGB").save(out / "apple-touch-icon.png", optimize=True)
print("done")
