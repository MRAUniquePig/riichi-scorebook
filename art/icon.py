"""画图标：灯下台布上的一张“中”。用法：python3 art/icon.py（贴图和 art/bake.py 同一套渲染）"""
import base64, json, os
import numpy as np
from PIL import Image, ImageFilter
import bake

W = 1024
HERE = os.path.dirname(os.path.abspath(__file__))
TILE = bake.body(720)
TILE.alpha_composite(bake.glyph(base64.b64decode(json.load(open(os.path.join(HERE, 'glyphs.json')))['C'].split(',')[1]), fat=bake.FAT['C']).resize((720, 965), Image.LANCZOS))


def cloth():
    """台布：灯光从左上照下来，四角自然暗下去"""
    y, x = np.mgrid[0:W, 0:W] / W
    d = np.clip(np.hypot((x - .40) * .95, y - .30) / .92, 0, 1)[..., None]
    a, b, c = np.array([60, 80, 118.]), np.array([38, 51, 77.]), np.array([18, 26, 41.])
    im = np.where(d < .45, a + (b - a) * (d / .45), b + (c - b) * ((d - .45) / .55))
    g = bake.norm(bake.G(np.random.default_rng(3).normal(size=(W, W)), 1.1))[..., None]
    return Image.fromarray(np.clip(im + g * 2.4, 0, 255).astype(np.uint8)).convert('RGBA')


def icon(k):
    """k：牌宽占图标的比例"""
    im = cloth()
    w = int(W * k)
    t = TILE.resize((w, round(w * TILE.height / TILE.width)), Image.LANCZOS)
    x, y = (W - w) // 2, (W - t.height) // 2 - int(w * .015)
    m = t.split()[3]
    for blur, dx, dy, al in ((.17, .05, .17, 150), (.03, .005, .035, 190)):       # 散开的一片，和贴着桌面的一道
        s = Image.new('RGBA', (W, W), (18, 24, 33, 0))
        s.paste((18, 24, 33, al), (x + int(w * dx), y + int(w * dy)), m)
        im = Image.alpha_composite(im, s.filter(ImageFilter.GaussianBlur(w * blur)))
    im.alpha_composite(t, (x, y))
    return im.convert('RGB')


if __name__ == '__main__':
    o = os.path.join(HERE, '..', 'web')
    big, mask = icon(.54), icon(.43)
    for n, im, s in (('icon-512.png', big, 512), ('icon-192.png', big, 192), ('apple-touch-icon.png', big, 180), ('icon-mask.png', mask, 512)):
        im.resize((s, s), Image.LANCZOS).quantize(220, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(o, n), optimize=True)
        print(n, os.path.getsize(os.path.join(o, n)) // 1024, 'KB')
