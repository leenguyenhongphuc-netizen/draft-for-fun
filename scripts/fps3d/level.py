# Dựng sân "Ngã Tư Nhà Pum" từ đúng các khối va chạm trong public/game/fps-map.js, rồi nướng sẵn ánh sáng:
#   node scripts/fps3d/khoi.mjs <tên sân> > boxes.json
#   (sân khác: SAN=dai|trai|hoc|vien|pho|ga|gau|mua và useMap(tên) trước khi in BOXES; xem.png: chỉ chụp thử, GOC=02 chọn góc, XEM=8 số mẫu)
#   python level.py boxes.json <ra.bin> <ra_lightmap.png> <số mẫu> [xem.png]
# Mặt lớn (tường, đường, mái): ô gạch lặp + bản đồ sáng. Đồ trang trí: màu nướng vào từng đỉnh.
import os, sys, json, struct, math, random
boxes, OUTF, lmout, spp = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); view = sys.argv[5] if len(sys.argv) > 5 else ''
HERE = os.path.dirname(os.path.abspath(__file__)); M3 = os.path.join(HERE, '../moba3d'); sys.argv = ['x', 'none', '/dev/null', '100', str(spp)]; what = 'none'
_s = open(os.path.join(M3, 'moba.py')).read(); exec(_s[:_s.index("k, _, arg = what.partition(':')")].replace('__file__', repr(os.path.join(M3, 'moba.py')))); exec(open(os.path.join(M3, 'fast.py')).read())
import numpy as np
from mathutils import noise, Matrix, Vector
_b = open(os.path.join(M3, 'bake.py')).read(); exec(_b[_b.index('def blob('):_b.index('def m_tree(')])  # tán cây méo tự nhiên
DB = json.load(open(boxes)); DB = DB if isinstance(DB, dict) else {'b': DB, 'size': [32, 22]}; BX = DB['b']; XM, ZM = DB['size']; R = random.Random(4)

# ---------- Mặt lớn ----------
Q = []  # (4 đỉnh, 4 uv mét, ô gạch, màu, độ nét)
def inside(p, skip=-1):
    x, y, z = p
    if abs(x) > XM + .001 or abs(z) > ZM + .001 or y < 0: return True
    return any(i != skip and b['a'][0] <= x <= b['b'][0] and b['a'][1] <= y <= b['b'][1] and b['a'][2] <= z <= b['b'][2] and SOLID.get(b['k'], 1) for i, b in enumerate(BX))
SOLID = {'car': 0, 'truck': 0, 'bags': 0, 'tree': 0, 'statue': 0, 'fount': 0, 'planter': 0, 'bin': 0, 'board': 0, 'crate': 0, 'bar': 0, 'dc': 0, 'leaf': 0}
def quad(p, uv, tile, tint='#ffffff', k=1): Q.append((p, uv, tile, tint, k))
def rect(ax, s, c, u0, u1, v0, v1, tile, tint='#ffffff', k=1, uvs=None):
    """mặt vuông góc trục ax, nhìn về phía s; u, v: hai trục còn lại (v là chiều đứng nếu có)"""
    if u1 - u0 < .005 or v1 - v0 < .005: return
    P = {'x': lambda u, v: (c, v, u), 'z': lambda u, v: (u, v, c), 'y': lambda u, v: (u, c, v)}[ax]; L = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]; T = uvs or L
    if (ax == 'x') == (s > 0) if ax != 'y' else s > 0: L = L[::-1]; T = T[::-1]
    quad([P(*q) for q in L], T, tile, tint, k)
def face(i, tile, tint, sides='xXzZyY', step=0):
    b = BX[i]; a, c = b['a'], b['b']
    for n, ax, s in (('x', 0, -1), ('X', 0, 1), ('z', 2, -1), ('Z', 2, 1), ('y', 1, -1), ('Y', 1, 1)):
        if n not in sides: continue
        o = [k for k in (0, 1, 2) if k != ax]; pos = (a if s < 0 else c)[ax]; pts = []
        for fu in (.02, .25, .5, .75, .98):
            for fv in (.02, .5, .98): q = [0, 0, 0]; q[ax] = pos + s * .02; q[o[0]] = a[o[0]] + (c[o[0]] - a[o[0]]) * fu; q[o[1]] = a[o[1]] + (c[o[1]] - a[o[1]]) * fv; pts.append(q)
        if ax == 1 and s < 0 and a[1] <= .01: continue
        if all(inside(q, i) for q in pts): continue
        T = tint(pts[7]) if callable(tint) else tint; tl = tile(n, pts[7]) if callable(tile) else tile
        if ax == 0: rect('x', s, pos, a[2], c[2], a[1], c[1], tl, T)
        elif ax == 2: rect('z', s, pos, a[0], c[0], a[1], c[1], tl, T)
        else: rect('y', s, pos, a[0], c[0], a[2], c[2], tl, T)
def g(x0, z0, x1, z1, tile, tint='#ffffff', y=0): rect('y', 1, y, x0, x1, z0, z1, tile, tint, 1.35)
CAFE = [('#ffe3bd', '#ffd3da', '#c9704f'), ('#cdeee0', '#fff0c9', '#4f8f86')]; SHOP = [('#ff9f98', '#fff'), ('#b7a2f0', '#fff')]
def side(p): return 0 if p[0] < 0 else 1
def incafe(p): return 5.2 < abs(p[0]) < 18.8 and 5.2 < abs(p[2]) < 15.8 and (p[0] < 0) == (p[2] < 0)
def ground():
    # đường nhựa
    g(-22, -3.4, -3.4, 3.4, 'road'); g(3.4, -3.4, 22, 3.4, 'road'); g(-3.4, -16, 3.4, 16, 'road')
    for s in (-1, 1):
        zz = lambda a, b: (min(a * s, b * s), max(a * s, b * s))
        for x0, x1 in ((-22, -5), (5, 22)): a, b = zz(3.4, 5); g(x0, a, x1, b, 'pave')
        for x0, x1 in ((-5, -3.4), (3.4, 5)): a, b = zz(3.4, 16); g(x0, a, x1, b, 'pave')
        a, b = zz(5, 16); g(-22, a, -19, b, 'pave'); g(19, a, 22, b, 'pave'); a, b = zz(16, 22); g(-22, a, 22, b, 'cobble')
        x = lambda a, b: (min(a * s, b * s), max(a * s, b * s))
        a, b = x(22, 32); g(a, -3.4, b, 3.4, 'pave', '#ffe9ea' if s > 0 else '#e6efff'); g(a, 3.4, b, 22, 'grass'); g(a, -22, b, -3.4, 'grass')
        # sàn quán cà phê, góc ngã tư dưới mái hiên tiệm đồ chơi
        a, b = x(5, 19); c, d = zz(5, 16)
        if s < 0: g(-19, -16, -5, -5, 'wood', '#ffe9d6'); g(5, 5, 19, 16, 'wood', '#ffe9d6'); g(5, -8.2, 8.2, -5, 'pave'); g(-8.2, 5, -5, 8.2, 'pave')
    W = '#fff8ea'
    for s in (-1, 1):  # vạch sang đường, vạch giữa đường
        for i in range(6): z = -3 + i * 1.06; g(min(s * 3.9, s * 5.9), z, max(s * 3.9, s * 5.9), z + .55, 'plaster', W, .012); x = z; g(x, min(s * 3.9, s * 5.9), x + .55, max(s * 3.9, s * 5.9), 'plaster', W, .012)
        for i in range(5): x = s * (8 + i * 3); g(min(x, x + s * 1.5), -.09, max(x, x + s * 1.5), .09, 'plaster', '#ffe08a', .012)
        for i in range(3): z = s * (7.6 + i * 3); g(-.09, min(z, z + s * 1.5), .09, max(z, z + s * 1.5), 'plaster', '#ffe08a', .012)
        for q in (-1, 1):  # viền đá vỉa hè
            g(min(q * 3.4, q * 22), s * 3.4 - .09, max(q * 3.4, q * 22), s * 3.4 + .09, 'stone', '#ffffff', .014); g(q * 3.4 - .09, min(s * 3.4, s * 16), q * 3.4 + .09, max(s * 3.4, s * 16), 'stone', '#ffffff', .014)
