"""一个很小的渲染器：把牌、按键、桌框、机芯和点棒按同一盏灯渲染成贴图。

灯是牌桌上方偏左上的一块方形柔光灯，其余来自房间的弱光和台布反上来的蓝光。
solid() 用距离场走光线，画有厚度的东西（牌、按键）；relief() 用高度图算法线，画浮雕一样的东西（刻字、桌框、机芯、点棒）。
坐标：x 向右，y 向上，z 朝向看的人。颜色在线性空间里算，最后转回 sRGB。"""
import numpy as np
from scipy.ndimage import gaussian_filter as G

KEY = np.array([-.46, .74, 1.12]); KEY = KEY / np.linalg.norm(KEY)
U = np.cross([0, 1, 0], KEY); U = U / np.linalg.norm(U)         # 灯面的横竖两个方向
V_ = np.cross(KEY, U)
FILL = np.array([.10, -.97, .20]); FILL = FILL / np.linalg.norm(FILL)   # 看牌的人这一侧的补光
BOUNCE = np.array([.17, .185, .215])                              # 台布反光
rng = np.random.default_rng(13)


def lin(c):
    c = np.asarray(c, np.float32) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255


def hexc(h):
    return lin([int(h[i:i + 2], 16) for i in (1, 3, 5)])


def norm(a):
    a = a - a.mean()
    return a / a.std()


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def env(R, rough):
    """反射方向看到的亮度：一块方灯，边缘按粗糙度虚化，再加一点天花板"""
    k = R @ KEY
    a, b = R @ U, R @ V_
    f = np.maximum(k, 1e-3)
    a, b = np.abs(a / f), np.abs(b / f)
    s = .05 + rough
    box = (1 - step(.42 - s, .42 + s, a)) * (1 - step(.30 - s, .30 + s, b)) * (k > 0)
    q = np.clip(R @ FILL, 0, 1)
    return box + .10 * np.clip(R[..., 2] * .5 + .5, 0, 1) ** 2 + .22 * step(.72, .98, q)


def light(N, albedo, view, gloss, rough, ao=1., shadow=1., wrap=.28, spec=1.):
    """一个点的颜色。gloss 是正对时的反射率，wrap 让象牙那样的材料明暗过渡更软"""
    ao = np.asarray(ao)[..., None] if np.ndim(ao) else ao
    sh = np.asarray(shadow)[..., None] if np.ndim(shadow) else shadow
    nl = np.clip((N @ KEY + wrap) / (1 + wrap), 0, 1)[..., None]
    up = (N[..., 2:3] * .5 + .5)
    amb = up * np.array([.37, .37, .372]) + (1 - up) * BOUNCE * .8
    fl = np.clip(N @ FILL, 0, 1)[..., None] * np.array([.47, .455, .43])
    nv = np.clip(np.sum(N * view, -1), 0, 1)
    R = 2 * nv[..., None] * N - view
    F = gloss + (1 - gloss) * (1 - nv) ** 5
    s = (env(R, rough) * F * spec)[..., None]
    return albedo * ((amb + fl) * ao + nl * .56 * sh) + s * sh * np.minimum(ao * 1.2, 1)


