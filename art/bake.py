#!/usr/bin/env python3
"""渲染全部贴图，写出 tiles.css。用法：python3 art/bake.py（需要 numpy、scipy、Pillow）
glyphs.json 是 {牌: PNG 的 data URI}，由浏览器把 art/tiles-src.css 里的矢量牌面画出来（504x672，透明底）。
python3 art/bake.py 预览.png 只把贴图拼成一张图来看，不改 tiles.css。"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as EDT, gaussian_filter as G
from render import hexc, lin, norm, rbox, relief, rng, solid, srgb, step

HERE = os.path.dirname(os.path.abspath(__file__))
IVORY, SIDE, RED = '#fdfaf1', '#f8edd3', '#d8431f'      # 牌面、牌的侧面、牌背
TILT = np.radians(13.5)
DEEP = .74                                              # 牌的厚度，以牌宽为 1
LIP = DEEP * np.sin(TILT)                               # 看得见的侧面高度，约 .173


def img(a, size=None):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im.resize(size, Image.LANCZOS) if size else im


# ---------- 牌 ----------
def grain(X, Y, h, w):
    """骨材的竖向细纹，很淡"""
    s = w / 800
    return 1 + norm(G(rng.normal(size=(h, w)), (22 * s, 1.1 * s))) * .0045 + norm(G(rng.normal(size=(h, w)), 40 * s)) * .004


def body(w, wide=False, back=False):
    hx, hy = (.67, .5) if wide else (.5, .67)
    lay = [(.30, RED), (.8, SIDE)] if back else [(.05, IVORY, 0), (.44, SIDE), (.8, RED)]
    return img(solid(w, round(w * (hy + LIP / 2) / hx), hx, hy, DEEP, .13, .05, lay, TILT, tex=None if back else grain, gloss=.05 if back else .06, rough=.2 if back else .16))


W, H = 600, 804                                          # 刻字按两倍大小算


def kansai(im, fat, k, box=None):
    """关西书体字大笔粗：整个字放大 k 倍，笔画每边加粗 fat 像素，新长出来的边沿用旁边的颜色。
    box 是放大时以哪一块为准，万子整张一起放大，每张的“萬”才在同一个位置"""
    w, h = im.size
    b = box or im.getbbox()
    c = im.crop(b)
    s = min(k, (w - 2 * fat - 4) / c.width, (h - 2 * fat - 4) / c.height)
    c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    o = Image.new('RGBA', (w, h))
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2                 # 先按原来的中心放，再收回画面里
    o.paste(c, (round(min(max(cx - c.width / 2, fat + 2), w - fat - 2 - c.width)), round(min(max(cy - c.height / 2, fat + 2), h - fat - 2 - c.height))))
    a = np.asarray(o, np.float32)
    d, at = EDT(a[..., 3] < 128, return_indices=True)
    q = a[at[0], at[1]]
    q[..., 3] = np.maximum(a[..., 3], np.clip(fat - d + 1, 0, 1) * 255)
    return q


FAT = {**{f'{i}m': (3, 1.035, (24, 14, 480, 658)) for i in range(10)}, 'E': (5, 1.06), 'S': (5, 1.06), 'W': (5, 1.08), 'N': (6, 1.08), 'F': (3.5, 1.08), 'C': (6, 1.04)}


def glyph(png, red=False, fat=None):
    """刻进牌面再上色的图案，只留图案和刻痕，其余透明"""
    g = np.zeros((H, W, 4), np.float32)
    y0, x0 = (H - 672) // 2, (W - 504) // 2
    im = Image.open(io.BytesIO(png)).convert('RGBA')
    g[y0:y0 + 672, x0:x0 + 504] = kansai(im, *fat) if fat else np.asarray(im, np.float32)
    a, c = g[..., 3] / 255, g[..., :3]
    if red:                                              # 赤牌：整张换成朱红，保留明暗
        lum = c.mean(-1, keepdims=True) / 255
        c = np.array([205, 26, 26.]) * (.86 + .3 * lum) + 90 * np.clip(lum - .72, 0, 1)
    else:                                                # 颜料调正：朱红、翠绿、藏蓝，黑留一点暖
        r, gg = c[..., 0], c[..., 1]
        mx, mn = c.max(-1), c.min(-1)
        sat = np.clip((mx - mn) / 60, 0, 1)[..., None]
        k = np.where((r >= mx)[..., None], [204, 26, 30.], np.where((gg >= mx)[..., None], [4, 104, 56.], [22, 40, 150.]))
        k = k + (255 - k) * np.clip((mn - 110) / 145, 0, 1)[..., None]
        c = c * (1 - sat * .85) + k * sat * .85
        dark = np.clip(1 - mx / 60, 0, 1)[..., None]
        c = c * (1 - dark) + np.array([30, 29, 30.]) * dark
    A = a[..., None]
    iv = hexc(IVORY)
    hgt = -(G(a, 1.2) * .6 + G(a, 3.6) * .4) * 8.5     # 刻痕：斜壁加圆底
    lit = relief(hgt, iv * (1 - A) + lin(c) * A, gloss=.05, rough=.2, ao_r=8, ao_k=1.5, shadow=9, spec=1.6)
    flat = relief(np.zeros_like(hgt), np.broadcast_to(iv, c.shape), gloss=.045, rough=.2)
    C, B = srgb(lit), srgb(flat)
    al = np.maximum(a, np.clip(np.abs(C - B).max(-1) / 80 - .02, 0, 1))[..., None]
    F = (C - (1 - al) * B) / np.maximum(al, 1e-3)
    return img(np.concatenate([np.clip(F, 0, 255), al * 255], -1), (360, 482))


# ---------- 按键：九宫格，四角不变，中间拉伸 ----------
def slab(top, under, r=13, lip=8, share=.62, w=132, h=88, k=3, e=4.2):
    d = lip / np.sin(TILT)
    lay = [(d * .1, top, 0), (d * share, SIDE if top == IVORY else top, *(() if top == IVORY else (0,))), (d * 1.1, under)]
    return img(solid(w * k, (h + lip) * k, w / 2, h / 2, d, r, e, lay, TILT, dome=.12, gloss=.05, rough=.2))


# ---------- 桌框：黑漆圆棱 ----------
def rim(size=150, wd=11, r=38, k=3):
    n = size * k
    d = rbox(n, n, r * k)
    t = np.clip(d / (wd * k), 0, 1)
    prof = (1 - np.abs(2 * t - 1) ** 2.6) ** .5                     # 截面：饱满的圆棱
    lipd = np.exp(-((t - .90) / .035) ** 2) * .10                  # 里口一道细槽
    hgt = (prof - lipd) * wd * k * .46
    y, x = np.mgrid[0:n, 0:n] / n
    al = np.broadcast_to(hexc('#191e26'), (n, n, 3)) * 1.
    c = srgb(relief(hgt, al, gloss=.055, rough=.13, ao_r=5, spec=3.1, wrap=.1))
    a = np.clip(d + .5, 0, 1) * np.clip(wd * k - d + .5, 0, 1)
    return img(np.concatenate([c, a[..., None] * 255], -1))


# ---------- 机芯 ----------
Z = .162                                                 # 四边灯条的宽度占机芯的比例


def seg_dist(n, m):
    """底下那块梯形灯条：到边缘的距离，里面为正。m 是四周留的缝"""
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) + .5
    z = Z * n
    v = n - y
    return np.minimum.reduce([v - m * 1.15, z - v - m * .55, (x - v) / np.sqrt(2) - m * .62, (n - x - v) / np.sqrt(2) - m * .62])


def console(n=520):
    out = rbox(n, n, .148 * n)
    e = .030 * n
    t = np.clip(out / e, 0, 1)
    hgt = np.sqrt(1 - (1 - t) ** 2) * .030 * n                      # 外沿倒圆
    m = .026 * n
    sg = np.maximum.reduce([np.rot90(seg_dist(n, m), q) for q in range(4)])
    corner = rbox(n, n, .118 * n, m, m, n - m, n - m)
    sg = np.minimum(sg, corner)
    inn = rbox(n, n, .040 * n, Z * n, Z * n, n - Z * n, n - Z * n)
    hgt = hgt - step(-.004 * n, .010 * n, sg) * .012 * n - step(-.006 * n, .010 * n, inn) * .024 * n
    hgt = G(hgt, 1.2)
    y, x = np.mgrid[0:n, 0:n] / n
    al = np.zeros((n, n, 3)) + hexc('#20242c')
    al = al + (hexc('#1f293b') * (.55 + .45 * (1 - y))[..., None] - al) * step(0, .008 * n, sg)[..., None]
    al = al + (hexc('#11151c') - al) * step(0, .008 * n, inn)[..., None]
    c = relief(hgt, al, gloss=.05, rough=.12, ao_r=9, ao_k=1.1, shadow=20, spec=2.2 - 1.5 * step(0, .02 * n, inn)[..., None][..., 0], wrap=.1)
    # 屏幕玻璃上斜着的一片反光
    q = x * .55 + y
    gl = step(.0, .02, inn / n) * (step(.30, .34, q) * (1 - step(.62, .74, q)) * .005 + (1 - step(.2, .75, y)) * .003)
    c = c + gl[..., None] * np.array([.75, 1, 1])
    a = np.clip(out + .5, 0, 1)[..., None]
    return img(np.concatenate([srgb(c), a * 255], -1), (400, 400))


def lamp(n=520):
    """庄家那块亮着的灯条，画在最下面，其余方向由页面旋转"""
    m = .026 * n
    d = np.minimum(seg_dist(n, m), rbox(n, n, .118 * n, m, m, n - m, n - m))
    y, x = np.mgrid[0:n, 0:n] / n
    core = np.exp(-(((x - .5) / .30) ** 2 + ((y - 1 + Z * .45) / .085) ** 2))
    a = step(-.002 * n, .006 * n, d)
    c = hexc('#c93a17') + (hexc('#ff8f5c') - hexc('#c93a17')) * core[..., None]
    edge = np.clip(1 - d / (.016 * n), 0, 1) * a
    c = c * (1 - .38 * edge[..., None]) + (step(0, .01 * n, d) * (1 - step(.006 * n, .02 * n, n - n * y - m)))[..., None] * 0
    glow = np.exp(-np.maximum(-d, 0) / (.030 * n)) * (1 - a) * .55 * (rbox(n, n, .148 * n) > 0)
    al = a + glow
    col = (c * a[..., None] + hexc('#ff6a35') * glow[..., None]) / np.maximum(al, 1e-3)[..., None]
    im = img(np.concatenate([srgb(col), np.clip(al, 0, 1)[..., None] * 255], -1), (400, 400))
    return im.crop((0, 280, 400, 400))


# ---------- 点棒 ----------
def stick(kind, w=540, h=60, S=2):
    n, m = w * S, h * S
    d = rbox(n, m, m * .26)
    y, x = np.mgrid[0:m, 0:n].astype(np.float32) + .5
    t = np.abs(y / m * 2 - 1)
    hgt = np.sqrt(np.clip(1 - t ** 2.4, 0, 1)) * m * .40 * np.sqrt(1 - (1 - np.clip(d / (m * .16), 0, 1)) ** 2)
    al = np.zeros((m, n, 3)) + hexc('#fbf3df')
    al = al * (1 + norm(G(rng.normal(size=(m, n)), (1.2, 26)))[..., None] * .008)
    u, v = x - n / 2, y - m / 2
    dots = [(0, 0, m * .27, '#cf2418')] if kind == 1 else [((i - 1.5) * m * .40, s * m * .17, m * .095, '#212327') for i in range(4) for s in (-1, 1)]
    for cx, cy, r, c in dots:
        q = np.clip(r - np.hypot(u - cx, v - cy) + .5, 0, 1)
        hgt = hgt - G(q, 2.2) * m * .035
        al = al + (hexc(c) - al) * q[..., None]
    c = relief(hgt, al, gloss=.05, rough=.18, ao_r=6, spec=1.6)
    a = np.clip(d + .5, 0, 1)[..., None]
    return img(np.concatenate([srgb(c), a * 255], -1), (w, h))


# ---------- 平铺的底纹 ----------
def felt(n=288):
    """绒布：极短的纤维，几乎看不出，只让台面不发死。四边能接上"""
    p = lambda s: norm(G(rng.normal(size=(n, n)), s, mode='wrap'))
    f = norm(p(.55) * .5 + p((.6, 2.1)) * .5 + p((2.1, .6)) * .5 + p(1.2) * .25)
    a = np.clip(np.abs(f) * 4.4, 0, 15)
    o = np.zeros((n, n, 4))
    o[..., :3] = np.where(f[..., None] > 0, [240, 245, 255], [17, 22, 31])
    o[..., 3] = np.where(f > 0, a * .8, a * 1.5)
    return img(o)


def paper(n=320):
    """记分纸：横向的细纤维，比绒布更淡"""
    p = lambda s: norm(G(rng.normal(size=(n, n)), s, mode='wrap'))
    f = norm(p((.7, 5)) * .6 + p((5, .7)) * .35 + p(1.0) * .4 + p(14) * .5)
    o = np.zeros((n, n, 4))
    o[..., :3] = [82, 87, 96]
    o[..., 3] = np.clip(f * 1.7 + .9, 0, 6)
    return img(o)


def wind(png, k, n=84):
    """机芯四边的小字：和牌面同一个字，只要形状，颜色由页面上"""
    a = Image.fromarray(kansai(Image.open(io.BytesIO(png)).convert('RGBA'), *FAT[k])[..., 3].astype(np.uint8))
    c = a.crop(a.getbbox())
    s = n / max(c.size)
    c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    o = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    o.putalpha(Image.new('L', (n, n)))
    m = Image.new('L', (n, n))
    m.paste(c, ((n - c.width) // 2, (n - c.height) // 2))
    o.putalpha(m)
    return o


def uri(im, q=82, aq=90, clean=0):
    """转成 WebP。clean：比它还淡的像素直接清零，看不见却很占地方"""
    if clean:
        a = np.asarray(im).copy()
        a[a[..., 3] < clean] = 0
        im = Image.fromarray(a)
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, alpha_quality=aq, method=6)
    return 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')', len(b.getvalue())


def main():
    gl = {k: base64.b64decode(v.split(',')[1]) for k, v in json.load(open(os.path.join(HERE, 'glyphs.json'))).items()}
    glyphs = {k: glyph(gl['5' + k[1]] if k[0] == '0' else gl[k], k[0] == '0', FAT.get(k)) for k in [*gl, '0m', '0p', '0s'] if k not in 'PB'}
    parts = {'.tl,.bt,.hw': body(400), '.tl.bk': body(400, back=True), '.tl.sd': body(536, wide=True), '.face': console(), '.face .wd.e': lamp(), '.bn': stick(1), '.bn.hb': stick(0)}
    keys = {'.key::before,.mat .seat.on::before': slab(IVORY, RED), 'button.go::before,.fxr b::before': slab(RED, SIDE, lip=6, share=.6), '.mat .seat.lo::before': slab('#2b333f', '#141820', share=.7), '.mat::after': rim()}
    if len(sys.argv) > 1:
        o = Image.new('RGB', (1900, 1500), (16, 112, 106))
        x = y = 16
        for k, i in [*parts.items(), *keys.items(), *list(glyphs.items())[:9], *[(q, glyphs[q]) for q in ('1p', '7p', '1s', '8s', 'E', 'F', 'C', '0m', '0p', '0s')]]:
            i = i.convert('RGBA')
            if k in glyphs:
                b = parts['.tl,.bt,.hw'].copy()
                g = i.resize((400, 536), Image.LANCZOS)
                b.alpha_composite(g)
                i = b.resize((160, round(160 * b.height / b.width)), Image.LANCZOS)
            if x + i.width > 1880:
                x, y = 16, y + row
            row = i.height + 14 if x == 16 else max(row, i.height + 14)
            o.paste(i, (x, y), i)
            x += i.width + 14
        return o.save(sys.argv[1])
    out = ['/* 贴图：由 art/bake.py 生成，不要手改。牌面图案来自 FluffyStuff/riichi-mahjong-tiles（公有领域）。\n   1m–9m 萬子，1p–9p 筒子，1s–9s 索子，0m 0p 0s 赤五，E S W N 東南西北，P 白，F 發，C 中 */']
    tot = 0
    for l, prop, q in ((parts, 'background-image', (80, 80)), (keys, 'border-image-source', (84, 84)), ({'.t' + k: v for k, v in glyphs.items()}, 'background-image', (60, 20, 10)), ({'.w' + k: wind(gl[k], k) for k in 'ESWN'}, '-webkit-mask-image', (20, 60))):
        for k, i in l.items():
            u, n = uri(i, *q)
            tot += n
            out.append(f'{k}{{{prop}:{u}}}')
    fu, n1 = uri(felt(), 30, 10)
    pu, n2 = uri(paper(), 40, 40)
    tot += n1 + n2
    out.append(f':root{{--felt:{fu};--paper:{pu}}}')
    f = os.path.join(HERE, '..', 'tiles.css')
    open(f, 'w', encoding='utf8').write('\n'.join(out) + '\n')
    print(len(glyphs) + 2, '种牌，共', tot // 1024, 'KB，tiles.css', os.path.getsize(f) // 1024, 'KB', {k[:12]: n for k, n in (('felt', n1 // 1024), ('paper', n2 // 1024))})


if __name__ == '__main__':
    main()
