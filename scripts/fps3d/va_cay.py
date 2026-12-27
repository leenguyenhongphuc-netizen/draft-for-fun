# Chạy sau pack.py: thân cây hai đầu chôn trong chậu và tán lá nên đỉnh nướng ra đen, tô lại màu gỗ. python3 va_cay.py <sân> x,z[,bán kính] ...
import gzip, json, struct, sys, numpy as np
f = f'public/img/fps/level_{sys.argv[1]}.bin.gz'; d = bytearray(gzip.open(f).read()); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o = 4 + n; t = 0
for e in h['props']:
    p = np.frombuffer(d, '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3) / 32767 * e['s']; c = np.frombuffer(d, 'u1', e['n'] * 3, o + e['c']).reshape(-1, 3).copy()
    for a in sys.argv[2:]:
        x, z, *r = map(float, a.split(',')); q = (np.hypot(p[:, 0] - x, p[:, 2] - z) < (r[0] if r else .75)) & (p[:, 1] < 6) & (c.max(1) < 34)
        s = .78 + .3 * np.clip((p[q, 0] - x) * .8 - (p[q, 2] - z) * .8 + .3, 0, 1); c[q] = np.clip(np.array([150, 98, 66]) * s[:, None], 0, 255); t += q.sum()
    d[o + e['c']:o + e['c'] + e['n'] * 3] = c.tobytes()
print('đỉnh vá', t); open(f, 'wb').write(gzip.compress(bytes(d), 9, mtime=0))
