#!/usr/bin/env python3
"""把标准牌面做成立体贴图，写出 tiles.css。用法：python3 art/bake.py art/glyphs.json
glyphs.json 是 {牌: PNG 的 data URI}，由浏览器把 art/tiles-src.css 里的矢量牌面画出来（504x672，透明底）。"""
import base64, io, json, sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 600, 804            # 两倍大小绘制，最后缩到一半
OW, OH = 300, 402
R = .13 * W                # 圆角，和 css 里 .tl 的一致
L = np.array([-.52, -.78]) # 光从左上来
rng = np.random.default_rng(13)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def norm(a):
    a = a - a.mean()
    return a / a.std()


def edge():
    """到圆角矩形边缘的距离，和指向外面的方向"""
    qx, qy = np.abs(xx - (W - 1) / 2) - (W / 2 - R), np.abs(yy - (H - 1) / 2) - (H / 2 - R)
    ox, oy = np.maximum(qx, 0), np.maximum(qy, 0)
    d = -(np.hypot(ox, oy) + np.minimum(np.maximum(qx, qy), 0) - R)
    gy, gx = np.gradient(G(d, 3))
    return d, -gx, -gy


D, NX, NY = edge()
BEV = np.clip(1 - D / (.052 * W), 0, 1) ** 2          # 倒角：越靠边越斜
SIDE = NX * L[0] + NY * L[1]                          # >0 朝光


def bevel(img, hi, lo):
    k = (BEV * SIDE)[..., None]
    return img + np.clip(k, 0, 1) * hi + np.clip(k, -1, 0) * lo


def ivory():
    t = ((xx / W) * .45 + (yy / H) * .55)[..., None]
    a, b = np.array([255, 253, 248.]), np.array([246, 240, 226.])
    img = a + (b - a) * t ** 1.25
    grain = norm(G(rng.normal(size=(H, W)), (16, .9)))         # 竖向细纹，像骨材
    mott = norm(G(rng.normal(size=(H, W)), 34))
    img = img + (grain * 1.05 + mott * .9)[..., None] * np.array([1, 1.02, 1.15])
    return bevel(img, np.array([10, 11, 14.]), np.array([34, 38, 50.]))


FACE = ivory()


def face(png=None, red=False):
    img = FACE.copy()
    if png is None:
        return img
    g = np.zeros((H, W, 4), np.float32)
    s = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'), np.float32)
    y0, x0 = (H - 672) // 2, (W - 504) // 2
    g[y0:y0 + 672, x0:x0 + 504] = s
    a, c = g[..., 3] / 255, g[..., :3]
    if red:  # 赤牌：整张换成朱红，保留明暗
        lum = c.mean(-1, keepdims=True) / 255
        c = np.array([200, 30, 28.]) * (.86 + .3 * lum) + 90 * np.clip(lum - .72, 0, 1)
    else:            # 颜料调正：红用朱红，绿用翠绿，蓝用藏蓝，黑留一点暖
        r, gg, b = c[..., 0], c[..., 1], c[..., 2]
        mx, mn = c.max(-1), c.min(-1)
        sat = np.clip((mx - mn) / 60, 0, 1)[..., None]
        k = np.where((r >= mx)[..., None], [193, 32, 34.], np.where((gg >= mx)[..., None], [8, 92, 50.], [20, 40, 138.]))
        light = np.clip((mn - 110) / 145, 0, 1)[..., None]
        k = k + (255 - k) * light
        c = c * (1 - sat * .8) + k * sat * .8
        dark = np.clip(1 - mx / 60, 0, 1)[..., None]
        c = c * (1 - dark) + np.array([26, 27, 30.]) * dark
    # 凹槽：边缘一圈是斜壁，靠光的一侧暗，背光的一侧亮
    hgt = -(G(a, 1.5) * .62 + G(a, 3.6) * .38)
    gy, gx = np.gradient(hgt)
    sh = -(gx * L[0] + gy * L[1])
    sh = np.clip(sh / .16, -1, 1)
    ao = np.clip(G(1 - a, 4.2) * a, 0, 1)            # 槽里靠边处更暗
    A = a[..., None]
    paint = c * (1 - .16 * ao[..., None])
    paint = paint + (norm(G(rng.normal(size=(H, W)), 1.1)) * 1.6)[..., None]
    img = img * (1 - A) + paint * A
    img = img + np.clip(-sh, 0, 1)[..., None] * (-58 * A - 20 * (1 - A)) + np.clip(sh, 0, 1)[..., None] * (58 * A + 26 * (1 - A))
    return img


