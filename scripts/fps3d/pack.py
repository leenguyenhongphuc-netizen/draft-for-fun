# Nén kết quả dựng cho trang web: python3 pack.py <level.bin> <lm.npy> <units.bin hoặc -> <thư mục ra> [đuôi tên sân, ví dụ _trai]
import sys, gzip, numpy as np
from PIL import Image
lv, lm, un, out = sys.argv[1:5]; suf = sys.argv[5] if len(sys.argv) > 5 else ''
for a, b in ((lv, 'level' + suf), (un, 'units')): a != '-' and open(f'{out}/{b}.bin.gz', 'wb').write(gzip.compress(open(a, 'rb').read(), 9, mtime=0))
a = np.load(lm)
if suf:  # lọc hạt trắng ở chỗ tối trong nhà: lấy trung vị 5x5, giữ nguyên chỗ sáng
    R = [np.roll(a, (y, x), (0, 1)) for y in range(-2, 3) for x in range(-2, 3)]; M = np.stack([np.where(r.max(2) > 1e-4, r.max(2), np.nan) for r in R]).astype('f4'); md = np.nanmedian(M, 0); lu = a.max(2); d = np.nan_to_num(md); w = np.clip((.55 - d) / .25, 0, 1) * (lu > 1e-4); r = np.stack([np.nanmedian(np.stack([np.where(q.max(2) > 1e-4, q[..., c], np.nan) for q in R]), 0) for c in range(3)], 2); a = a * (1 - w[..., None]) + np.nan_to_num(r) * w[..., None]
m = (a.max(2) > 1e-4).astype('f'); K = [(0, 0, 4), (1, 0, 2), (-1, 0, 2), (0, 1, 2), (0, -1, 2), (1, 1, 1), (-1, 1, 1), (1, -1, 1), (-1, -1, 1)]; s = np.zeros_like(a); w = np.zeros(m.shape, 'f')
for dy, dx, k in K:  # lọc hạt nhiễu nhẹ, chỉ trộn các điểm sáng gần bằng nhau để bóng vẫn nét
    b = np.roll(a, (dy, dx), (0, 1)); q = np.roll(m, (dy, dx), (0, 1)) * k * np.exp(-np.abs(np.sqrt(b.max(2)) - np.sqrt(a.max(2))) * 9); s += b * q[..., None]; w += q
a = np.where(w[..., None] > 0, s / np.maximum(w, 1e-6)[..., None], a)
if suf:  # lọc đốm loang trong nhà: ba lượt thưa dần, chỉ trộn chỗ sáng gần bằng nhau nên bóng đổ vẫn còn
    a = a.astype('f4')
    for st, sg in ((1, .16), (2, .12), (4, .08), (8, .05)):
        l0 = np.sqrt(a.max(2)); s = np.zeros_like(a); w = np.zeros(m.shape, 'f4')
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): b = np.roll(a, (dy * st, dx * st), (0, 1)); q = np.roll(m, (dy * st, dx * st), (0, 1)) * (2 - abs(dy)) * (2 - abs(dx)) * np.exp(-((np.sqrt(b.max(2)) - l0) / sg) ** 2); s += b * q[..., None]; w += q
        a = np.where(w[..., None] > 0, s / np.maximum(w, 1e-6)[..., None], a)
# tô kín chỗ trống giữa các mảng bằng màu mảng gần đó (thu nhỏ dần rồi phóng lại), để mép tường không dính vệt tối
def kin(c, k):
    if min(k.shape) < 2 or k.min() > 0: return c
    h, v = k.shape; h2, v2 = h // 2 * 2, v // 2 * 2; q = k[:h2, :v2].reshape(h2 // 2, 2, v2 // 2, 2); d = (c * k[..., None])[:h2, :v2].reshape(h2 // 2, 2, v2 // 2, 2, 3); w = q.sum((1, 3)); lo = kin(d.sum((1, 3)) / np.maximum(w, 1)[..., None], (w > 0).astype('f4')); up = np.zeros_like(c); e = lo.repeat(2, 0).repeat(2, 1); up[:e.shape[0], :e.shape[1]] = e; return np.where(k[..., None] > 0, c, up)
a = kin(a.astype('f4'), m.astype('f4')) if suf else a
Image.fromarray((np.clip(np.sqrt(a / 4), 0, 1) * 255 + .5).astype('u1')).save(f'{out}/lm{suf}.webp', quality=86, method=6)
