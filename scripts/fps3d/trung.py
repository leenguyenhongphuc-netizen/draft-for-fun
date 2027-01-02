# Dò các mặt nằm trùng nhau (cùng hướng, cách nhau dưới 5 mm): máy vẽ không biết mặt nào nằm trên nên nhấp nháy loang lổ. python3 trung.py <sân...>; cần numpy, shapely
import sys, gzip, json, struct, numpy as np, os
from shapely import STRtree, polygons, area, intersection
R = os.path.dirname(os.path.abspath(__file__)) + '/../../public/img/fps/'
def tris(id):
    raw = gzip.open(f"{R}level{'' if id == 'nga' else '_' + id}.bin.gz").read(); n = struct.unpack('<I', raw[:4])[0]; H = json.loads(raw[4:4 + n]); o = 4 + n; T, C, K = [], [], []
    for k, e in H['tiles'].items():
        P = np.frombuffer(raw, '<f4', e['n'] * 3, o + e['p']).reshape(-1, 3); I = np.frombuffer(raw, '<u2', e['t'], o + e['i']).reshape(-1, 3); c = np.frombuffer(raw, 'u1', e['n'] * 4, o + e['c']).reshape(-1, 4)[:, :3]; T.append(P[I]); C.append(c[I[:, 0]]); K += [k] * len(I)
    for j, e in enumerate(H['props']):
        if e.get('far'): continue
        P = np.frombuffer(raw, '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3) * (e['s'] / 32767); I = np.frombuffer(raw, '<u2', e['t'], o + e['i']).reshape(-1, 3); c = np.frombuffer(raw, 'u1', e['n'] * 3, o + e['c']).reshape(-1, 3); T.append(P[I]); C.append(c[I[:, 0]]); K += ['đồ'] * len(I)
    return np.concatenate(T).astype('f8'), np.concatenate(C).astype('f8'), np.array(K)
def do(id, eps=.005, amin=.004):
    T, C, K = tris(id); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); A = np.linalg.norm(N, axis=1); ok = A > 2e-4; T, C, K, N, A = T[ok], C[ok], K[ok], N[ok] / A[ok][:, None], A[ok]; out = []
    key = np.round(N * 60).astype(int); _, g = np.unique(key, axis=0, return_inverse=True); g = g.ravel(); od = np.argsort(g); cut = np.flatnonzero(np.diff(g[od])) + 1
    for ix in np.split(od, cut):
        if len(ix) < 2: continue
        n = N[ix].mean(0); n /= np.linalg.norm(n); ax = int(np.argmax(np.abs(n))); u, v = [i for i in range(3) if i != ax]; d = (T[ix] @ n).mean(1); po = polygons(T[ix][:, :, [u, v]]); tr = STRtree(po); a, b = tr.query(po, 'intersects'); m = (a < b) & (np.abs(d[a] - d[b]) < eps); a, b = a[m], b[m]
        if not len(a): continue
        I = intersection(po[a], po[b]); s = area(I) / abs(n[ax]); m = s > amin
        for i, j, w, q in zip(a[m], b[m], s[m], I[m]):
            if abs(N[ix[i]] @ N[ix[j]]) < .9998: continue
            c = q.centroid; p = [0, 0, 0]; p[u] = c.x; p[v] = c.y; p[ax] = (d[i] - n[u] * c.x - n[v] * c.y) / n[ax]; out.append((p, w, n, C[ix[i]], C[ix[j]], K[ix[i]], K[ix[j]], d[i] - d[j]))
    return out
if __name__ == '__main__':
    for id in sys.argv[1:]:
        L = do(id); G = {}
        for p, w, n, c1, c2, k1, k2, d in L:
            lech = float(np.abs(c1 - c2).max()); k = (round(p[0] / 1.5), round(p[1] / 2), round(p[2] / 1.5), ''.join('+-'[int(x < 0)] + 'xyz'[i] for i, x in enumerate(n) if abs(x) > .5), k1, k2); q = G.setdefault(k, [0, 0, p]); q[0] += w; q[1] = max(q[1], lech)
        S = sorted(G.items(), key=lambda q: -q[1][0] * (20 + q[1][1])); print(f'== {id}: {len(L)} cặp, tổng {sum(q[1][0] for q in S):.1f} m2')
        for k, (w, l, p) in S[:int(os.environ.get('N', 8))]: print(f'   {w:6.2f} m2  lệch màu {l:3.0f}  {k[4]} / {k[5]}  hướng {k[3]}  tại {p[0]:.1f},{p[1]:.1f},{p[2]:.1f}')