def back():
    t = ((xx / W) * .4 + (yy / H) * .6)[..., None]
    a, b = np.array([229, 92, 56.]), np.array([190, 50, 24.])
    img = a + (b - a) * t
    img = img + (norm(G(rng.normal(size=(H, W)), 1.3)) * 1.1 + norm(G(rng.normal(size=(H, W)), 40)) * 2.2)[..., None]
    # 漆面上一道柔光
    q = (xx * .62 + yy) / H
    img = img + (np.exp(-((q - .34) / .13) ** 2) * 15)[..., None] * np.array([1, .95, .85])
    return bevel(img, np.array([46, 62, 58.]), np.array([70, 34, 22.]))


def uri(img, q):
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).resize((OW, OH), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())


def felt(n=256):
    """绒布：许多朝向不一的短纤维，四边能接上"""
    def per(s):
        return norm(G(rng.normal(size=(n, n)), s, mode='wrap'))
    f = per(.6) * .75 + per((.5, 1.7)) * .32 + per((1.7, .5)) * .32 + per(1.5) * .3
    f = norm(f)
    a = np.clip(np.abs(f) * 9, 0, 32).astype(np.uint8)
    o = np.zeros((n, n, 4), np.uint8)
    o[..., :3] = np.where(f[..., None] > 0, 255, 0)
    o[..., 3] = np.where(f > 0, a, (a * 1.25).astype(np.uint8))
    b = io.BytesIO()
    Image.fromarray(o).save(b, 'WEBP', quality=60, alpha_quality=55, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())


def bone(n=192):
    """大键上的象牙细纹，四边能接上"""
    f = norm(G(rng.normal(size=(n, n)), (11, .8), mode='wrap')) * .8 + norm(G(rng.normal(size=(n, n)), 16, mode='wrap')) * .6
    o = np.zeros((n, n, 4), np.uint8)
    o[..., :3] = [150, 128, 84]
    o[..., 3] = np.clip(f * 4.5 + 3, 0, 15).astype(np.uint8)
    b = io.BytesIO()
    Image.fromarray(o).save(b, 'WEBP', quality=50, alpha_quality=50, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())


def main():
    gl = {k: base64.b64decode(v.split(',')[1]) for k, v in json.load(open(sys.argv[1])).items()}
    out, tot = ['/* 牌面贴图：由 art/bake.py 生成，不要手改。牌面图案来自 FluffyStuff/riichi-mahjong-tiles（公有领域）。\n   1m–9m 萬子，1p–9p 筒子，1s–9s 索子，0m 0p 0s 赤五，E S W N 東南西北，P 白，F 發，C 中，B 牌背 */'], 0
    names = list(gl) + ['0m', '0p', '0s', 'P', 'B']
    for k in names:
        img = back() if k == 'B' else face() if k == 'P' else face(gl['5' + k[1]], True) if k[0] == '0' else face(gl[k])
        u, n = uri(img, 80)
        tot += n
        sel = '.tl.bk' if k == 'B' else '.t' + k
        out.append(f'{sel}{{background-image:url({u})}}')
    u, n = felt()
    tot += n
    v, n = bone()
    tot += n
    out.append(f':root{{--felt:url({u});--bone:url({v}) 0 0/96px}}')
    open(os.path.join(HERE, '..', 'tiles.css'), 'w').write('\n'.join(out) + '\n')
    print(len(names), '张，共', tot // 1024, 'KB，tiles.css', os.path.getsize(os.path.join(HERE, '..', 'tiles.css')) // 1024, 'KB')


if __name__ == '__main__':
    main()
