"""画图标：台布上一张立体的“中”。用法：python3 art/icon.py art/glyphs.json"""
import base64, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import bake

W = 1024
HERE = os.path.dirname(os.path.abspath(__file__))


def base():
    y, x = np.mgrid[0:W, 0:W] / W
    d = np.clip(np.hypot(x - .5, y - .36) / .85, 0, 1)[..., None]
    c = np.array([31, 150, 141.]) * (1 - d) + np.array([7, 74, 76.]) * d
    c += np.random.default_rng(3).normal(size=(W, W, 1)) * 2.2
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).convert('RGBA')


def rr(size, r, fill):
    s = Image.new('RGBA', (size[0] * 2, size[1] * 2))
    ImageDraw.Draw(s).rounded_rectangle((0, 0, size[0] * 2 - 1, size[1] * 2 - 1), r * 2, fill=fill)
    return s.resize(size, Image.LANCZOS)


def icon(k, face):
    """k：牌宽占图标的比例"""
    im = base()
    w = int(W * k)
    h = int(w * 1.34)
    r = int(w * .13)
    x, y = (W - w) // 2, int((W - h) / 2 - w * .07)
    sh = Image.new('RGBA', (W, W))
    sh.paste((0, 26, 30, 190), (x + 8, y + int(w * .17)), rr((w - 16, h), r, (0, 0, 0, 255)).split()[3])
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(w * .06)))
    for dy, col in ((.135, (165, 52, 26, 255)), (.115, (221, 76, 44, 255)), (.05, (196, 184, 152, 255)), (.035, (233, 225, 203, 255))):
        t = rr((w, h), r, col)
        im.alpha_composite(t, (x, y + int(w * dy)))
    f = face.resize((w, h), Image.LANCZOS).convert('RGBA')
    f.putalpha(rr((w, h), r, (0, 0, 0, 255)).split()[3])
    im.alpha_composite(f, (x, y))
    return im.convert('RGB')


gl = json.load(open(sys.argv[1]))
png = base64.b64decode(gl['C'].split(',')[1])
face = bake.face(png)
face = face if isinstance(face, Image.Image) else Image.fromarray(np.clip(face, 0, 255).astype(np.uint8))
o = os.path.join(HERE, '..', 'web')
big, mask = icon(.52, face), icon(.42, face)
for n, im, s in (('icon-512.png', big, 512), ('icon-192.png', big, 192), ('apple-touch-icon.png', big, 180), ('icon-mask.png', mask, 512)):
    im.resize((s, s), Image.LANCZOS).quantize(200, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(o, n), optimize=True)
    print(n, os.path.getsize(os.path.join(o, n)) // 1024, 'KB')
