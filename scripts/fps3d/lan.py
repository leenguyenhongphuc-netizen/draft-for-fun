# Cảnh ngoài rào (đá, cây) lấn vào trong sân: ép phần lấn về đúng mặt rào. python lan.py [--sua] <sân>=<XM>,<ZM> ...
import gzip, struct, json, sys, numpy as np
sua = '--sua' in sys.argv
for arg in [a for a in sys.argv[1:] if '=' in a]:
    id, q = arg.split('='); X, Z = map(float, q.split(',')); f = f'public/img/fps/level{"" if id == "nga" else "_" + id}.bin.gz'
    b = bytearray(gzip.open(f).read()); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); base = 4 + n; tong = 0
    for p in H['props']:
        N = p['n']; v = np.frombuffer(b, '<i2', N * 3, base + p['p']).reshape(-1, 3) / 32767 * p['s']; T = np.frombuffer(b, '<u2', p['t'], base + p['i']).reshape(-1, 3)
        _, g = np.unique(np.round(v, 3), axis=0, return_inverse=True); g = g.ravel(); lab = np.arange(g.max() + 1); E = g[T]
        while True:  # gom đỉnh thành từng món
            m = lab[E].min(1); o = lab.copy(); [np.minimum.at(lab, E[:, i], m) for i in range(3)]; lab = lab[lab]
            if (o == lab).all(): break
        c = lab[g]; w = v.copy(); doi = 0
        for k in np.unique(c):
            i = np.where(c == k)[0]; u = v[i]; m = (u.min(0) + u.max(0)) / 2
            pen = np.minimum(X - abs(u[:, 0]), Z - abs(u[:, 2])); a, L = (0, X) if abs(m[0]) - X > abs(m[2]) - Z else (2, Z)
            if abs(m[a]) < L + .05 or u[:, 1].min() > 1.7 or u[:, 1].max() < .5 or pen.max() < .3: continue
            doi += 1; print('  ', id, np.round(m, 1), 'lấn %.2f' % pen.max(), 'cao %.1f..%.1f' % (u[:, 1].min(), u[:, 1].max())); w[i, a] = np.where(pen > -.02, np.sign(m[a]) * (L + .02), w[i, a])
        if doi: tong += doi; b[base + p['p']:base + p['p'] + N * 6] = np.round(w / p['s'] * 32767).clip(-32767, 32767).astype('<i2').tobytes()
    print(id, 'món lấn vào sân:', tong)
    if sua and tong: open(f, 'wb').write(gzip.compress(bytes(b), 9, mtime=0))
