# Vẽ các ô gạch lặp lại được (512px) cho sân bắn súng: python3 tiles.py <thư mục ra>. Màu tường nhân thêm ở trong game nên gạch, vữa để màu sáng.
import sys, numpy as np
from PIL import Image
out = sys.argv[1]; N = 512; R = np.random.default_rng(5); Y, X = np.mgrid[0:N, 0:N].astype('f')
def noise(f, seed, oct=4):  # nhiễu mềm, nối mép liền
    r = np.random.default_rng(seed); s = np.zeros((N, N), 'f'); a = 1; t = 0
    for o in range(oct):
        n = f * 2 ** o; g = r.random((n, n)).astype('f'); x = X / N * n; y = Y / N * n; i = x.astype(int); j = y.astype(int); u = x - i; v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i %= n; j %= n; i1 = (i + 1) % n; j1 = (j + 1) % n
        s += a * ((g[j, i] * (1 - u) + g[j, i1] * u) * (1 - v) + (g[j1, i] * (1 - u) + g[j1, i1] * u) * v); t += a; a *= .5
    return s / t
def hexc(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], 'f') / 255
def save(k, a): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/t_{k}.webp', quality=82, method=6)
def cells(w, h, shift, gap, rnd, seed):  # viên gạch bo góc: trả về khoảng cách tới mép, số ngẫu nhiên từng viên, vị trí trong viên
    row = (Y // h).astype(int); x = (X + (row % 2) * shift) % N; col = (x // w).astype(int); lx = x % w; ly = Y % h; qx = np.abs(lx - w / 2) - (w / 2 - gap - rnd); qy = np.abs(ly - h / 2) - (h / 2 - gap - rnd)
    d = -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rnd); r = np.random.default_rng(seed).random((64, 64)).astype('f'); return d, r[row % 64, col % 64], lx / w, ly / h
