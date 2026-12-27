# Chạy sau pack.py cho sân ga: đổi thân đầu tàu từ xanh sang cam (đổi chỗ kênh đỏ và xanh ở đỉnh ngả xanh). ga.py đã đổi màu sẵn cho lần nướng sau nên khi đó không cần tệp này
import gzip, json, struct, numpy as np
f = 'public/img/fps/level_ga.bin.gz'; d = bytearray(gzip.open(f).read()); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o = 4 + n; t = 0
for e in h['props']:
    p = np.frombuffer(d, '<i2', e['n'] * 3, o + e['p']).reshape(-1, 3) / 32767 * e['s']; c = np.frombuffer(d, 'u1', e['n'] * 3, o + e['c']).reshape(-1, 3).copy(); s = np.sign(p[:, 0]); x, z = p[:, 0] * s, p[:, 2] * s
    q = (x > 10) & (x < 18) & (z > -9.45) & (z < -6.15) & (p[:, 1] < 4.3) & (p[:, 1] > .95); a = c.astype(int); b = q & (a[:, 2] > a[:, 0] * 1.35) & (a[:, 2] > a[:, 1] * 1.1) & (a[:, 2] > 40); c[b] = np.stack([np.clip(a[b, 2] * 1.08, 0, 255), a[b, 1] * .92, a[b, 0] * .75], 1); t += b.sum(); d[o + e['c']:o + e['c'] + e['n'] * 3] = c.astype('u1').tobytes()
print('đỉnh đổi màu', t); open(f, 'wb').write(gzip.compress(bytes(d), 9, mtime=0))
