# Sân gau: nâng sáng phần trong nhà (dưới mái, ngoài hai sân vườn) để phòng không bị tối. Chạy TRƯỚC pack.py:
# python3 va_gau.py <level.bin> <lm.npy> <level ra> <lm ra>
import json, struct, sys, numpy as np
fb, fl, ob, ol = sys.argv[1:5]; d = bytearray(open(fb, 'rb').read()); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o = 4 + n; a = np.load(fl).astype('f4').copy(); S = a.shape[0]
def inside(x, y, z): return (np.abs(x) < 32.02) & (np.abs(z) < 22.02) & (y < 3.22) & ~((np.abs(z) < 9.28) & (((x > -17.98) & (x < -2.32)) | ((x > 6.32) & (x < 21.98))))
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
open(ob, 'wb').write(bytes(d))