def walls():
    for i, b in enumerate(BX):
        k = b['k']; m = 1 if b.get('m') else 0
        if k == 'cafe': face(i, lambda n, p: 'siding' if incafe(p) else 'plaster', lambda p: CAFE[side(p)][1 if incafe(p) else 0])
        elif k == 'roof': face(i, lambda n, p: 'wood' if n == 'Y' else 'plaster', lambda p: '#fff7ee')
        elif k == 'rail': face(i, 'plaster', lambda p: CAFE[side(p)][0])
        elif k == 'shop': face(i, 'brick', lambda p: SHOP[side(p)][0] if p[1] > .1 and p[1] < 7.59 else '#e9dccb', 'xXzZy' + ('Y' if b['b'][1] < 7 else ''))
        elif k == 'post': face(i, 'stone', '#ffffff')
        elif k == 'stair': face(i, lambda n, p: 'wood' if n == 'Y' else 'plaster', lambda p: '#fff1dd')
HOUSE = ['#ffd9a8', '#a9dcd6', '#ffb7c0', '#d9c8f7', '#fff0b8', '#b9e3a9', '#ffc7a2', '#b5d3f7']; ROOF = ['#e8705f', '#5f8fd0', '#8f6bc4', '#e0913f', '#4fa08c']; FAC = []
def houses():
    """Dãy nhà phố quanh sân: chân tường trùng tường bao"""
    n = 0
    for ax, c, s, L in (('z', -ZM, 1, [-32, -24.5, -15.5, -7, 2, 11, 20, 32]), ('z', ZM, -1, [-32, -20, -11, -2, 7, 15.5, 24.5, 32]), ('x', -XM, 1, [-22, -13, -4.5, 4.5, 13, 22]), ('x', XM, -1, [-22, -13, -4.5, 4.5, 13, 22])):
        for a, b in zip(L, L[1:]):
            n += 1; h = 6 + (n * 7 % 5) * .62; col = HOUSE[n * 3 % 8]; t = ('plaster', 'siding', 'brick')[n % 3]; rf = ROOF[n * 2 % 5]
            rect(ax, s, c, a, b, 0, .7, 'stone', '#e9d6d2'); rect(ax, s, c, a, b, .7, h, t, col); FAC.append((ax, c, s, a, b, h, col, n))
            d = -s * 5; up = 2.7 + (n % 2) * .5; e = s * .45; P = (lambda u, y, o: (c + o, y, u)) if ax == 'x' else (lambda u, y, o: (u, y, c + o)); w = b - a; sl = math.hypot(5.45, up + .3)
            fl = (ax == 'x') == (s > 0)
            def add(L2, T, *r):
                if fl: L2 = L2[::-1]; T = T[::-1]
                quad(L2, T, *r)
            add([P(a - .2, h - .3, e), P(b + .2, h - .3, e), P(b + .2, h + up, d), P(a - .2, h + up, d)], [(0, 0), (w, 0), (w, sl), (0, sl)], 'tile', rf, .6)
            for u, q in ((a, 0), (b, 1)):  # hồi nhà
                L2 = [P(u, 4, 0), P(u, 4, d), P(u, h + up, d), P(u, h - .05, 0)]; T = [(0, 4), (5, 4), (5, h + up), (0, h)]
                if q: L2 = L2[::-1]; T = T[::-1]
                add(L2, T, t, col, .5)
