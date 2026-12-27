# Gộp nhiều tệp units.bin(.gz) làm một, món trùng tên thì lấy ở tệp đứng sau: python3 gop.py <ra.bin.gz> <tệp...>
import sys, gzip, struct, json
R = {'m': {}, 'fur': {}}; blob = bytearray()
for f in sys.argv[2:]:
    d = gzip.open(f).read() if f.endswith('.gz') else open(f, 'rb').read(); n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); o = 4 + n; R['fur'].update(h['fur'])
    for k, e in h['m'].items():
        for p in e['parts']: p['_'] = [bytes(d[o + p[q]:o + p[q] + p['n' if q != 'i' else 't'] * {'p': 6, 'nr': 3, 'q': 8, 'i': 2}[q]]) for q in ('p', 'nr', 'q', 'i')]
        R['m'][k] = e
for e in R['m'].values():
    for p in e['parts']:
        for q, b in zip(('p', 'nr', 'q', 'i'), p.pop('_')):
            while len(blob) % 4: blob.append(0)
            p[q] = len(blob); blob += b
h = json.dumps(R, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4)
with open(sys.argv[1], 'wb') as f: f.write(gzip.compress(struct.pack('<I', len(h)) + h + bytes(blob), 9, mtime=0))
print(len(R['m']), 'món', len(h) + len(blob))
