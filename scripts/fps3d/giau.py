# Bỏ các mặt bị khối khác che kín, và cắt bớt phần bị che của các mặt còn lại, để chỗ giáp nhau không lòi ra vệt tối (chạy một lần sau pack.py). python3 giau.py <level_x.bin.gz> <x.json>
import sys, gzip, json, struct, numpy as np
f, js = sys.argv[1:3]; raw = bytearray(gzip.open(f).read()); n = struct.unpack('<I', raw[:4])[0]; H = json.loads(raw[4:4 + n]); o = 4 + n
J = json.load(open(js)); B = J['b']; B = [b for b in B if b['k'].startswith('T ')]; A = np.array([b['a'] for b in B]) - .002; Z = np.array([b['b'] for b in B]) + .002
W = np.array([[1/3, 1/3, 1/3], [.96, .02, .02], [.02, .96, .02], [.02, .02, .96], [.49, .49, .02], [.49, .02, .49], [.02, .49, .49]])
al = bo = 0
for k, e in H['tiles'].items():
    P = np.frombuffer(raw, '<f4', e['n'] * 3, o + e['p']).reshape(-1, 3); I = np.frombuffer(raw, '<u2', e['t'], o + e['i']).reshape(-1, 3); T = P[I].astype('f8'); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    Q = np.einsum('wj,tjc->twc', W, T) + N[:, None] * .012; hid = np.ones(len(I), bool)
    for w in range(len(W)): q = Q[:, w, None]; hid &= ((q > A) & (q < Z)).all(2).any(1)
    K = I[~hid].astype('<u2').tobytes(); raw[o + e['i']:o + e['i'] + len(K)] = K; al += len(I); bo += int(hid.sum()); e['t'] = len(K) // 2
cat = 0
for e in H['tiles'].values():
    get = lambda k, t, m: np.frombuffer(raw, t, e['n'] * m, o + e[k]).reshape(-1, 4, m).astype('f8'); P, V, L = get('p', '<f4', 3), get('uv', '<f4', 2), get('l', '<u2', 2)
    for q in range(len(P)):
        for _ in range(8):  # cắt dần tới khi không còn phần nào bị khối khác che suốt chiều ngang
            a, u, v = P[q, 0], P[q, 1] - P[q, 0], P[q, 3] - P[q, 0]; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
            if lu < .01 or lv < .01: break
            n_ = np.cross(u, v) / lu / lv; c = a + (u + v) / 2 + n_ * .012; ax = int(np.argmax(np.abs(n_)))
            if abs(n_[ax]) < .999: break
            hit = None
            for b0, b1 in zip(A, Z):
                if not b0[ax] < c[ax] < b1[ax]: continue
                r = []
                for w, l in ((u, lu), (v, lv)): i = int(np.argmax(np.abs(w))); t = sorted(((b0[i] - a[i]) / w[i], (b1[i] - a[i]) / w[i])); r.append(t)
                for m in (0, 1):  # m: chiều bị cắt; chiều kia phải bị che trọn
                    (f0, f1), (g0, g1) = r[1 - m], r[m]
                    if f0 <= 0 and f1 >= 1:
                        if g0 <= 0 and .01 < g1 < .995: hit = (m, g1, 1)
                        elif g1 >= 1 and .005 < g0 < .99: hit = (m, 0, g0)
                if hit: break
            if not hit: break
            m, t0, t1 = hit; cat += 1
            for X in (P, V, L): x = X[q].copy(); E = ((0, 1), (3, 2)) if m == 0 else ((0, 3), (1, 2)); [X[q].__setitem__(i, x[i] + (x[k] - x[i]) * t) for i0, i1 in E for i, k, t in ((i0, i1, t0),)]; [X[q].__setitem__(i1, x[i0] + (x[i1] - x[i0]) * t1) for i0, i1 in E]
    for k, X, t in (('p', P, '<f4'), ('uv', V, '<f4'), ('l', np.round(L), '<u2')): d = X.astype(t).tobytes(); raw[o + e[k]:o + e[k] + len(d)] = d
print('cắt', cat)
h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4)
open(f, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + bytes(raw[o:]), 9, mtime=0)); print(f, 'bỏ', bo, '/', al)