def bevel(d, lx, ly, k=7): e = np.clip(d / k, 0, 1); return e, (1 - e) * np.where((ly < .5), .10, -.13) * (d > 0)
def lay(base, groove, d, soft=2.5): m = np.clip(d / soft + .2, 0, 1)[..., None]; return groove * (1 - m) + base * m
n1, n2 = noise(6, 1), noise(24, 2, 3)
# gạch xây
d, r, lx, ly = cells(128, 64, 64, 4, 9, 3); e, b = bevel(d, lx, ly); c = (.86 + .12 * r + b + (n2 - .5) * .07)[..., None] * np.array([1, 1, 1], 'f') * (1 + (r[..., None] - .5) * np.array([.05, -.06, -.04], 'f')); save('brick', lay(c, hexc('#d8cfd2') * .92, d))
# vữa quét: loang nhẹ, vệt chổi
s = noise(5, 9); st = np.sin(X / N * 2 * np.pi * 3 + n1 * 7) * .5; save('plaster', (.93 + (n1 - .5) * .09 + (n2 - .5) * .05 + st * .012)[..., None] * np.ones(3, 'f'))
# ván ốp ngang
h = 64; ly = Y % h; k = np.clip(ly / 7, 0, 1); c = .82 + .13 * (1 - ly / h) + (noise(4, 4) - .5) * .05; c = np.where(ly < 5, .60 + ly * .03, c); save('siding', (c + (np.sin(Y * .9 + n1 * 40) * .006))[..., None] * np.ones(3, 'f'))
# sàn gỗ
pw = 64; col = (X // pw).astype(int); off = np.random.default_rng(8).integers(0, N, 8)[col % 8]; yy = (Y + off) % N; seg = (yy // 256).astype(int); lx = X % pw; ly = yy % 256; d = np.minimum(np.minimum(lx, pw - lx), np.minimum(ly, 256 - ly)); r = np.random.default_rng(4).random((8, 2)).astype('f')[col % 8, seg]
g = np.sin((X * .22 + noise(3, 12, 2) * 26 + r * 40)) * .5 + .5; c = (hexc('#d79a5e')[None, None] * (.86 + .2 * r[..., None])) * (1 - .12 * g[..., None]) + (n2 - .5)[..., None] * .05; save('wood', lay(c, hexc('#8a5530'), d - 1.5, 3))
# mặt đường nhựa: xám tím ấm, hạt nhỏ
sp = R.random((N, N)).astype('f'); c = hexc('#8d889c')[None, None] * (.93 + (n1 - .5)[..., None] * .22 + (n2 - .5)[..., None] * .12); c += ((sp > .985) * .09 - (sp < .02) * .07)[..., None]; save('road', c)
# gạch vỉa hè vuông so le
d, r, lx, ly = cells(128, 128, 64, 3, 12, 6); e, b = bevel(d, lx, ly, 8); pal = np.stack([hexc(q) for q in ('#f1dcc6', '#ecd0bb', '#f6e6d4', '#e7c9b9')]); c = pal[(r * 3.99).astype(int)] * (.95 + b * .8 + (n2 - .5) * .1)[..., None]; save('pave', lay(c, hexc('#bfa393'), d))
# đá cuội hẻm sau (ô ngẫu nhiên nối mép)
P = []; g = 8; q = np.random.default_rng(21)
for j in range(g):
    for i in range(g): P.append(((i + .5 + (q.random() - .5) * .55 + (j % 2) * .5) * N / g % N, (j + .5 + (q.random() - .5) * .5) * N / g, q.random()))
D1 = np.full((N, N), 1e9, 'f'); D2 = D1.copy(); I = np.zeros((N, N), 'f')
for x, y, v in P:
    dx = np.abs(X - x); dx = np.minimum(dx, N - dx); dy = np.abs(Y - y); dy = np.minimum(dy, N - dy); t = np.hypot(dx, dy); m = t < D1; D2 = np.where(m, D1, np.minimum(D2, t)); I = np.where(m, v, I); D1 = np.where(m, t, D1)
d = (D2 - D1) / 2; pal = np.stack([hexc(z) for z in ('#cbb7c9', '#bda9c4', '#d9c6cc', '#b3a3c0')]); c = pal[(I * 3.99).astype(int)] * (.84 + .2 * np.clip(d / 16, 0, 1) + (n2 - .5) * .1)[..., None]; save('cobble', lay(c, hexc('#8b7a95'), d - 2, 4))
# cỏ: nét cọ ngắn nhiều sắc xanh
c = hexc('#86cf62')[None, None] * (.9 + (n1 - .5)[..., None] * .35) * np.ones((N, N, 3), 'f'); im = Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1')); from PIL import ImageDraw; dr = ImageDraw.Draw(im); q = np.random.default_rng(3)
for _ in range(5200):
    x, y = q.integers(0, N, 2); l = q.integers(7, 17); a = q.normal(0, .5); col = ['#9be070', '#75bf58', '#aee97f', '#67b04f', '#8ad665'][q.integers(0, 5)]
    for ox in (-N, 0, N):
        for oy in (-N, 0, N): dr.line((x + ox, y + oy, x + ox + np.sin(a) * l, y + oy - np.cos(a) * l), fill=col, width=2)
save('grass', np.asarray(im).astype('f') / 255)
# ngói vảy cá
h = 64; w = 64; c = np.zeros((N, N, 3), 'f'); dep = np.zeros((N, N), 'f')
for row in range(9, -2, -1):
    y0 = row * h; sh = (row % 2) * w / 2; lx = (X + sh) % w - w / 2; cy = y0 + h * .55; ins = (Y >= y0 - 2) & (((Y < cy) | (np.hypot(lx, (Y - cy) * .9) < w / 2 - 1.5)) & (Y < y0 + h * 1.35)) & (np.abs(lx) < w / 2 - 1.2); id_ = (((X + sh) // w).astype(int) % 8 + (row % 8) * 8); rr = np.random.default_rng(7).random(64).astype('f')[id_]; e = np.clip((w / 2 - np.hypot(lx, np.maximum(Y - cy, 0) * .9)) / 6, 0, 1); v = .74 + .16 * rr + .12 * np.clip((Y - y0) / h, 0, 1) - .1 * (1 - e); c = np.where(ins[..., None], v[..., None] * np.ones(3, 'f'), c)
c = np.where(c == 0, .42, c); save('tile', c)
# đá trắng (bậc thang, bệ)
save('stone', (hexc('#f0e6e4')[None, None] * (.93 + (n1 - .5)[..., None] * .16 + (n2 - .5)[..., None] * .12)))
