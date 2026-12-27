# Sân gau: nâng sáng phần trong nhà (dưới mái, ngoài hai sân vườn) để phòng không bị tối. Chạy TRƯỚC pack.py:
# python3 va_gau.py <level.bin> <lm.npy> <level ra> <lm ra>
import json, struct, sys, numpy as np
fb, fl, ob, ol = sys.argv[1:5]; d = bytearray(open(fb, 'rb').read()); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o = 4 + n; a = np.load(fl).astype('f4').copy(); S = a.shape[0]
def inside(x, y, z): return ((np.abs(x) < 32.02) & (np.abs(z) < 22.02) & (y < 3.22) & ~((np.abs(z) < 9.28) & (((x > -17.98) & (x < -2.32)) | ((x > 6.32) & (x < 21.98))))) | ((x > 22.45) & (x < 31.55) & (z > -21.55) & (z < -14.65) & (y > 3.4) & (y < 6.22)) | ((x > 20.0) & (x < 30.05) & (z > 17.35) & (z < 20.85) & (y > 3.4) & (y < 6.05))  # trong nhà, phòng máy và thùng hàng trên mái
done = np.zeros((S, S), bool); used = a.max(2) > 1e-4; hit = tot = 0
for k, e in h['tiles'].items():
    if k.startswith('signs'): continue
    P = np.frombuffer(d, '<f4', e['n'] * 3, o + e['p']).reshape(-1, 4, 3); L = np.frombuffer(d, '<u2', e['n'] * 2, o + e['l']).reshape(-1, 4, 2) / 65535
    for p, l in zip(P, L):
        nr = np.cross(p[1] - p[0], p[3] - p[0]); nr = nr / (np.linalg.norm(nr) or 1); M = np.linalg.lstsq(np.c_[l, np.ones(4)], p, rcond=None)[0]
        u0, v0 = l.min(0) * S; u1, v1 = l.max(0) * S; X = np.arange(max(0, int(u0) - 2), min(S, int(u1) + 3)); Y = np.arange(max(0, int(v0) - 2), min(S, int(v1) + 3)); gx, gy = np.meshgrid((X + .5) / S, (Y + .5) / S)
        q = gx[..., None] * M[0] + gy[..., None] * M[1] + M[2]; q = np.clip(q, p.min(0), p.max(0)) + nr * .08; m = inside(q[..., 0], q[..., 1], q[..., 2]); r = S - 1 - Y; ix = np.ix_(r, X); tot += m.size; hit += used[ix].sum(); done[ix] |= m
print('ô ảnh trùng', round(hit / tot, 3), 'trong nhà', round(done.mean(), 3)); w = a[done]; m = np.maximum(w.max(1), 1e-5); t = np.maximum(m, .92 * m ** .5); w = w * (t / m)[:, None]; g = w.mean(1, keepdims=True); a[done] = w * .72 + g * .28 * np.array([1.03, 1, .97]); np.save(ol, a)
for e in h['props']:
    p = np.frombuffer(d, '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3) / 32767 * e['s']; c = np.frombuffer(d, 'u1', e['n'] * 3, o + e['c']).reshape(-1, 3).copy(); q = inside(p[:, 0], p[:, 1], p[:, 2]); v = c[q] / 255.; l = v.max(1, keepdims=True); c[q] = np.clip(v * (1 + .55 * (1 - l)) * 255, 0, 255); d[o + e['c']:o + e['c'] + e['n'] * 3] = c.tobytes()
# kính và chăn phơi: đỉnh nằm khuất trong khung nên nướng ra tối, tô lại cho sáng
SHEET = [[-14, -16.4, -10, -16.25], [-12, -13.4, -8, -13.25], [12, 15.4, 16, 15.55], [-18.4, -16.2, -16.6, -15.6], [18.6, 15.6, 20.4, 16.2]]
KINH = [(-31.7, -21.7, -22.3, -21.5), (-31.7, -14.7, -22.3, -14.5), (-31.7, -21.5, -31.5, -14.7), (-22.5, -21.5, -22.3, -19), (-22.5, -17.2, -22.3, -14.7)]
nk = ns = 0
for e in h['props']:
    p = np.frombuffer(d, '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3) / 32767 * e['s']; c = np.frombuffer(d, 'u1', e['n'] * 3, o + e['c']).reshape(-1, 3).copy(); x, y, z = p.T
    for x0, z0, x1, z1 in KINH:
        q = (y > 4.15) & (y < 6.05) & (((np.abs(z - z0 - .05) < .012) | (np.abs(z - z1 + .05) < .012)) & (x > x0 - .02) & (x < x1 + .02) if x1 - x0 > z1 - z0 else ((np.abs(x - x0 - .05) < .012) | (np.abs(x - x1 + .05) < .012)) & (z > z0 - .02) & (z < z1 + .02))
        t = np.clip((y[q] - 4.2) / 1.8, 0, 1)[:, None]; c[q] = np.array([150, 214, 204]) * (1 - t) + np.array([205, 240, 238]) * t; nk += q.sum()
    for x0, z0, x1, z1 in SHEET:
        q = (y > 3.8) & (y < 6) & (x > x0 - .1) & (x < x1 + .1) & (z > z0 - .1) & (z < z1 + .1); v = c[q].astype(float); m = np.maximum(v.max(1, keepdims=True), 1); c[q] = np.clip(v * np.maximum(1, 205 / m) ** .9, 0, 255); ns += q.sum()
    d[o + e['c']:o + e['c'] + e['n'] * 3] = c.tobytes()
print('đỉnh kính', nk, 'chăn', ns)
open(ob, 'wb').write(bytes(d))
