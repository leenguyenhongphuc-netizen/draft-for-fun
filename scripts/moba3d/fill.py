"""Cắt nền sân đã dựng thành webp. Chỗ đen (dưới gốc cây, cầu, cỏ) được loang màu xung quanh vào để không lộ viền đen.
   python fill.py strip.png outer.png public/img/moba/"""
import sys, numpy as np
from PIL import Image
def fill(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); m = (a.sum(2) > 14).astype(np.float32)
    P = np.pad(m, 1, mode='edge'); m = np.min([P[1+i:P.shape[0]-1+i, 1+j:P.shape[1]-1+j] for i in (-1,0,1) for j in (-1,0,1)], 0)
    L = [(a * m[..., None], m)]
    while min(L[-1][1].shape) > 3:
        c, w = L[-1]; h, q = w.shape[0]//2*2, w.shape[1]//2*2; f = lambda x: (x[0:h:2,0:q:2]+x[1:h:2,0:q:2]+x[0:h:2,1:q:2]+x[1:h:2,1:q:2])/4
        L.append((f(c), f(w)))
    o = None
    for c, w in reversed(L):
        n = c / np.maximum(w, 1e-4)[..., None]; k = np.clip(w * 4, 0, 1)[..., None]
        if o is not None: u = np.asarray([np.asarray(Image.fromarray(o[..., i]).resize((w.shape[1], w.shape[0]), Image.BILINEAR)) for i in range(3)]).transpose(1,2,0); n = n*k + u*(1-k)
        o = n
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
s, out, O = sys.argv[1:4]
i = fill(s)
for k in range(3): i.crop((k*2048, 0, k*2048+2048, i.height)).save(O+f'g{k}.webp', quality=80, method=6)
fill(out).save(O+'g_out.webp', quality=78, method=6)