SG = 'CAPHE DOCHOI BANHMI HOA XANH DO KEM NGATU TRADAO CAROT DUAHAU MEO HEM SAN TAPHOA SACH'.split()
def sign(k, ax, s, c, u, v, w, h):
    """bảng hiệu: khung gỗ + mặt in"""
    i = SG.index(k); x0, y0 = i % 4 / 4, 1 - (i // 4 + 1) / 4; e = .004; T = [(x0 + e, y0 + e), (x0 + .25 - e, y0 + e), (x0 + .25 - e, y0 + .25 - e), (x0 + e, y0 + .25 - e)]
    if (ax == 'x' and s > 0) or (ax == 'z' and s < 0): T = [T[1], T[0], T[3], T[2]]
    bx(ax, s, c, u - w / 2 - .06, u + w / 2 + .06, v - h / 2 - .06, v + h / 2 + .06, .09, '#fff6ea'); rect(ax, s, c + s * .1, u - w / 2, u + w / 2, v - h / 2, v + h / 2, 'signs', '#ffffff', 1, T)

# ---------- Đồ trang trí (màu nướng vào đỉnh) ----------
def box(x0, y0, z0, x1, y1, z1, col, bev=.03, rough=.7, rot=0):
    o = cube((abs(x1 - x0), abs(z1 - z0), abs(y1 - y0)), ((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2), mat(col, rough), min(bev, abs(x1 - x0) * .3, abs(y1 - y0) * .3, abs(z1 - z0) * .3), rot=(0, 0, rot))
    big = min(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    for q in o.modifiers: q.segments = 3 if bev >= .1 else 1
    if big < .1 or bev < .012: o.modifiers.clear()
    return o
def bx(ax, s, c, u0, u1, v0, v1, d, col, bev=.02, off=0): a, b = c + s * off, c + s * (off + d); return box(min(a, b), v0, u0, max(a, b), v1, u1, col, bev) if ax == 'x' else box(u0, v0, min(a, b), u1, v1, max(a, b), col, bev)
def ball(r, x, y, z, col, sc=(1, 1, 1), seg=12, rough=.6): return sph(r, (x, -z, y), mat(col, rough), sc=(sc[0], sc[2], sc[1]), seg=seg)
def rod(r, h, x, y, z, col, v=10, rot=(0, 0, 0), bev=0): return cyl(r, h, (x, -z, y), mat(col, .6), bev, rot=rot, v=v)
def at(ax, c, s, u, v, o): return (c + s * o, v, u) if ax == 'x' else (u, v, c + s * o)
def window(ax, s, c, u, v, w, h, col='#ffffff', sh='#6fa8dc', flower=True, lit=False):
    f = .1; bx(ax, s, c, u - w / 2, u + w / 2, v - h / 2, v + h / 2, .03, '#ffe9a8' if lit else '#7fb9e6'); bx(ax, s, c, u - w / 2, u + w / 2, v + h * .1, v + h / 2, .034, '#fff3c9' if lit else '#a9d6f5', 0)
    for a, b, d, e in ((u - w / 2 - f, u - w / 2, v - h / 2 - f, v + h / 2 + f), (u + w / 2, u + w / 2 + f, v - h / 2 - f, v + h / 2 + f), (u - w / 2, u + w / 2, v + h / 2, v + h / 2 + f), (u - w / 2, u + w / 2, v - h / 2 - f, v - h / 2), (u - .03, u + .03, v - h / 2, v + h / 2), (u - w / 2, u + w / 2, v + .02, v + .08)): bx(ax, s, c, a, b, d, e, .09, col, .015)
    if sh:
        for q in (-1, 1):
            a = u + q * (w / 2 + f + .24); bx(ax, s, c, a - .22, a + .22, v - h / 2 - f, v + h / 2 + f, .07, sh, .015)
            for i in range(4): y = v - h / 2 + (i + .5) * h / 4; bx(ax, s, c, a - .16, a + .16, y - .04, y + .04, .1, sh, 0)
    if flower:
        bx(ax, s, c, u - w / 2 - .08, u + w / 2 + .08, v - h / 2 - .34, v - h / 2 - .1, .26, '#b9764a', .03); n = max(3, int(w / .2))
        for i in range(n): x, y, z = at(ax, c, s, u - w / 2 + (i + .5) * w / n, v - h / 2 - .02 + R.random() * .06, .15); ball(.11, x, y, z, '#5fb45c', seg=6); x, y, z = at(ax, c, s, u - w / 2 + (i + .5) * w / n, v - h / 2 + .1, .19); ball(.065, x, y, z, ('#ff6f91', '#ffd34d', '#ffffff', '#c58bff')[(i + int(u * 3)) % 4], seg=6)
def door(ax, s, c, u, col, w=1.1, h=2.2):
    bx(ax, s, c, u - w / 2 - .12, u + w / 2 + .12, 0, h + .12, .06, '#ffffff'); bx(ax, s, c, u - w / 2, u + w / 2, 0, h, .1, col); bx(ax, s, c, u - w / 2 + .16, u + w / 2 - .16, h * .55, h - .18, .12, '#ffeab0', .02)
    for q in (-1, 1): bx(ax, s, c, u + q * w * .2 - w * .13, u + q * w * .2 + w * .13, .2, h * .46, .12, col, .03)
    x, y, z = at(ax, c, s, u + w * .36, h * .48, .15); ball(.05, x, y, z, '#ffd34d', seg=8)
def awning(ax, s, c, u0, u1, y, col, d=1.1, drop=.5):
    n = max(3, round((u1 - u0) / .42)); st = (u1 - u0) / n; me = bpy.data.meshes.new('aw'); V = []; F = []; mi = []
    for i in range(n):
        a, b = u0 + i * st, u0 + (i + 1) * st; k = len(V); L = [(a, y, .02), (b, y, .02), (b, y - drop, d), (a, y - drop, d)]; T = 6; L += [(a + st * j / T, y - drop - .2 - .1 * math.sin(math.pi * j / T), d + .01) for j in range(T + 1)]
        for u, v, o in L: x, yy, z = at(ax, c, s, u, v, o); V.append((x, -z, yy))
        F.append((k, k + 1, k + 2, k + 3)); F.append((k + 3, k + 2) + tuple(k + 4 + T - j for j in range(T + 1))); mi += [i % 2] * 2
    me.from_pydata(V, [], F); me.materials.append(mat(col, .8)); me.materials.append(mat('#fffaf0', .8)); me.polygons.foreach_set('material_index', mi); o = bpy.data.objects.new('aw', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03
def lantern(ax, s, c, u, v): bx(ax, s, c, u - .03, u + .03, v + .22, v + .28, .32, '#5a4a6a', 0); x, y, z = at(ax, c, s, u, v, .28); ball(.13, x, y, z, '#fff0b0', seg=10); rod(.09, .06, x, y + .14, z, '#5a4a6a'); rod(.07, .05, x, y - .14, z, '#5a4a6a')
def bunting(p, q, n, sag=.7):
    P = [tuple(p[i] + (q[i] - p[i]) * t + (-sag * 4 * t * (1 - t) if i == 1 else 0) for i in range(3)) for t in [j / n for j in range(n + 1)]]; cols = ['#ff6f91', '#ffd34d', '#5fc8ff', '#7ed957', '#c58bff', '#ff9f45']
    curve([(x, -z, y) for x, y, z in P], .014, mat('#fff6ea', .8)); V = []; F = []; mi = []
    for j in range(n): a, b = P[j], P[j + 1]; k = len(V); V += [(a[0] * .85 + b[0] * .15, -(a[2] * .85 + b[2] * .15), a[1] * .85 + b[1] * .15), (a[0] * .15 + b[0] * .85, -(a[2] * .15 + b[2] * .85), a[1] * .15 + b[1] * .85), ((a[0] + b[0]) / 2, -(a[2] + b[2]) / 2, (a[1] + b[1]) / 2 - .42)]; F.append((k, k + 1, k + 2)); mi.append(j % 6)
    me = bpy.data.meshes.new('bt'); me.from_pydata(V, [], F); [me.materials.append(mat(c, .8)) for c in cols]; me.polygons.foreach_set('material_index', mi); o = bpy.data.objects.new('bt', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .012
def grid(o, n):  # chia nhỏ mặt phẳng: góc bị che thì vẫn còn đỉnh ở giữa để ăn sáng
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n, use_grid_fill=True); o.data = o.data.copy(); bm.to_mesh(o.data); bm.free(); return o
def crate(a, b, i):
    x0, y0, z0 = a; x1, y1, z1 = b; base = ('#e3a765', '#d99a58', '#ecb473')[i % 3]; dk = '#b9763f'; e = .012; grid(box(x0 + .05, y0 + .02, z0 + .05, x1 - .05, y1 - .03, z1 - .05, base, .01), 5); t = .13; w = x1 - x0
    for q in range(3): y = y0 + .16 + q * .32; [box(x0 + .035, y, z0 + .035, x1 - .035, y + .02, z1 - .035, '#a8683a', 0) for _ in (0,)]
    for x in (x0 + e, x1 - t):
        for z in (z0 + e, z1 - t): box(x, y0, z, x + t - e, y1, z + t - e, dk, .02)
    for y in (y0 + .02, y1 - t - .004):
        for z in (z0 + e + .008, z1 - t - .008): box(x0 + t, y, z, x1 - t, y + t - e, z + t - e, dk, .02)
        for x in (x0 + e + .008, x1 - t - .008): box(x, y, z0 + t, x + t - e, y + t - e, z1 - t, dk, .02)
    cx, cz, cy = (x0 + x1) / 2, (z0 + z1) / 2, (y0 + y1) / 2; col = ('#fff3dc', '#ff8fa8', '#8fd0ff')[i % 3]
    for ax, s, c in (('x', 1, x1 - .05), ('x', -1, x0 + .05), ('z', 1, z1 - .05), ('z', -1, z0 + .05)):  # dấu chân mèo
        u = cz if ax == 'x' else cx
        for du, dv, r in ((0, -.09, .15), (-.17, .1, .065), (-.06, .19, .07), (.06, .19, .07), (.17, .1, .065)): x, y, z = at(ax, c, s, u + du, cy + dv, 0); ball(r, x, y, z, col, (.2, .85, 1) if ax == 'x' else (1, .85, .2), 10)
def truck(a, b, m):
    x0, _, z0 = a; x1, h, z1 = b; f = -1 if not m else 1; X = lambda t: (x0 if f < 0 else x1) - f * t; c1, c2 = (('#ffb9cf', '#fff6ea'), ('#a6e3dc', '#fff6ea'))[m]; B = lambda t0, y0, za, t1, y1, zb, col, bv=.05: box(min(X(t0), X(t1)), y0, za, max(X(t0), X(t1)), y1, zb, col, bv)
    B(1.45, .35, z0 + .02, 4.78, 2.48, z1 - .02, c2, .16); B(1.44, .34, z0 + .01, 4.79, 1.0, z1 - .01, c1, .1); B(.05, .35, z0 + .1, 1.6, 1.25, z1 - .1, c1, .16); B(.42, 1.1, z0 + .14, 1.6, 2.1, z1 - .14, c1, .2); B(.36, 1.28, z0 + .3, .5, 1.95, z1 - .3, '#8cc6ee', .04)
    for z, s in ((z0, -1), (z1, 1)):
        B(.7, 1.3, z - s * .16, 1.35, 1.9, z - s * .1, '#8cc6ee', .03); B(2.0, 1.15, z - s * .04, 3.9, 1.95, z + s * .015, '#6b4a5e', .02); B(1.95, 1.05, z - s * .02, 3.95, 1.15, z + s * .12, '#ffffff', .02); u = sorted((X(1.95), X(3.95))); awning('z', s, z, u[0], u[1], 2.32, '#ff7d9c' if not m else '#38b6ab', .42, .2)
        for t in (.85, 3.9): o = rod(.36, .22, X(t), .36, z - s * .1, '#4a3f55', 18, (math.pi / 2, 0, 0), .05); rod(.19, .24, X(t), .36, z - s * .1, '#ffffff', 14, (math.pi / 2, 0, 0), .03)
        for q in range(3): ball(.09, X(2.3 + q * .55), 1.3, z - s * .02, ('#ffd34d', '#ff8fa8', '#b8f0c8')[q], seg=8)
        ball(.11, X(.06), .75, z - s * .35, '#fff3b0', (.5, 1, 1), 10)
    B(-.02, .33, z0 + .15, .2, .5, z1 - .15, '#ffffff', .05); cx, cz = X(3.1), (z0 + z1) / 2  # kem ốc quế khổng lồ trên nóc
    cone(.08, .42, .95, (cx, -cz, 2.9), mat('#e2a45a', .8), v=14); [ball(r, cx, y, cz, col, (1, .8, 1), 16) for r, y, col in ((.55, 3.45, '#ff9fbc'), (.45, 3.85, '#fff4e0'), (.32, 4.18, '#a8e6cf'))]; ball(.12, cx, 4.5, cz, '#ff4f6d', seg=10)
def car(a, b, m):
    x0, _, z0 = a; x1, h, z1 = b; cx = (x0 + x1) / 2; col = ('#ffd34d', '#6fc3ff')[m]; f = 1 if m else -1; Z = lambda t: (z1 + z0) / 2 + f * t; B = lambda xa, y0, t0, xb, y1, t1, c, bv: box(xa, y0, min(Z(t0), Z(t1)), xb, y1, max(Z(t0), Z(t1)), c, bv)
    B(x0 + .02, .25, -1.88, x1 - .02, .82, 1.88, col, .2); B(x0 + .16, .7, -1.05, x1 - .16, 1.3, .95, col, .22); B(x0 + .13, .84, -.95, x1 - .13, 1.16, .85, '#8cc6ee', .05); B(x0 + .28, .84, -1.1, x1 - .28, 1.16, 1.0, '#a5d8f7', .05); B(cx - .28, .5, -1.9, cx + .28, .84, 1.9, '#ffffff', .1); B(x0 + .1, .28, -1.93, x1 - .1, .44, 1.93, '#ffffff', .05)
    for x, s in ((x0, 1), (x1, -1)):
        for t in (-1.18, 1.18): rod(.32, .2, x + s * .1, .32, Z(t), '#4a3f55', 18, (0, math.pi / 2, 0), .05); rod(.17, .22, x + s * .1, .32, Z(t), '#ffffff', 14, (0, math.pi / 2, 0), .03)
        ball(.13, x + s * .33, .62, Z(1.84), '#fff3b0', (1, 1, .5), 10); ball(.1, x + s * .33, .6, Z(-1.86), '#ff5a6e', (1, 1, .5), 10)
def fountain():
    st = '#fff3ea'; o = cyl(2.32, .82, (0, 0, .41), mat(st, .7), .08, v=48); cyl(2.36, .14, (0, 0, .88), mat('#ffd9c9', .7), .05, v=48); cyl(2.0, .06, (0, 0, .93), mat('#7fd4f2', .2), 0, v=48); cyl(1.72, .02, (0, 0, .962), mat('#a5e5fa', .2), 0, v=40)
    for i in range(12): t = i * math.pi / 6; ball(.13, math.cos(t) * 2.34, .55, math.sin(t) * 2.34, ('#ff8fa8', '#ffd34d', '#8fd0ff')[i % 3], seg=8)
    cyl(.72, .5, (0, 0, 1.15), mat(st, .7), .08, v=28); cyl(.8, .1, (0, 0, 1.42), mat('#ffd34d', .4), .03, v=28); pk = '#ffb3c8'
    ball(.62, 0, 1.95, 0, pk, (1, .92, .95), 26); ball(.52, 0, 2.62, .06, pk, (1, .92, .95), 26)
    for s in (1, -1):  # mặt heo cho cả hai phía
        ball(.2, 0, 2.56, s * .5 + .04, '#ff86a8', (1.1, .8, .7), 14); [ball(.035, q * .07, 2.56, s * .64 + .04, '#a8415f', seg=8) for q in (-1, 1)]; [ball(.06, q * .22, 2.74, s * .43 + .05, '#3a2438', (.9, 1.2, .6), 10) for q in (-1, 1)]; [ball(.09, q * .35, 2.56, s * .33 + .05, '#ff7f9f', (1, .7, .6), 10) for q in (-1, 1)]
    for q in (-1, 1): cone(.17, .02, .3, (q * .34, -.05, 3.02), mat('#ff9fba', .6), v=12, rot=(0, q * .5, 0)); ball(.19, q * .55, 2.05, 0, pk, (.7, 1.3, .8), 12)
    cyl(.24, .16, (0, -.05, 3.14), mat('#ffd34d', .35), .03, v=16); [ball(.05, math.cos(i * 1.257) * .22, 3.26, .05 + math.sin(i * 1.257) * .22, '#ff5a6e', seg=6) for i in range(5)]
def bags(a, b, i):
    x0, yb, z0 = a; x1, h, z1 = b; nx = round((x1 - x0) / .72)
    for r in range(3):
        for q in range(nx - (r % 2)): x = x0 + (q + .5 + (r % 2) * .5) * (x1 - x0) / nx; ball(.4, x, yb + .19 + r * .33, (z0 + z1) / 2, ('#e9cfa2', '#dfc192', '#f1dab3')[(q + r) % 3], (1.02, .52, .92), 14, .95)
def greens(x0, z0, x1, z1, y, r, n, fl=True):
    for i in range(n): x = x0 + (x1 - x0) * (i + .5) / n; z = z0 + (z1 - z0) * (.3 + .4 * R.random()) if abs(z1 - z0) > .1 else z0; blob(r * (.85 + .3 * R.random()), (x, -z, y), ('#4fae5b', '#62bf64', '#79cf6d')[i % 3], .16, 10, (1, 1, .85), seed=R.random() * 50); fl and [ball(.055, x + R.uniform(-r, r) * .7, y + r * .68, z + R.uniform(-r, r) * .6, R.choice(('#ff7f9f', '#ffffff', '#ffd34d', '#c58bff')), seg=6) for _ in range(3)]
def planter(a, b): box(a[0], a[1], a[2], b[0], a[1] + .55, b[2], '#fff1e2', .05); box(a[0] - .02, a[1] + .5, a[2] - .02, b[0] + .02, a[1] + .6, b[2] + .02, '#ff9f8a', .02); greens(a[0] + .1, a[2], b[0] - .1, b[2], a[1] + .72, .34, max(4, int((b[0] - a[0]) / .42)))
def board(a, b, m, k):
    x0, _, z0 = a; x1, h, z1 = b; cz = (z0 + z1) / 2; L = z1 - z0; box(x0 + .1, .0, z0, x1 - .1, h, z1, '#fff1e2', .05)
    for z in (z0 + .08, z1 - .24): box(x0, 0, z, x1, h + .02, z + .16, '#8a5a7a', .03)
    n = round(L / 3.4)
    for s, c in ((-1, x0 + .02), (1, x1 - .02)):
        for q in range(n): u = z0 + (q + .5) * L / n; sign(k[q % len(k)], 'x', s, c - s * .02, u, 1.42, min(2.7, L / n - .55), 1.35)
    greens((x0 + x1) / 2, z0 + .3, (x0 + x1) / 2, z0 + .3, h + .05, .22, 1); [ball(.16, (x0 + x1) / 2, h + .1, z0 + .5 + q * (L - 1) / 6, ('#ff8fa8', '#ffd34d', '#8fd0ff')[q % 3], seg=10) for q in range(7)]
def tree(a, b, i):
    x, z = (a[0] + b[0]) / 2, (a[2] + b[2]) / 2; cone(.44, .26, 3.4, (x, -z, 1.7), mat('#8a5a3c', .9), v=12)
    pk = i % 2; cols = ('#ff9fc0', '#ffb7d0', '#ffcfe0') if pk else ('#5fb85f', '#79cc6a', '#93dc7c')
    for j, (dx, y, dz, r) in enumerate(((0, 4.5, 0, 1.75), (-1.2, 3.9, .4, 1.15), (1.15, 4.0, -.4, 1.2), (.2, 3.85, 1.15, 1.1), (-.2, 3.9, -1.15, 1.1), (0, 5.6, 0, 1.15))): blob(r, (x + dx, -(z + dz), y), cols[j % 3], .13, 16, seed=j + i * 9)
def props():
    for i, b in enumerate(BX):
        a, c, k, m = b['a'], b['b'], b['k'], 1 if b.get('m') else 0
        if k == 'crate': crate(a, c, i // 2)
        elif k == 'truck': truck(a, c, m)
        elif k == 'car': car(a, c, m)
        elif k == 'bags': bags(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'board': board(a, c, m, ['CAROT', 'DUAHAU'] if a[2] == -3.6 else ['XANH' if a[0] < 0 else 'DO', 'MEO'])
        elif k == 'tree': tree(a, c, i // 2)
        elif k == 'bin': box(a[0], .12, a[2], c[0], 1.2, c[2], ('#5fae8c', '#e58b5a')[m], .07); box(a[0] - .03, 1.18, a[2] - .03, c[0] + .03, 1.4, c[2] + .03, ('#4a9477', '#c97445')[m], .06); [box(a[0] + .25 + q * .5, .3, min(a[2], c[2]) - .03, a[0] + .4 + q * .5, 1.1, max(a[2], c[2]) + .03, ('#4a9477', '#c97445')[m], .02) for q in range(4)]
        elif k == 'bar':
            box(a[0], 0, a[2], c[0], 1.02, c[2], '#b9764a', .03); box(a[0] - .05, 1.0, a[2] - .05, c[0] + .05, 1.1, c[2] + .05, '#fff1e2', .03); [box(a[0] + .15 + q * .62, .15, a[2] - .02, a[0] + .62 + q * .62, .88, c[2] + .02, '#d99a62', .02) for q in range(6)]; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
            box(cx - 1.2, 1.1, cz - .22, cx - .5, 1.62, cz + .22, '#ff7d92' if not m else '#58bfb2', .08); rod(.12, .16, cx - .85, 1.7, cz, '#ffffff'); [(rod(.07, .12, cx + .1 + q * .22, 1.16, cz + (.1 if q % 2 else -.08), '#ffffff', 10), ball(.06, cx + .1 + q * .22, 1.23, cz + (.1 if q % 2 else -.08), '#8a5a3c', (1, .3, 1), 8)) for q in range(4)]
            rod(.3, .03, cx + 1.35, 1.2, cz, '#ffffff', 18); ball(.24, cx + 1.35, 1.24, cz, '#ffb7c8', (1, .75, 1), 14); ball(.05, cx + 1.35, 1.45, cz, '#ff4f6d', seg=8)
    fountain()
    for s in (1, -1):  # một nửa sân rồi quay lại nửa kia
        m = 0 if s > 0 else 1; q = lambda ax, n, c, u, v, fn, *r: fn(ax, n * s, c * s, u * s, v, *r); cs, tr = CAFE[m][2], ('#ff8fa8', '#5fc0ae')[m]
        AW = lambda ax, n, c, u0, u1, y, col, d=1.1, dr=.5: awning(ax, n * s, c * s, min(u0 * s, u1 * s), max(u0 * s, u1 * s), y, col, d, dr)
        # quán cà phê: nẹp cửa, mái hiên, bảng hiệu
        def trim(ax, n, c, a, b, y0, y1, t=.4):
            u0, u1 = sorted((a * s, b * s)); cc = c * s; e = .07
            for o0, o1, v0, v1 in ((u0 - .1, u0 + .015, max(0, y0 - .02), y1 + .1), (u1 - .015, u1 + .1, max(0, y0 - .02), y1 + .1), (u0 - .1, u1 + .1, y1 - .015, y1 + .1)) + (((u0 - .14, u1 + .14, y0 - .1, y0 + .015),) if y0 > .1 else ()):
                lo, hi = sorted((cc + n * s * e, cc - n * s * (t + e))); (box(lo, v0, o0, hi, v1, o1, '#ffffff', .02) if ax == 'x' else box(o0, v0, lo, o1, v1, hi, '#ffffff', .02))
        trim('z', 1, -5, -15, -13.3, 0, 2.4); trim('z', 1, -5, -11, -8, 1, 2.3); trim('x', 1, -5, -11.6, -9.9, 0, 2.4); trim('x', 1, -5, -8.6, -6.6, 1, 2.3); trim('x', -1, -19, -12.6, -10.9, 0, 2.4); trim('z', -1, -16, -10.5, -8, 1, 2.3)
        AW('z', 1, -5, -11.4, -7.6, 3.05, tr, .95, .42); AW('x', 1, -5, -8.9, -6.3, 3.05, tr, .95, .42); AW('z', 1, -5, -15.3, -13, 3.05, tr, .7, .3); q('z', 1, -5, -9.5, 3.98, sign, 'CAPHE', 3.4, .82) if 0 else sign('CAPHE', 'z', s, -5 * s, -10.6 * s, 3.98, 3.3, .8); sign('CAPHE', 'x', s, -5 * s, -9 * s, 3.98, 3.3, .8); sign('SAN', 'z', -s, -16 * s, -11.9 * s, 2.55, 1.5, .62)
        for u in (-12.2, -16.2): q('z', 1, -5, u, 2.3, lantern)
        for u in (-12.3, -5.9): q('x', 1, -5, u, 2.3, lantern)
        for z0, z1, x in ((-15.9, -5.1, -5.15), (-15.9, -5.1, -18.85)): box(x * s - .2, 4.425, min(z0 * s, z1 * s), x * s + .2, 4.526, max(z0 * s, z1 * s), '#ffffff', .02)
        for x0, x1, z in ((-19, -5, -5.15), (-14.4, -5, -15.85), (-19, -16.4, -15.85)): box(min(x0 * s, x1 * s), 4.43, z * s - .2, max(x0 * s, x1 * s), 4.52, z * s + .2, '#ffffff', .02)
        window('x', -s, -19 * s, -8 * s, 1.75, 1.5, 1.4, '#ffffff', tr); sign('CAPHE', 'x', -s, -19 * s, -8 * s, 3.98, 3.2, .78); AW('x', -1, -19, -13.2, -10.3, 3.0, tr, .8, .35); window('x', -s, -19 * s, -14.4 * s, 1.75, 1.0, 1.4, '#ffffff', tr); q('x', -1, -19, -9.9, 2.35, lantern) if 0 else lantern('x', -s, -19 * s, -10.2 * s, 2.3)
        window('z', -s, -16 * s, -6.6 * s, 1.75, 1.0, 1.3, '#ffffff', tr); AW('z', -1, -16, -10.8, -7.7, 3.05, tr, .5, .3)
        # trong quán: đèn treo, kệ, tranh
        for x, z in ((-15, -10.5), (-10.5, -10.2), (-7.4, -13), (-10.5, -7), (-15.5, -14)): rod(.012, .5, x * s, 2.95, z * s, '#5a4a6a', 6); cone(.26, .06, .2, (x * s, -z * s, 2.66), mat(tr, .5), v=16); ball(.09, x * s, 2.56, z * s, '#fff6d0', seg=8)
        for y in (1.5, 2.1): box(-17.4 * s, y, -15.6 * s, -13 * s, y + .06, -15.3 * s, '#b9764a', .01); [ball(.1, (-17.2 + j * .32) * s, y + .15, -15.42 * s, ('#ff8fa8', '#ffd34d', '#8fd0ff', '#b8f0c8')[(j + int(y * 2)) % 4], (.8, 1.1, .8), 8) for j in range(13)]
        sign('TRADAO', 'x', s, -18.6 * s, -8.2 * s, 1.9, 1.9, .95); sign('MEO', 'z', -s, -5.4 * s, -6.6 * s, 1.9, 1.3, .65); sign('NGATU', 'x', -s, -5.4 * s, -13.8 * s, 2, 2, .95)
        # tiệm đồ chơi: cửa kính bày gấu bông, cửa sổ tầng hai, gờ mái
        sc = SHOP[m][0]; br = ('#c94f63', '#6a4fc0')[m]
        for x in (10.2, 13.4, 16.6): window('z', s, -5 * s, x * s, 5.5, 1.3, 1.6, '#ffffff', br); window('z', -s, -16 * s, x * s, 5.5, 1.2, 1.5, '#ffffff', br, False)
        for x in (10.6, 16.4):
            window('z', s, -5 * s, x * s, 1.55, 2.6, 1.7, '#ffffff', None, False, True)
            for j, cc in enumerate(('#c98a5a', '#ffb7c8', '#8fc6ff')): X, Z = (x - .85 + j * .85) * s, (-5 + .07) * s; ball(.22, X, 1.0, Z, cc, (1, 1.05, .3), 12); ball(.18, X, 1.35, Z, cc, (1, 1, .3), 12); [ball(.07, X + e * .13, 1.51, Z, cc, (1, 1, .4), 8) for e in (-1, 1)]
        door('z', s, -5 * s, 13.5 * s, br, 1.2, 2.3); AW('z', 1, -5, 8.6, 18.6, 3.15, ('#ff6f91', '#8c6fe0')[m], .9, .42); sign('DOCHOI', 'z', s, -5 * s, 13.4 * s, 3.85, 3.8, .95); sign('DOCHOI', 'x', -s, 5 * s, -10.8 * s, 4.1, 3.2, .8)
        for z in (-6.8, -10, -13.2): window('x', -s, 5 * s, z * s, 5.7, 1.2, 1.4, '#ffffff', br)
        window('x', -s, 5 * s, -13 * s, 1.7, 1.5, 1.5, '#ffffff', None, True, True); door('x', -s, 5 * s, -10.4 * s, br); sign('SACH', 'x', s, 19 * s, -10.5 * s, 3.6, 3, .8); door('x', s, 19 * s, -8 * s, br); [window('x', s, 19 * s, z * s, y, 1.2, 1.4, '#ffffff', br) for z, y in ((-12.6, 1.8), (-8, 5.6), (-10.8, 5.6), (-13.6, 5.6))]
        for x0, x1, z0, z1 in ((4.75, 19.25, -5.2, -4.75), (4.75, 19.25, -16.25, -15.8), (4.74, 5.2, -15.8, -5.2), (18.8, 19.26, -15.8, -5.2)):
            X, Z = sorted((x0 * s, x1 * s)), sorted((z0 * s, z1 * s)); box(X[0], 7.3, Z[0], X[1], 7.62, Z[1], '#ffffff', .06); box(X[0] + .08, 3.12, Z[0] + .12, X[1] - .08, 3.26, Z[1] - .12, '#ffffff', .02)
        cx, cz = 12 * s, -10.5 * s; ball(1.5, cx, 8.8, cz, '#d99a62', (1, .95, .9), 24); ball(1.15, cx, 10.7, cz, '#d99a62', (1, .92, .92), 24)  # gấu bông khổng lồ trên nóc
        for e in (-1, 1): ball(.42, cx + e * .85, 11.55, cz, '#c4824c', (1, 1, .6), 14); ball(.5, cx + e * 1.45, 9.3, cz, '#d99a62', (.8, 1.2, .8), 14)
        for f in (-1, 1): ball(.5, cx, 10.5, cz + f * .8, '#ffe6c9', (1, .8, .6), 16); ball(.15, cx, 10.72, cz + f * 1.12, '#4a3038', seg=10); [ball(.13, cx + e * .42, 11.0, cz + f * .92, '#3a2438', seg=10) for e in (-1, 1)]; ball(.95, cx, 8.75, cz + f * .55, '#ffe6c9', (1, .95, .9), 18)
        for f in (-1, 1): [ball(.34, cx + e * .38, 9.85, cz + f * 1.0, '#ff5a6e', (1.1, .8, .5), 12) for e in (-1, 1)]
        # dây cờ
        bunting((-5 * s, 4.3, -7 * s), (5 * s, 5.0, -7 * s), 14); bunting((-5 * s, 4.3, -13 * s), (5 * s, 5.2, -13 * s), 14); bunting((-9 * s, 4.4, -5 * s), (-9 * s, 6.4, 5 * s), 14, .9); bunting((-17 * s, 4.4, -5 * s), (-17 * s, 6.4, 5 * s), 14, .9)
        # bụi hoa sát chân nhà ở sân nhà
        for z in (-19, -8.5, 8, 18.5): greens(-31.72 * s, (z - 1.4) * s, -31.72 * s, (z - 1.4) * s, .24, .33, 1); [blob(.3 + .08 * (j % 2), (-31.75 * s, -(z + (j - 2) * .5) * s, .24), ('#4fae5b', '#62bf64', '#79cf6d')[j % 3], .16, 10, seed=j + z) for j in range(5)]
        [ball(.06, (-31.5 + R.random() * 9) * s, .06, R.choice((-1, 1)) * R.uniform(4, 21), R.choice(('#ffffff', '#ffd34d', '#ff9fba')), (1, .6, 1), 6) for _ in range(70)]
    for ax, c, s, a, b, h, col, n in FAC:  # nhà phố quanh sân
        L = b - a; k = max(2, int(L / 2.9)); sh = ('#6fa8dc', '#e8705f', '#6fbf8f', '#a583d6', '#f0a050')[n % 5]; dr = n % k
        for i in range(k):
            u = a + (i + .5) * L / k
            if h - 1.4 > 4.2: window(ax, s, c, u, 4.75, 1.05, 1.35, '#ffffff', sh, (i + n) % 2 == 0, (i * 5 + n) % 4 == 0)
            if i == dr: door(ax, s, c, u, sh)
            else: window(ax, s, c, u, 1.75, 1.15, 1.35, '#ffffff', sh, (i + n) % 3 != 0, (i + n) % 3 == 0)
        bx(ax, s, c, a, b, 3.2, 3.34, .08, '#ffffff', .01); [bx(ax, s, c, u - .09, u + .09, 0, h - .1, .07, '#ffffff', .01) for u in (a + .1, b - .1)]
        if n % 3 == 1 and L > 7: awning(ax, s, c, a + 1, b - 1, 3.15, sh, .8, .4); sign(('BANHMI', 'HOA', 'TAPHOA', 'KEM')[n // 3 % 4], ax, s, c, (a + b) / 2, 3.72, 2.8, .7)
    for x, z, k in ((26, -21.9, 'HEM'),): pass
    # hậu cảnh: cây to, đồi, khinh khí cầu ở xa
    for i in range(30): t = i * math.tau / 30 + R.random() * .1; r = 1.0; x, z = math.cos(t) * (46 + R.random() * 8), math.sin(t) * (36 + R.random() * 8); [blob(3.2 + R.random() * 1.6, (x + R.uniform(-3, 3), -(z + R.uniform(-3, 3)), 4 + j * 2.6), ('#5fb85f', '#79cc6a', '#8fd87a', '#ffb7d0')[(i + j) % (4 if i % 5 == 0 else 3)], .15, 12, seed=i * 3 + j) for j in range(2)]
    for x, z, y, c1, c2, r in ((-30, -58, 27, '#ff6f91', '#fff6ea', 5), (44, -44, 34, '#5fb8ff', '#ffd34d', 5.6), (40, 56, 28, '#8c6fe0', '#ffb7c8', 5), (-52, 38, 36, '#ff9f45', '#fff6ea', 5.4)):
        for j in range(12): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r); bmesh.ops.delete(bm, geom=[f for f in bm.faces if int(((math.atan2(f.calc_center_median().y, f.calc_center_median().x) % math.tau) / math.tau) * 12) != j], context='FACES'); me = bpy.data.meshes.new('kc'); [setattr(v, 'co', Vector((v.co.x * (1 if v.co.z > 0 else 1 + v.co.z / r * .55), v.co.y * (1 if v.co.z > 0 else 1 + v.co.z / r * .55), v.co.z * (1 if v.co.z > 0 else 1.25)))) for v in bm.verts]; bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(mat(c1 if j % 2 else c2, .6)); o = bpy.data.objects.new('kc', me); C.objects.link(o); o.location = (x, -z, y)
        box(x - .9, y - r * 1.25 - 2.6, z - .9, x + .9, y - r * 1.25 - 1.3, z + .9, '#b9764a', .1); [rod(.05, 2.2, x + e * .8, y - r * 1.25 - .6, z + f * .8, '#8a5a3c', 6) for e in (-1, 1) for f in (-1, 1)]

LAMPS = None; CAMS = (((-20, 1.6, 3), (0, 1.8, -1)), ((2.5, 1.6, 12), (-1, 2, 0)), ((-30, 1.6, -9), (-10, 2, 0)), ((0, 26, 30), (0, 0, 2)))
SAN = {'trai': 'khu', 'dai': 'station', 'hoc': 'khu', 'vien': 'khu', 'pho': 'pho', 'ga': 'ga', 'gau': 'gau', 'mua': 'mua', 'cang': 'khu', 'keo': 'khu', 'ruong': 'khu', 'bay': 'khu', 'mo': 'khu', 'bien': 'khu', 'deo': 'khu', 'me': 'khu'}.get(os.environ.get('SAN'))
if SAN: exec(open(os.path.join(HERE, SAN + '.py')).read())  # các sân khác, xem public/game/fps-san.js
CHOT = [b for b in BX if b['k'] in ('ct', 'cb', 'cl', 'cn', 'cc', 'cr')]
if CHOT: exec(open(os.path.join(HERE, 'thu.py')).read())  # chốt cao trên các sân zombie, xem public/game/fps-thu.js
ground(); walls(); houses(); props(); CHOT and chot(); print('KHOI', len(bpy.data.objects), 'MAT', len(Q), flush=True)

if os.environ.get('CAMV'): CAMS = eval(os.environ['CAMV'])  # góc xem thử tự chọn: ((mắt), (nhìn tới)), ...
# ---------- Gộp, xếp bản đồ sáng ----------
LM = 2048; PAD = 3
def dims(p): a, b, c, d = (Vector(q) for q in p); return max((b - a).length, (c - d).length), max((d - a).length, (c - b).length)
def pack(px):
    items = []
    for i, (p, uv, t, c, k) in enumerate(Q): w, h = dims(p); w = max(3, math.ceil(w * px * k)); h = max(3, math.ceil(h * px * k)); items.append((i, min(w, LM - 8), min(h, LM - 8), w < h))
    items.sort(key=lambda q: -min(q[1], q[2])); x = y = row = 0; out = {}
    for i, w, h, r in items:
        a, b = (h, w) if r else (w, h); a += PAD * 2; b += PAD * 2
        if x + a > LM: x = 0; y += row; row = 0
        if y + b > LM: return None
        out[i] = (x + PAD, y + PAD, a - PAD * 2, b - PAD * 2, r); x += a; row = max(row, b)
    return out
px = 40
while True:
    PK = pack(px)
    if PK: break
    px *= .97
print('SANG', round(px, 1), 'diem/m', flush=True)
AVG = {'brick': .82, 'plaster': .92, 'siding': .85, 'wood': '#cf9258', 'road': '#8d889c', 'pave': '#ecd2be', 'cobble': '#bfadc4', 'grass': '#83c860', 'tile': .78, 'stone': '#ede3e1', 'signs': '#d0b0b0', 'signs2': '#d0b0b0', 'signs3': '#d0b0b0'}
def mulc(t, c): a = AVG[t]; r = [int(c.ljust(7, 'f')[i:i+2] if len(c) == 7 else c[1] * 2, 16) for i in (1, 3, 5)]; b = [a * 255] * 3 if not isinstance(a, str) else [int(a[i:i+2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(int(x * y / 255) for x, y in zip(r, b))
V = []; F = []; U2 = []; mats = {}; mi = []; me = bpy.data.meshes.new('A')
for i, (p, uv, t, c, k) in enumerate(Q):
    n = len(V); V += [(x, -z, y) for x, y, z in p]; F.append((n, n + 1, n + 2, n + 3)); x, y, w, h, r = PK[i]; L = [(0, 0), (1, 0), (1, 1), (0, 1)]; L = [(b, a) for a, b in L] if r else L; U2 += [((x + .5 + a * (w - 1)) / LM, (y + .5 + b * (h - 1)) / LM) for a, b in L]; h_ = mulc(t, c); mi.append(mats.setdefault(h_, len(mats)))
me.from_pydata(V, [], F); uvl = me.uv_layers.new(name='lm'); uvl.data.foreach_set('uv', np.array(U2, 'f').ravel()); img = bpy.data.images.new('lm', LM, LM, float_buffer=True, alpha=False); 
for h_ in mats:
    m = mat(h_, .9).copy(); m.name = 'A' + h_; nd = m.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = img; m.node_tree.nodes.active = nd; me.materials.append(m)
me.polygons.foreach_set('material_index', mi); A = bpy.data.objects.new('A', me); PR = [o for o in bpy.data.objects if o is not A and o.type in ('MESH', 'CURVE')]; C.objects.link(A)
# ánh sáng: nắng chiều ấm, trời xanh hắt, đèn trong quán
if LAMPS:
    sky()
    for x, y, z, e, *q in LAMPS: l = bpy.data.lights.new('d', 'POINT'); l.energy = e; l.color = lin(q[0] if q else '#ffd9a0')[:3]; l.shadow_soft_size = .45; o = bpy.data.objects.new('d', l); C.objects.link(o); o.location = (x, -z, y)
else: world('#bcd3ff', .95); sun((math.radians(44), math.radians(10), math.radians(38)), 4.2, '#ffe2b0', .06); sun((math.radians(-50), 0, math.radians(38)), .55, '#a9c0ff', .6)
for s in (() if LAMPS else (1, -1)):
    for x, z in ((-15, -10.5), (-9, -9), (-15.5, -14), (-7.5, -13.5)): l = bpy.data.lights.new('d', 'POINT'); l.energy = 62; l.color = lin('#ffd9a0')[:3]; l.shadow_soft_size = .25; o = bpy.data.objects.new('d', l); C.objects.link(o); o.location = (x * s, -z * s, 2.35)
if view:
    S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('XEM', 24)); S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 1280, 640; c = bpy.data.cameras.new('c'); c.angle = math.radians(80); o = bpy.data.objects.new('c', c); C.objects.link(o); S.camera = o
    for n, (p, t) in enumerate(CAMS):
      if os.environ.get('GOC') and str(n) not in os.environ['GOC']: continue
      o.location = (p[0], -p[2], p[1]); o.rotation_euler = (Vector((t[0], -t[2], t[1])) - o.location).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = view.replace('.png', f'{n}.png'); bpy.ops.render.render(write_still=True)
    sys.exit()
# ---------- Nướng ----------
S.cycles.samples = spp; B = S.render.bake; B.margin = PAD; B.margin_type = 'EXTEND'; bpy.ops.object.select_all(action='DESELECT'); A.select_set(True); bpy.context.view_layer.objects.active = A
if not os.environ.get('GIU_SANG'):  # GIU_SANG=1: tường không đổi thì dùng lại bản đồ sáng cũ
  bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=PAD); px_ = np.empty(LM * LM * 4, 'f'); img.pixels.foreach_get(px_); px_ = px_.reshape(LM, LM, 4)[::-1, :, :3]; np.save(lmout + '.npy', px_); print('LM', px_.max(), px_.mean(), flush=True)
exec(_b[_b.index('    def join(objs):'):_b.index("    blob_=bytearray()")].replace('\n    ', '\n')[4:]) if 0 else None
import textwrap; exec(textwrap.dedent(_b[_b.index('    def join(objs):'):_b.index("    blob_=bytearray()")]))
blob_ = bytearray(); head = {'tiles': {}, 'props': [], 'lm': 0}
def raw(a):
    while len(blob_) % 4: blob_.append(0)
    o = len(blob_); blob_.extend(a.tobytes()); return o
by = {}
for i, q in enumerate(Q): by.setdefault(q[2], []).append(i)
for t, L in by.items():
    P = np.array([v for i in L for v in Q[i][0]], 'f'); uv = np.array([v for i in L for v in Q[i][1]], 'f'); l2 = np.array([U2[i * 4 + j] for i in L for j in range(4)], 'f'); tint = np.array([[int((Q[i][3] if len(Q[i][3]) == 7 else '#ffffff')[e:e+2], 16) for e in (1, 3, 5)] + [255] for i in L for _ in range(4)], 'u1'); ix = np.array([[n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3] for n in range(len(L))], '<u2')
    head['tiles'][t] = {'n': len(P), 't': ix.size, 'p': raw(P.astype('<f4')), 'uv': raw(uv.astype('<f4')), 'l': raw((np.clip(l2, 0, 1) * 65535).astype('<u2')), 'c': raw(tint), 'i': raw(ix.ravel())}
# đồ trang trí: gom theo ô để máy bỏ qua phần khuất
grp = {}
for o in PR:
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box] if o.type == 'MESH' else [o.matrix_world @ Vector((*sp.points[0].co[:3],)) if sp.points else o.matrix_world @ sp.bezier_points[0].co for sp in o.data.splines]; cx = sum(v.x for v in bb) / len(bb); cz = -sum(v.y for v in bb) / len(bb)
    k = 'xa' if abs(cx) > XM + 4 or abs(cz) > ZM + 4 else (int((cx + XM) // (XM * 2 / 3 + .1)), int((cz + ZM) // (ZM + .1))); grp.setdefault(k, []).append(o)
for k, L in grp.items():
    o = join(L); c = bake(o, 'COMBINED')
    if LAMPS:  # thanh dài hai đầu cắm vào khối khác thì đỉnh nào cũng tối: chia nhỏ thêm rồi nướng lại
        import bmesh; q = heal(o, c); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); seen = set(); E = []
        for v0 in bm.verts:
            if v0.index in seen: continue
            st = [v0]; seen.add(v0.index); I = []
            while st:
                w = st.pop(); I.append(w)
                for e in w.link_edges:
                    z = e.other_vert(w)
                    if z.index not in seen: seen.add(z.index); st.append(z)
            if CHOT: vs = np.array([(w.co.x, w.co.z, -w.co.y) for w in I]); m0 = (vs.min(0) + vs.max(0)) / 2
            if CHOT and any(all(b['a'][n] - .06 < m0[n] < b['b'][n] + .06 for n in range(3)) for b in CHOT): continue  # chốt cao: mặt khuất bị tối là bình thường, đừng chia nhỏ
            if len(I) < 60 and np.median([q[w.index].max() for w in I]) < (.045 if SID == 'me' else .16): E += list({e for w in I for e in w.link_edges if e.calc_length() > .3})
        if E: bmesh.ops.subdivide_edges(bm, edges=E, cuts=3, use_grid_fill=True); bm.to_mesh(o.data); o.data.color_attributes.remove(o.data.color_attributes['bk']); c = bake(o, 'COMBINED'); print('CHIA', k, len(E), flush=True)
        bm.free()
    DEN = c.max(1) < .035
    if k == 'xa' and SID == 'me': c[c.max(1) < .1] = 0  # cảnh xa ở ngoài trời: đỉnh tối là do cắm trong khối khác, lấy màu đỉnh bên cạnh
    c = heal(o, c); ww = c.max(1) < .02; print('TOI', k, int(DEN.sum()), '->', int(ww.sum()), flush=True); np.save(lmout + f'_den{k}.npy', np.array([v.co for v in o.data.vertices])[ww]); v, nr, t = tris(o); 
    # chia khối quá 65k đỉnh
    order = np.arange(len(t) // 3); T = t.reshape(-1, 3); start = 0
    if SID == 'me': e_ = np.max([np.linalg.norm(v[T[:, a_]] - v[T[:, (a_ + 1) % 3]], axis=1) for a_ in range(3)], 0); bo_ = DEN[T].all(1) & (e_ < .7); print('KHUAT', k, int(bo_.sum()), '/', len(T), flush=True); T = T[~bo_]  # mảnh nhỏ nằm lọt hẳn trong khối khác: không ai thấy
    while start < len(T):
        end = min(len(T), start + 60000)
        while True:
            u, inv = np.unique(T[start:end], return_inverse=True)
            if len(u) < 65000: break
            end -= 4000
        vv = v[u]; s = float(np.abs(vv).max()); head['props'].append({'n': len(u), 't': int(inv.size), 's': s, 'p': raw((vv / s * 32767).astype('<i2')), 'c': raw(enc(tone(c[u]))), 'i': raw(inv.ravel().astype('<u2')), 'far': k == 'xa'}); print('DO', k, len(u), inv.size // 3, flush=True); start = end
h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(OUTF, 'wb').write(struct.pack('<I', len(h)) + h + bytes(blob_)); print('XONG', len(h) + len(blob_))
