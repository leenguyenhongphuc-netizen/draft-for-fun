# Tách các mặt nằm trùng nhau ra 7 mm để hết nhấp nháy: mặt nhỏ (chi tiết dán ngoài) nằm trên mặt lớn. Chạy sau pack.py và giau.py, chạy lại nhiều lần cũng được: python3 tach.py <sân...>
import sys, gzip, json, struct, numpy as np, os
from shapely import STRtree, polygons, area, intersection
R = os.path.dirname(os.path.abspath(__file__)) + '/../../public/img/fps/'; GAP = .007
def lam(id):
    f = f"{R}level{'' if id == 'nga' else '_' + id}.bin.gz"; raw = bytearray(gzip.open(f).read()); n = struct.unpack('<I', raw[:4])[0]; H = json.loads(raw[4:4 + n]); o = 4 + n; M, T, V, C = [], [], [], []; base = 0
    for e, tile in [(e, 1) for e in H['tiles'].values()] + [(e, 0) for e in H['props'] if not e.get('far')]:
        P = np.frombuffer(raw, '<f4' if tile else '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3).astype('f8') * (1 if tile else e['s'] / 32767); I = np.frombuffer(raw, '<u2', e['t'], o + e['i']).reshape(-1, 3).astype('i8'); w = 4 if tile else 3; c = np.frombuffer(raw, 'u1', e['n'] * w, o + e['c']).reshape(-1, w)[:, :3]
        M.append((e, tile, base, len(P))); T.append(I + base); V.append(P); C.append(c); base += len(P)
    V = np.concatenate(V); T = np.concatenate(T); C = np.concatenate(C).astype('i8'); X = V[T]; N = np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]); A = np.linalg.norm(N, axis=1); ok = A > 2e-4; T, X, N, A = T[ok], X[ok], N[ok] / A[ok][:, None], A[ok] / 2
    vid = np.unique(np.round(V / .002).astype('i8'), axis=0, return_inverse=True)[1].ravel()
    key = np.round(N * 60).astype(int); _, g = np.unique(key, axis=0, return_inverse=True); g = g.ravel(); od = np.argsort(g, kind='stable'); cut = np.flatnonzero(np.diff(g[od])) + 1; mv = np.zeros_like(V); moved = 0
    for ix in np.split(od, cut):
        if len(ix) < 2: continue
        nn = N[ix].mean(0); nn /= np.linalg.norm(nn); ax = int(np.argmax(np.abs(nn))); uv = [i for i in range(3) if i != ax]; d = (X[ix] @ nn).mean(1); po = polygons(X[ix][:, :, uv]); a, b = STRtree(po).query(po, 'intersects'); m = (a < b) & (np.abs(d[a] - d[b]) < GAP * 1.6) & (np.einsum('ij,ij->i', N[ix[a]], N[ix[b]]) > .9998); a, b = a[m], b[m]
        if not len(a): continue
        s = area(intersection(po[a], po[b])); par = list(range(len(ix)))
        def find(x):
            while par[x] != x: par[x] = par[par[x]]; x = par[x]
            return x
        # cùng một mảng: cùng mặt phẳng, chung trọn một cạnh và nằm hai bên cạnh đó (hai mặt đè lên nhau thì cạnh cùng chiều); ưu tiên chung đỉnh gốc, rồi tới màu gần nhất
        ed = {}
        for i, t in enumerate(T[ix]):
            k = vid[t]
            for x, y in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(k[x], k[y]), max(k[x], k[y])), ([], []))[int(k[x] < k[y])].append((i, {t[x], t[y]}, C[t[x]]))
        for p, q in ed.values():
            q = list(q)
            for i, e1, c1 in p:
                w = sorted((len(e1 & e2) < 2, int(np.abs(c1 - c2).max()), j) for j, e2, c2 in q if abs(d[i] - d[j]) < .0015)
                if w and (not w[0][0] or len(p) == len(q) == 1 or w[0][1] < 3): par[find(i)] = find(w[0][2]); q = [z for z in q if z[0] != w[0][2]]
        hit = s > 2e-3; a, b = a[hit], b[hit]
        if not len(a): continue
        root = np.array([find(i) for i in range(len(ix))]); S = {}; D = {}
        for i in range(len(ix)): r = root[i]; S[r] = S.get(r, 0) + A[ix[i]]; D.setdefault(r, []).append(d[i])
        D = {r: float(np.median(q)) for r, q in D.items()}; E = {}
        for i, j in zip(root[a], root[b]):
            if i != j: E.setdefault(i, set()).add(j); E.setdefault(j, set()).add(i)
        new = {}
        for r in sorted(E, key=lambda r: (round(D[r] / .002), -S[r], r)): lo = [new[q] for q in E[r] if q in new]; k = max([D[r]] + [q + GAP for q in lo]); new[r] = k if k <= D[r] + 5 * GAP else max((D[r] + j * GAP for j in range(6)), key=lambda t: (min(.0062, min(abs(t - q) for q in lo)), -t))
        for i in range(len(ix)):
            k = new.get(root[i]); 
            if k is None or k - D[root[i]] < 1e-4: continue
            for v in T[ix[i]]:
                t = mv[v] @ nn
                if t < k - D[root[i]] - 1e-6: mv[v] += nn * (k - D[root[i]] - t)
            moved += 1
    V = V + mv
    for e, tile, b0, n0 in M: P = V[b0:b0 + n0]; d = (P.astype('<f4') if tile else np.clip(np.round(P / (e['s'] / 32767)), -32767, 32767).astype('<i2')).tobytes(); raw[o + e['p']:o + e['p'] + len(d)] = d
    open(f, 'wb').write(gzip.compress(bytes(raw), 9, mtime=0)); print(id, 'dời', moved, 'mặt', flush=True)
for id in sys.argv[1:]: lam(id)