def solid(pw, ph, hx, hy, depth, r, e, layers, tilt, S=2, table=True, gloss=.05, rough=.16, tex=None, dome=.16):
    """斜着看一块圆角厚板。pw×ph 是输出像素，宽度正好是 2*hx。
    hx, hy 半宽半高（正面看到的，已含倾斜），depth 厚，r 平面圆角，e 棱上的倒圆，layers 是 [(到多深, 颜色)]。返回 RGBA。"""
    w, h = pw * S, ph * S
    c, s = np.cos(tilt), np.sin(tilt)
    hy = hy / c
    px = 2 * hx / w
    x = (np.arange(w, dtype=np.float32) + .5) * px - hx
    y = hy * c + e * 0 - (np.arange(h, dtype=np.float32) + .5) * px
    X, Y = np.meshgrid(x, y)
    view = np.array([0, -s, c], np.float32)
    up = np.array([0, c, s], np.float32)
    P = np.stack([X, Y * up[1], Y * up[2]], -1).astype(np.float32) + view * (hy + depth)

    def sdf(p):
        qx, qy = np.abs(p[..., 0]) - hx + r, np.abs(p[..., 1]) - hy + r
        d2 = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r + e
        dz = np.abs(p[..., 2] + depth / 2) - depth / 2 + e
        return np.minimum(np.maximum(d2, dz), 0) + np.hypot(np.maximum(d2, 0), np.maximum(dz, 0)) - e

    t = np.zeros((h, w), np.float32)
    for _ in range(56):
        t += np.maximum(sdf(P - view * t[..., None]), 0) * .96
    p = P - view * t[..., None]
    hit = sdf(p) < px * 1.2
    k = px * .5
    N = np.stack([sdf(p + d) - sdf(p - d) for d in np.eye(3, dtype=np.float32) * k], -1)
    N = N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
    N[~hit] = [0, 0, 1]
    z = -p[..., 2]
    if dome:                                                   # 牌面有极轻微的鼓，柔光才会在上面过渡
        m = step(.9, 1, N[..., 2])[..., None]
        N = N + m * dome * np.stack([X / hx, Y / (hy * c), np.zeros_like(X)], -1)
        N = N / np.linalg.norm(N, axis=-1, keepdims=True)
    alb = np.zeros((h, w, 3), np.float32)
    top = -1.
    ao = np.ones((h, w), np.float32)
    for to, col, *seam in layers:
        m = (z >= top) & (z < to)
        alb[m] = hexc(col)
        if to < depth and not seam:                                         # 两层之间一条很细的接缝
            ao = ao * (1 - .42 * np.exp(-((z - to) / (depth * .012)) ** 2) * (N[..., 2] < .5))
        top = to
    if tex is not None:
        alb = alb * tex(X / hx, Y / (hy * c), h, w)[..., None]
    if table:                                                  # 越靠近台布越暗
        q = np.clip(1 - z / depth, 0, 1)
        ao = ao * np.where(N[..., 2] < .7, .52 + .48 * q ** .6, 1)
    # 灯近，左上角比右下角亮一点
    fall = 1 + .035 * (-X / hx + Y / (hy * c))
    col = light(N, alb, view, gloss, rough, ao) * fall[..., None]
    a = hit.astype(np.float32)
    col = col * a[..., None]
    col, a = (v.reshape(ph, S, pw, S, -1).mean((1, 3)) for v in (col, a[..., None]))
    return np.concatenate([srgb(col / np.maximum(a, 1e-4)), a * 255], -1)


def relief(H, albedo, gloss=.05, rough=.16, scale=1., ao_r=8, ao_k=1., shadow=0, spec=1., wrap=.28):
    """高度图打光。H 以像素为单位，向上为正；shadow 是投影最远找多少像素"""
    gy, gx = np.gradient(H.astype(np.float32) * scale)
    N = np.stack([-gx, gy, np.ones_like(gx)], -1)
    N = N / np.linalg.norm(N, axis=-1, keepdims=True)
    ao = np.clip(1 - np.maximum(G(H, ao_r) - H, 0) * scale * ao_k / ao_r, .18, 1)
    sh = np.ones_like(ao)
    if shadow:
        dx, dy = KEY[0] / KEY[2], -KEY[1] / KEY[2]             # 朝灯走一像素高度，平面上走多少
        n = 26
        for i in range(1, n + 1):
            u = shadow * i / n
            l = np.hypot(dx, dy)
            sy, sx = int(round(u * dy / l)), int(round(u * dx / l))
            o = np.roll(np.roll(H, -sy, 0), -sx, 1)
            over = (o - H) * scale - u / l
            sh = np.minimum(sh, 1 - np.clip(over / (1 + u * .18), 0, 1))
        sh = .30 + .70 * G(sh, 1.2)
    view = np.array([0, 0, 1], np.float32)
    return light(N, albedo, view, gloss, rough, ao, sh, wrap, spec)


def rbox(w, h, r, x0=0., y0=0., x1=None, y1=None):
    """到圆角矩形边缘的距离，里面为正"""
    x1, y1 = w if x1 is None else x1, h if y1 is None else y1
    y, x = np.mgrid[0:h, 0:w].astype(np.float32) + .5
    qx, qy = np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)
