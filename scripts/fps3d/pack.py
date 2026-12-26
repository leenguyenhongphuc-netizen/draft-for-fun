# Nén kết quả dựng cho trang web: python3 pack.py <level.bin> <lm.npy> <units.bin> <thư mục ra>
import sys, gzip, numpy as np
from PIL import Image
lv, lm, un, out = sys.argv[1:5]
for a, b in ((lv, 'level'), (un, 'units')): open(f'{out}/{b}.bin.gz', 'wb').write(gzip.compress(open(a, 'rb').read(), 9, mtime=0))
a = np.load(lm); m = (a.max(2) > 1e-4).astype('f'); K = [(0, 0, 4), (1, 0, 2), (-1, 0, 2), (0, 1, 2), (0, -1, 2), (1, 1, 1), (-1, 1, 1), (1, -1, 1), (-1, -1, 1)]; s = np.zeros_like(a); w = np.zeros(m.shape, 'f')
for dy, dx, k in K:  # lọc hạt nhiễu nhẹ, chỉ trộn các điểm sáng gần bằng nhau để bóng vẫn nét
    b = np.roll(a, (dy, dx), (0, 1)); q = np.roll(m, (dy, dx), (0, 1)) * k * np.exp(-np.abs(np.sqrt(b.max(2)) - np.sqrt(a.max(2))) * 9); s += b * q[..., None]; w += q
a = np.where(w[..., None] > 0, s / np.maximum(w, 1e-6)[..., None], a); Image.fromarray((np.clip(np.sqrt(a / 4), 0, 1) * 255 + .5).astype('u1')).save(f'{out}/lm.webp', quality=86, method=6)
