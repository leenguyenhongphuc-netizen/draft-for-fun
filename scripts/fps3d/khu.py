# Dựng bốn sân zombie rộng trong public/game/fps-san3.js. Tên khối nói luôn cách dựng: 'T gạch màu [gạch màu mặt trên]' là mặt phẳng, 'P tên' là đồ vật vẽ gọn trong khối.
import ast
exec(open(os.path.join(HERE, 'more.py')).read()); exec(open(os.path.join(HERE, 'more2.py')).read())
SID = os.environ['SAN']; MOI5 = ('mo', 'bien', 'deo', 'me'); MOI4 = ('keo', 'ruong', 'bay', *MOI5); RE = '#ff5f7e'; GR = '#4fb89c'; NE = ('#ff7fb0', '#ffd34d', '#5fe0ff', '#9dff8a', '#c58bff'); PU = '#6a4fd0'
def lay(f, names):  # mượn vài hàm dựng của sân khác
    s = open(os.path.join(HERE, f)).read(); [exec(ast.get_source_segment(s, n), globals()) for n in ast.parse(s).body if isinstance(n, ast.FunctionDef) and n.name in names]
lay('farm.py', ('hay', 'tractor', 'pumpkin', 'sunflower')); lay('school.py', ('phuong', 'hoop', 'books')); lay('park.py', ('neon', 'bulbs', 'post', 'balloon', 'horse'))
SOLID.update({b['k']: 0 for b in BX if b['k'].startswith('P ')})
TB = [(i, b, b['k'].split()[1:]) for i, b in enumerate(BX) if b['k'].startswith('T ')]
def mid(a, c): return (a[0] + c[0]) / 2, (a[2] + c[2]) / 2

def ground():
    L = []  # mảng sau đè mảng trước: cắt phần bị đè đi cho khỏi chồng mặt
    for x0, z0, x1, z1, t, col in DB['nen']:
        N = []
        for r in L:
            a, b, c, d, *q = r
            if x0 >= c or x1 <= a or z0 >= d or z1 <= b: N.append(r); continue
            m0, m1 = max(a, x0), min(c, x1)
            if x0 > a: N.append((a, b, x0, d, *q))
            if x1 < c: N.append((x1, b, c, d, *q))
            if z0 > b: N.append((m0, b, m1, z0, *q))
            if z1 < d: N.append((m0, z1, m1, d, *q))
        L = N + [(x0, z0, x1, z1, t, col)]
    for x0, z0, x1, z1, t, col in L: rect('y', 1, 0, x0, x1, z0, z1, t, col, 1)
RAO_ = {'trai': ('siding', '#e0a878', '#fffaf0'), 'hoc': ('brick', '#ffc9a8', '#fffaf0'), 'vien': ('stone', '#a9a0ee', '#ffd34d'), 'cang': ('siding', '#7fb4d8', '#ffcf1f'), 'keo': ('siding', '#ffc2d8', '#ffffff'), 'ruong': ('stone', '#e3c8ae', '#b9764a'), 'bay': ('siding', '#a9c4ee', '#ffffff'), 'mo': ('stone', '#e0a888', '#b9764a'), 'bien': ('plaster', '#ffffff', '#6fb4e8'), 'deo': ('siding', '#b9cff2', '#ffffff'), 'me': ('stone', '#e8d4e2', '#7f8fe8')}[SID]
def walls():
    for i, b, k in TB: face(i, lambda n, p: k[2] if n == 'Y' and len(k) > 2 else k[0], lambda p: k[1]) if len(k) < 4 else [face(i, k[0], k[1], 'xXzZy'), face(i, k[2], k[3], 'Y')]
    h = 2.6; t, col, _ = RAO_; X, Z = XM, ZM
    rect('x', 1, -X, -Z, Z, 0, h, t, col); rect('x', -1, X, -Z, Z, 0, h, t, col); rect('z', 1, -Z, -X, X, 0, h, t, col); rect('z', -1, Z, -X, X, 0, h, t, col)
    for i, b, k in TB:  # mái ngói trên các khối mái không đứng được
        a, c = b['a'], b['b']
        if len(k) > 3 and k[2] == 'tile': s = min(c[0] - a[0], c[2] - a[2]); hip(a[0], a[2], c[0], c[2], c[1] + .01, min(4.2 if SID == 'vien' and s > 12 else 2.6, s * .27), k[3], .45, False)
def houses(): pass

def cay(x, z, i):
    if SID == 'vien':
        cone(.36, .22, 3, (x, -z, 1.5), mat('#7a5a6a', .9), v=10); [blob(r, (x + dx, -(z + dz), y), col, .15, 12, seed=q + i) for q, (dx, y, dz, r, col) in enumerate(((0, 4.5, 0, 1.5, '#4fae8a'), (-1, 3.7, .3, 1.0, '#5fc096'), (1, 3.8, -.3, 1.05, '#459c80'), (.1, 3.6, 1, .95, '#5fc096')))]
        [lit(ball(.1, x + math.cos(t * 2.4) * (1.1 + .4 * (t % 3) / 2), 3.4 + t * .17, z + math.sin(t * 2.4) * (1.1 + .4 * (t % 3) / 2), '#ffffff', seg=6), NE[t % 5], 2.4) for t in range(9)]; return
    if SID in MOI4: return cay4(x, z, i)
    if SID == 'hoc' and i % 2: return phuong(x, z, 3.2, i, .38, .9)
    if SID == 'cang': rod(.2, 4.2, x, 2.1, z, '#b9845a', 10); [beam((x, 4.2, z), (x + math.cos(t) * 1.9, 3.7 + .25 * (q % 2), z + math.sin(t) * 1.9), .13, ('#4fae5b', '#6fc46a')[q % 2], 6) for q in range(8) for t in [q * math.tau / 8]]; [ball(.17, x + math.cos(q * 2.1) * .3, 4.0, z + math.sin(q * 2.1) * .3, '#a8683a', seg=8) for q in range(3)]; return
    tree((x - .4, 0, z - .4), (x + .4, 4.4, z + .4), i * 2)
def xe(a, c, col, cab):  # xe nhỏ
    al = c[0] - a[0] > c[2] - a[2]; cx, cz = mid(a, c); h = c[1]; box(a[0], .3, a[2], c[0], h * .62, c[2], col, .15); q = .22; box(a[0] + (c[0] - a[0]) * (q if al else .08), h * .55, a[2] + (c[2] - a[2]) * (.08 if al else q), c[0] - (c[0] - a[0]) * (q if al else .08), h, c[2] - (c[2] - a[2]) * (.08 if al else q), cab, .12)
    for x in (a[0] + .55, c[0] - .55) if al else (a[0] + .05, c[0] - .05):
        for z in (a[2] + .05, c[2] - .05) if al else (a[2] + .55, c[2] - .55): rod(.3, .2, x, .3, z, '#4a3f55', 14, (math.pi / 2, 0, 0) if al else (0, math.pi / 2, 0), .04); rod(.15, .22, x, .3, z, '#ffffff', 10, (math.pi / 2, 0, 0) if al else (0, math.pi / 2, 0))
CON = ('#ff7a5c', '#4fa8e0', '#ffc43d', '#4fc0a0', '#a583e6', '#ff8fb0')
def cont(a, c, i, col=None):  # thùng hàng: mặt tôn, khung góc, dấu chân mèo
    col = col or CON[i % 6]; khoi(a, c, 'siding', col); corners(a, c, '#fff6ea', .13); al = c[0] - a[0] > c[2] - a[2]; cx, cz = mid(a, c); y = (a[1] + c[1]) / 2
    for s in (-1, 1):
        ax, C_, u = ('z', (c if s > 0 else a)[2], cx) if al else ('x', (c if s > 0 else a)[0], cz)
        for du, dv, r in ((0, -.13, .3), (-.34, .18, .13), (-.12, .36, .14), (.12, .36, .14), (.34, .18, .13)): x, Y, z = at(ax, C_, s, u + du, y + dv, .01); ball(r, x, Y, z, '#fff6ea', (.12, .85, 1) if ax == 'x' else (1, .85, .12), 10)
        ax, C_, u = ('x', (c if s > 0 else a)[0], cz) if al else ('z', (c if s > 0 else a)[2], cx); [bx(ax, s, C_, u + q - .03, u + q + .03, a[1] + .2, c[1] - .2, .06, '#fff6ea', 0) for q in (-.5, -.2, .2, .5)]
def khoi(a, c, t, col, sides='xXzZY', top=None):  # hộp bằng mặt gạch, có bản đồ sáng
    if 'x' in sides: rect('x', -1, a[0], a[2], c[2], a[1], c[1], t, col)
    if 'X' in sides: rect('x', 1, c[0], a[2], c[2], a[1], c[1], t, col)
    if 'z' in sides: rect('z', -1, a[2], a[0], c[0], a[1], c[1], t, col)
    if 'Z' in sides: rect('z', 1, c[2], a[0], c[0], a[1], c[1], t, col)
    if 'Y' in sides: rect('y', 1, c[1], a[0], c[0], a[2], c[2], *(top or (t, col)))

def dovat(k, a, c, i):
    cx, cz = mid(a, c); W, D, H = c[0] - a[0], c[2] - a[2], c[1]; al = W > D
    if k == 'cay': cay(cx, cz, i)
    elif k == 'den':
        if SID == 'vien': post(cx, cz, h=3.3)
        else: rod(.16, .3, cx, .15, cz, '#5a6288', 10); rod(.06, 3.4, cx, 1.7, cz, '#5a6288', 8); ball(.25, cx, 3.55, cz, '#fff6d0', seg=12); cone(.3, .06, .2, (cx, -cz, 3.84), mat('#5a6288', .6), v=12)
    elif k == 'rom': hay(a, c, i)
    elif k == 'thung': crate(a, c, i)
    elif k in ('ban', 'banhoc'): table(a, c, '#f0c48a'); ball(.13, cx, H + .1, cz, '#ff6f5f', seg=8); box(cx - .5, H, cz - .15, cx - .2, H + .07, cz + .2, '#5fb0ea', 0)
    elif k == 'maycay': tractor(a, c)
    elif k == 'xerom': box(a[0], .5, a[2] + .1, c[0], .72, c[2] - .1, '#b9764a', .03); hay((a[0] + .15, .72, a[2] + .2), (c[0] - .15, H, c[2] - .2), i); [rod(.42, .14, x, .42, z, '#8a5a3c', 14, (math.pi / 2, 0, 0), .03) for x in (a[0] + .7, c[0] - .7) for z in (a[2] + .08, c[2] - .08)]
    elif k == 'rao': fencing(a, c, {'vien': '#ffe9ff', 'cang': '#ffcf4a'}.get(SID, '#fffaf0'))
    elif k == 'luong':
        box(a[0], 0, a[2], c[0], .3, c[2], '#a86a42', .1)
        for q in range(7): x = a[0] + .45 + q * (W - .9) / 6; (pumpkin(x, cz, .24, .28) if (q + i) % 2 else (ball(.26, x, .42, cz, '#7ccf6a', (1, .8, 1), 8), ball(.12, x, .56, cz, '#ff9a2e', seg=6)))
    elif k == 'bao': bags(a, c, i)
    elif k == 'bonhoa': planter(a, c)
    elif k == 'dem': [box(a[0], .01 + q * H / 3, a[2], c[0], (q + 1) * H / 3, c[2], ('#5fb0ea', '#ff8fa8', '#ffd34d')[q], .1) for q in range(3)]
    elif k == 'ke':
        box(a[0], 0, a[2], c[0], H, c[2], '#c98a5a', .02)
        for s in (-1, 1): [books(a[0] + .15, cz + s * (D / 2 - .05), y, int((W - .3) / .09), 'x') for y in (.25, .85, 1.45)]
    elif k == 'xebuyt':
        box(a[0], .4, a[2], c[0], H, c[2], '#ffc93a', .2); box(a[0] + .3, 1.3, a[2] - .02, c[0] - .5, 2.0, c[2] + .02, '#8cc6ee', .04); box(c[0] - .1, 1.2, a[2] + .25, c[0] + .02, 2.05, c[2] - .25, '#8cc6ee', .03); box(a[0] - .03, .85, a[2] - .03, c[0] + .03, 1.0, c[2] + .03, '#5a4a6a', 0); [box(a[0] + .3 + q * 1.5, 1.25, a[2] - .03, a[0] + .42 + q * 1.5, 2.05, c[2] + .03, '#ffc93a', 0) for q in range(6)]
        for x in (a[0] + 1.3, c[0] - 1.3): [rod(.46, .24, x, .46, z, '#4a3f55', 18, (math.pi / 2, 0, 0), .05) and rod(.22, .26, x, .46, z, '#ffffff', 12, (math.pi / 2, 0, 0)) for z in (a[2] + .1, c[2] - .1)]
    elif k == 'hocat': box(a[0], 0, a[2], c[0], .25, c[2], '#ffe2a0', .05); [box(*q, '#ff9f45', .04) for q in ((a[0], 0, a[2], c[0], H, a[2] + .2), (a[0], 0, c[2] - .2, c[0], H, c[2]), (a[0], 0, a[2], a[0] + .2, H, c[2]), (c[0] - .2, 0, a[2], c[0], H, c[2]))]; cone(.4, .3, .4, (cx, -cz, .45), mat('#ffd98a', .9), v=12); ball(.18, cx + .7, .36, cz + .5, RE, seg=10)
    elif k == 'cautruot':
        [rod(.06, H + .6, x, (H + .6) / 2, z, '#5f8fe8', 8) for x in (a[0] + .1, a[0] + 1) for z in (a[2] + .1, c[2] - .1)]; box(a[0], H - .15, a[2], a[0] + 1.1, H, c[2], '#ffd34d', .03); box(a[0] - .1, H + .55, a[2] - .1, a[0] + 1.2, H + .7, c[2] + .1, RE, .05); [beam((a[0] + 1.05, H - .05, z), (c[0], .15, z), .3, '#5fd0c0', 8) for z in (cz - .25, cz + .25)]; box(a[0], 0, a[2], c[0], .08, c[2], '#ffd98a', 0); [box(a[0] + .02, .3 + q * .35, a[2] + .1, a[0] + .1, .38 + q * .35, c[2] - .1, '#ffffff', 0) for q in range(4)]; box(a[0] + .15, .05, a[2] + .15, a[0] + .95, H - .2, c[2] - .15, '#8fd0ff', .03)
    elif k == 'xe': xe(a, c, '#5b9bf0', '#dff2ff')
    elif k == 'phi': [rod(.33, 1.1, x, .56, z, CON[(i + n) % 6], 16, bev=.04) and [rod(.345, .05, x, y, z, '#fff6ea', 16) for y in (.25, .86)] for n, (x, z) in enumerate(((a[0] + .34, a[2] + .34), (c[0] - .34, a[2] + .4), (cx, c[2] - .34)))]
    elif k == 'kien': box(a[0], 0, a[2], c[0], .15, c[2], '#b9764a', .02); [box(a[0] + .06 + p * W / 2, .16, a[2] + .06 + q * D / 2, a[0] - .06 + (p + 1) * W / 2, H - .08 * ((p + q) % 2), a[2] - .06 + (q + 1) * D / 2, ('#e3b07a', '#f0c794')[(p + q) % 2], .05) for p in (0, 1) for q in (0, 1)]; [box(a[0] + .02, .5, cz + s * D / 4 - .05, c[0] - .02, .6, cz + s * D / 4 + .05, RE, 0) for s in (-1, 1)]
    elif k == 'cont': cont((a[0], 0, a[2]), c, i)
    elif k == 'xenang':
        box(a[0] + .9, .25, a[2] + .15, c[0], .85, c[2] - .15, '#ffc43d', .12); box(c[0] - .6, .8, a[2] + .2, c[0], 1.15, c[2] - .2, '#4a3f55', .08); [rod(.045, 1.25, x, 1.35, z, '#4a3f55', 6) for x in (a[0] + 1.05, c[0] - .2) for z in (a[2] + .25, c[2] - .25)]; box(a[0] + .9, 1.9, a[2] + .15, c[0] - .05, 2.0, c[2] - .15, '#4a3f55', .03); [box(a[0] + .78, .1, z - .06, a[0] + .9, 2.2, z + .06, '#5a6288', 0) or box(a[0], .1, z - .08, a[0] + .9, .18, z + .08, '#8a93b8', 0) for z in (cz - .4, cz + .4)]; box(a[0] + .05, .18, cz - .5, a[0] + .75, .95, cz + .5, '#e3a765', .03); [rod(.3, .22, x, .3, z, '#4a3f55', 14, (math.pi / 2, 0, 0), .04) for x in (a[0] + 1.3, c[0] - .5) for z in (a[2] + .15, c[2] - .15)]
    elif k == 'thaplau':
        khoi(a, (c[0], H, c[2]), 'brick', '#ffc4e0', 'xXzZ'); box(a[0] - .15, H - .4, a[2] - .15, c[0] + .15, H, c[2] + .15, '#ffffff', .05); cone(1.75, .05, 3.2, (cx, -cz, H + 1.6), mat(PU, .7), v=20); lit(ball(.2, cx, H + 3.3, cz, '#ffffff', seg=12), '#ffd34d', 2.6)
        for ax, s, C_, u in (('x', -1, a[0], cz), ('x', 1, c[0], cz), ('z', -1, a[2], cx), ('z', 1, c[2], cx)): [lit(bx(ax, s, C_, u - .25, u + .25, y, y + .9, .05, '#ffffff', .02), '#ffe08a', 1.5) for y in (2.6, 5.9)]
    elif k == 'vongxiec': n = 30; r = W / 2; [box(cx + math.cos(t) * (r - .2) - .19, 0, cz + math.sin(t) * (r - .2) - .19, cx + math.cos(t) * (r - .2) + .19, H + .004 * (q % 3), cz + math.sin(t) * (r - .2) + .19, (RE, '#ffffff')[q % 2], .04, -t) for q in range(n) for t in [q * math.tau / n]]; rod(r - .4, H * .8, cx, H * .4, cz, '#ffd98a', 26); ball(.34, cx + .7, .8, cz - .6, '#5fc8ff', seg=14)
    elif k == 'ngua':
        r = W / 2; rod(r, .3, cx, .15, cz, '#ffb0d8', 28, bev=.04); rod(.5, 2.6, cx, 1.4, cz, '#ffe9b0', 16); cone(r + .25, .2, 1.2, (cx, -cz, 3.1), mat(RE, .6), v=24); rod(r + .28, .22, cx, 2.55, cz, '#ffd34d', 28); [horse(cx + math.cos(t) * r * .68, cz + math.sin(t) * r * .68, t + math.pi / 2, NE[q % 5], 1.0) for q in range(6) for t in [q * math.tau / 6]]; [lit(ball(.09, cx + math.cos(t) * (r + .3), 2.55, cz + math.sin(t) * (r + .3), '#ffffff', seg=6), NE[q % 5], 2.6) for q in range(18) for t in [q * math.tau / 18]]
    elif k == 'xekeo':
        box(a[0], .4, a[2], c[0], 1.0, c[2], NE[i % 3], .08); [rod(.32, .1, x, .32, z, '#ffffff', 16, (math.pi / 2, 0, 0)) for x in (a[0] + .5, c[0] - .5) for z in (a[2], c[2])]; [rod(.035, 1.3, x, 1.65, z, '#ffffff', 6) for x in (a[0] + .1, c[0] - .1) for z in (a[2] + .1, c[2] - .1)]; n = 8; [box(a[0] - .1 + q * (W + .2) / n, 2.25, a[2] - .15, a[0] - .1 + (q + 1) * (W + .2) / n, 2.42, c[2] + .15, (RE, '#ffffff')[q % 2], .03) for q in range(n)]; [ball(.2, a[0] + .4 + q * .55, 1.15, cz + .2 * (q % 2), NE[q % 5], seg=10) for q in range(5)]
    elif k == 'nhaphao':
        for y in (.4, 1.2, 2.0): [ball(.42, a[0] + .35 + q * (W - .7) / 5, y, z, NE[(q + int(y)) % 5], (1, 1, 1), 10) for q in range(6) for z in (a[2] + .35, c[2] - .35)]; [ball(.42, x, y, cz, NE[int(y) % 5], seg=10) for x in (a[0] + .35, c[0] - .35)]
        box(a[0] + .3, 0, a[2] + .3, c[0] - .3, H - .15, c[2] - .3, '#8fd0ff', .2)
    elif k == 'tau':  # thân tàu cướp biển, boong gỗ
        khoi(a, c, 'wood', '#d98a5a', 'xXzZ'); rect('y', 1, H, a[0], c[0], a[2], c[2], 'wood', '#ffdca8')
        for z, s in ((a[2], -1), (c[2], 1)): box(a[0], H - .25, z - .07, c[0], H - .05, z + .07, '#ffd34d', .03); box(a[0], .9, z - .05, c[0], 1.1, z + .05, '#8a5a3c', .02); [lit(rod(.24, .12, a[0] + 1.6 + q * 2, 1.5, z + s * .02, '#ffffff', 14, (math.pi / 2, 0, 0)), '#ffe08a', 1.8) for q in range(5)]
        cone(D * .62, .2, 3.2, (c[0] + 1.3, -cz, 1.25), mat('#c97a4a', .8), v=4, rot=(0, math.pi / 2, 0)) if 0 else None
        for s in (-1, 1): box(a[0], 0, a[2] if s < 0 else c[2] - .1, a[0] + .1, H, c[2], '#b9764a', 0) if 0 else None
        x, z = -6.2, 15.1; rod(.24, 4.3, x, H + 2.1, z, '#b9764a', 12); lit(ball(.22, a[0] + .5, H + .5, a[2] + .5, '#ffffff', seg=10), '#ffe08a', 2.2)
    elif k == 'tauhang':
        khoi(a, c, 'siding', '#e8604c', 'xXzZ'); rect('y', 1, H, a[0], c[0], a[2], c[2], 'wood', '#e8d0b8')
        for z, s in ((a[2], -1), (c[2], 1)): box(a[0], H - .3, z - .06, c[0], H - .06, z + .06, '#ffffff', .03); box(a[0], 0, z - .05, c[0], .5, z + .05, '#4a5a8a', .02); [rod(.28, .1, a[0] + 2 + q * 2.6, 1.35, z + s * .02, '#8cc6ee', 16, (math.pi / 2, 0, 0)) for q in range(8)]
        box(c[0] - .06, H - .3, a[2], c[0] + .06, H - .06, c[2], '#ffffff', .03); rod(.7, .2, c[0] + .05, 1.1, cz, '#ffd34d', 24, (0, math.pi / 2, 0)); rod(.42, .24, c[0] + .05, 1.1, cz, '#ffffff', 20, (0, math.pi / 2, 0))
    elif k == 'ongkhoi':
        y = a[1]; rod(.95, H - y + .6, cx, (y + H + .6) / 2, cz, '#ff7a5c', 20, bev=.05); rod(.98, .4, cx, H, cz, '#ffffff', 20); rod(.7, .1, cx, H + .62, cz, '#4a3f55', 16); [ball(.5 + .2 * q, cx - q * .7, H + 1.5 + q * .9, cz, '#ffffff', seg=12) for q in range(3)]
    elif SID in MOI4 and dovat4(k, a, c, i): pass
    else: print('THIEU', k); box(*a, *c, '#ff00ff', .02)

def cuaso():  # cửa sổ trên các khối nhà đặc ở cao
    sh = {'trai': '#b8443c', 'hoc': '#4f9fd8', 'vien': '#6a4fd0', 'cang': '#4f7fc0'}.get(SID, '#e0664f')
    for i, b, k in TB:
        a, c = b['a'], b['b']
        if a[1] < 1 or c[1] - a[1] < 1.5 or min(c[0] - a[0], c[2] - a[2]) < 2: continue
        y = (a[1] + c[1]) / 2; hh = min(1.3, c[1] - a[1] - .7)
        for ax, s, C_, u0, u1 in faces(b, y):
            if u1 - u0 < 1.8 or (ax == 'x' and abs(C_ + s * .3) > XM) or (ax == 'z' and abs(C_ + s * .3) > ZM): continue
            n = max(1, int((u1 - u0) / 3)); [window(ax, s, C_, u0 + (q + .5) * (u1 - u0) / n, y, 1.1, hh, '#ffffff', sh, False, SID == 'vien' or q % 3 == 1) for q in range(n)]
DAU4 = {'keo': [('KEO', 'z', 1, -9, -25.9, 3.6, 3, .9), ('CAROT', 'x', 1, -20, -15, 3.7, 2.6, .8), ('KEM', 'z', -1, -13.3, -5.8, 3.7, 2.8, .9), ('KEO', 'z', 1, 9, 27.2, 3.6, 2.6, .8)], 'ruong': [('TRA', 'z', -1, 9, -11, 2.75, 2.2, .6), ('LUA', 'x', 1, -22, -19.6, 2.25, 2.0, .55)], 'bay': [('GA', 'z', -1, 9, -28.3, 3.95, 3.4, .9), ('LY', 'z', -1, 9, -18.7, 3.95, 3, .8), ('CHO', 'z', 1, 24, -24.3, 3.95, 3, .8), ('VE2', 'x', 1, -10, 15.5, 3.95, 2.6, .8)]}.get(SID)
DAU = {  # bảng hiệu: tên, trục, phía, mặt, vị trí, cao, rộng, cao chữ
    'trai': [('CAROT', 'z', 1, -9, -23.8, 4.3, 3, .9), ('DUAHAU', 'z', 1, 17, 19, 3.6, 2.6, .8), ('XANH', 'z', -1, 7, 17, 3.6, 2.4, .8)],
    'hoc': [('TRUONG', 'z', 1, -12, -4.6, 4.9, 4.4, 1.2), ('THE', 'x', -1, 22, 10.7, 3.9, 3.2, .9), ('LOP', 'z', 1, -15, 2.6, 2.75, 1.8, .5), ('SACH', 'x', 1, -27, 2, 3.0, 2.2, .6)],
    'vien': [('XIEC', 'x', 1, -22, -15.3, 4.4, 4.2, 1.1), ('XIEC', 'z', 1, -8, -23.9, 4.4, 4, 1.1), ('LAU', 'x', -1, 20, -17.9, 3.6, 3, .9), ('VE', 'x', 1, -1.5, 3.4, 2.72, 1.8, .4)],
    'cang': [('SAN', 'z', 1, -17, -15, 4.7, 3, .9), ('KEM', 'x', 1, 2, -23, 3.5, 2.6, .8), ('TAPHOA', 'x', -1, 26, 10.4, 2.9, 2, .5)]}.get(SID) or DAU4
def props():
    for i, b in enumerate(BX):
        if b['k'].startswith('P '): dovat(b['k'][2:], b['a'], b['b'], i)
    ks = list({b['k'] for _, b, _ in TB}); frames(ks, {'vien': '#ffe9ff'}.get(SID, '#ffffff')); cuaso()
    for d in DAU or (): sign(*d)
    for _, b, k in TB:  # nẹp chân tường, nẹp tầng
        a, c = b['a'], b['b']
        if a[1] == 0 and c[1] > (.8 if SID in MOI4 else 2) and min(c[0] - a[0], c[2] - a[2]) < .4: q = c[0] - a[0] > c[2] - a[2]; x, z = (-.003, .025) if q else (.025, -.003); box(a[0] - x, 0, a[2] - z, c[0] + x, .3, c[2] + z, {'trai': '#8a5a4a', 'hoc': '#e79a5a', 'vien': '#8f6fd8', 'cang': '#4a5a8a', 'keo': '#ff7fa8', 'ruong': '#a8785a', 'bay': '#5b8fe0', 'mo': '#9a6248', 'bien': '#8fc4ea', 'deo': '#5b7fc0', 'me': '#c9a8c4'}[SID], 0)
    X, Z, cap = XM, ZM, RAO_[2]
    for x0, z0, x1, z1 in ((-X - .5, -Z - .5, X + .5, -Z + .05), (-X - .5, Z - .05, X + .5, Z + .5), (-X - .52, -Z - .52, -X + .07, Z + .52), (X - .07, -Z - .52, X + .52, Z + .52)): box(x0, 2.54, z0, x1, 2.78 + (.015 if x1 - x0 < 1.2 else 0), z1, cap, .05)
    globals()['xa_' + SID](X, Z)
    for x, z, r, col in {'trai': (), 'hoc': (), 'vien': ((-14, -3, .3, 0), (24, 2.5, .3, 1), (-24, 6, .3, 2)), 'cang': ()}.get(SID, ()): [balloon(x + math.cos(q * 1.3) * .32, 2.9 + .28 * (q % 3), z + math.sin(q * 1.3) * .32, NE[(q + col) % 5], .25) for q in range(5)]
def vanh(X, Z, n, r, fn):  # rải quanh sân
    for i in range(n): t = i * math.tau / n + .1; k = 1 / max(abs(math.cos(t)) / (X + r), abs(math.sin(t)) / (Z + r)); fn(i, math.cos(t) * k, math.sin(t) * k)
def tan(cols, r0=1.8):
    def f(i, x, z): blob(r0 + .8 * R.random(), (x, -z, 3 + R.random()), cols[i % len(cols)], .15, 12, seed=i)
    return f
def doi(X, Z, cols): [ball(1, math.cos(t) * (X + 36), -4, math.sin(t) * (Z + 36), cols[i % 3], (20, 9 + 3 * (i % 3), 17), 16) for i in range(16) for t in [i * math.tau / 16]]
def xa_trai(X, Z):
    vanh(X, Z, 76, 1.6, tan(('#5fae55', '#74c062', '#8ccf6e', '#f2a24a'), 1.0)); vanh(X, Z, 30, 12, lambda i, x, z: [blob(2.8 + R.random() * 1.4, (x, -z, 3.4 + j * 2.4), ('#6fb858', '#8cc862', '#ffb35a')[(i + j) % (3 if i % 4 == 0 else 2)], .15, 12, seed=i * 3 + j) for j in (0, 1)]); doi(X, Z, ('#9fcf6a', '#86bf62', '#b5d978'))
    for x, z, y, col, r in ((-54, -44, 24, '#ffd34d', 4.4), (52, 42, 27, '#ff8fa8', 4.8), (50, -46, 30, '#7fc8ff', 4.4)): ball(r, x, y, z, col, (1, 1.1, 1), 20); box(x - .8, y - r - 2.6, z - .8, x + .8, y - r - 1.4, z + .8, '#b9764a', .1)
    [sunflower(-34 + q * 1.4, 25.4, 1.6 + .25 * (q % 3), -1) for q in range(16)]; [sunflower(13 + q * 1.4, -25.4, 1.6 + .25 * (q % 3), 1) for q in range(16)]; [pumpkin(x, z, r) for x, z, r in ((-13.2, -8.6, .34), (-12.5, -8.2, .24), (13, 5.4, .3), (28.6, 16.4, .36), (-21.4, 13.4, .3), (7.2, 13, .34), (-30, 4.6, .36))]
    bunting((-18, 5.7, -9.2), (-1.8, 5.6, -7.6), 16, 1); bunting((3.8, 5.6, -4.2), (14.2, 4.9, 7), 16, 1); bunting((-31, 3.2, 6), (-18.4, 5.6, -9), 16, .9)
def xa_hoc(X, Z):
    vanh(X, Z, 60, 2.6, tan(('#5fb85f', '#79cc6a', '#8fd87a', '#ff7a5a'), 1.6)); doi(X, Z, ('#8fcf7a', '#a4da86', '#7cc270'))
    def nh(i, x, z):
        h = 7 + (i * 5 % 4) * 2.2; box(x - 3.4, 0, z - 3.4, x + 3.4, h, z + 3.4, ('#ffd9a8', '#ffb7a0', '#d9e8f7', '#fff0b8', '#c9e8c0')[i % 5], .1); cone(5.2, .2, 2.6, (x, -z, h + 1.3), mat(('#e8705f', '#5f8fd0', '#e0913f')[i % 3], .8), v=4, rot=(0, 0, math.pi / 4)); [box(x + q * 1.9 - .5, y, z - 3.5, x + q * 1.9 + .5, y + 1.3, z + 3.5, '#8cc6ee', 0) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 3)]; [box(x - 3.5, y, z + q * 1.9 - .5, x + 3.5, y + 1.3, z + q * 1.9 + .5, '#8cc6ee', 0) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 3)]
    vanh(X, Z, 22, 13, nh); bunting((-3, 7, 0), (-20, 6.1, -12), 18, 1); bunting((3, 7, 0), (13, 6.1, -12), 16, .9); hoop(20, -13.6, 1); hoop(35.4, .2, -1)
def xa_vien(X, Z):
    n = int(X * 2 / 3); [lit(ball(.13, -X + 1 + q * (X * 2 - 2) / n, 2.94, s * (Z + .2), '#ffffff', seg=6), NE[q % 5], 2.4) for q in range(n + 1) for s in (-1, 1)]; n = int(Z * 2 / 3); [lit(ball(.13, s * (X + .2), 2.94, -Z + 1 + q * (Z * 2 - 2) / n, '#ffffff', seg=6), NE[q % 5], 2.4) for q in range(n + 1) for s in (-1, 1)]
    vanh(X, Z, 60, 2.8, tan(('#5fa8b0', '#6fb8b8', '#5596b0'))); doi(X, Z, ('#7f86d8', '#8f8fe0', '#7480cc'))
    def nh(i, x, z): h = 8 + (i * 5 % 4) * 2.6; box(x - 3, 0, z - 3, x + 3, h, z + 3, ('#8f86dc', '#a08ae0', '#7f8edc')[i % 3], .1); [lit(box(*b6, '#ffffff', 0), '#ffe08a', 1.1) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 2) if (q + y + i) % 3 for b6 in ((x + q * 1.7 - .45, y, z - 3.08, x + q * 1.7 + .45, y + 1, z + 3.08), (x - 3.08, y, z + q * 1.7 - .45, x + 3.08, y + 1, z + q * 1.7 + .45))]
    vanh(X, Z, 20, 13, nh)
    bulbs((-22, 6, -8.2), (-14, 4, -2), 10); bulbs((-8.6, 3.6, 9.6), (-1.6, 3.2, 8), 8, .3); bulbs((6.4, 3.6, -8), (16, 3.6, -8), 12, .6); bulbs((20, 4.9, -12), (11, 4.4, -4.4), 12, .8); [bulbs((20.2, 5.0, z), (33.8, 5.0, z), 16, 0) for z in (-11.9,)]; [bulbs((-35.8, 7.5, z), (-22.2, 7.5, z), 16, 0) for z in (-7.9, -22.1)]; bulbs((-21.9, 7.5, -21.8), (-21.9, 7.5, -8.2), 16, 0)
    for i, b, k in TB:  # sọc trắng rạp xiếc
        if k[1] != '#ff6f7f' or len(k) > 2: continue
        a, c = b['a'], b['b']; al = c[0] - a[0] > c[2] - a[2]; u0, u1 = (a[0], c[0]) if al else (a[2], c[2])
        for ax, s, cc in ((('z', -1, a[2]), ('z', 1, c[2])) if al else (('x', 1, c[0]), ('x', -1, a[0]))): [bx(ax, s, cc, max(u0, q * 1.4), min(u1, q * 1.4 + .7), a[1] + (.003 if a[1] else 0), c[1], .02, '#fff3e0', 0) for q in range(-30, 0) if min(u1, q * 1.4 + .7) - max(u0, q * 1.4) > .05]
def xa_cang(X, Z):
    for x0, z0, x1, z1 in ((-150, -140, -X - .5, 140), (X + .5, -140, 150, 140), (-X - .5, Z + .5, X + .5, 140)): grid(box(x0, -.8, z0, x1, -.4, z1, '#62bdea', 0), 6)
    box(-X - .5, -.5, -140, X + .5, -.1, -Z - .5, '#cfe0b0', 0)
    for i in range(13): x = -X + 2 + i * 7.6; h = 7 + (i * 5 % 4) * 1.9; box(x - 3.2, 0, -Z - 12, x + 3.2, h, -Z - 6, ('#ffd9a8', '#a9dcd6', '#ffb7c0', '#d9c8f7', '#fff0b8')[i % 5], .1); cone(4.9, .2, 2.4, (x, Z + 9, h + 1.2), mat(('#e8705f', '#5f8fd0', '#4fa08c')[i % 3], .8), v=4, rot=(0, 0, math.pi / 4)); [box(x + q * 1.9 - .5, y, -Z - 6.1, x + q * 1.9 + .5, y + 1.3, -Z - 5.9, '#8cc6ee', 0) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 3)]
    for i, (x, z, k) in enumerate(((-70, 30, 1.2), (74, 20, 1.4), (20, 74, 1.5), (-34, 80, 1.1), (80, -30, 1.1), (-80, -24, 1.3))):  # thuyền buồm, đảo nhỏ
        if i % 2: ball(7 * k, x, -2, z, '#f0dca0', (1, .35, 1), 16); blob(4 * k, (x, -z, 2), '#6fc46a', .2, 12, seed=i); blob(3 * k, (x + 2.6, -z, 1.4), '#8cd478', .2, 12, seed=i + 9)
        else: box(x - 4 * k, -.6, z - 1.5 * k, x + 4 * k, 1.4 * k, z + 1.5 * k, CON[i], .3); rod(.15, 8 * k, x, 5 * k, z, '#b9764a', 8); [beam((x + .3, y * k, z), (x + (9 - y) * .5 * k, y * k, z), .5 * k, '#ffffff', 6) for y in (2.5, 3.5, 4.5, 5.5, 6.5, 7.5)]
    for i in range(10): x = (-1) ** i * (X + 1.9); z = -Z + 6 + i * 5.6; rod(.28, 1.6, x, .2, z, '#8a5a3c', 10)
    for x, z in ((-30, 31.4), (12, 31.4)): [rod(.42, .2, x + q * .9, 1.6, z - .2, (RE, '#ffffff')[q % 2], 18, (math.pi / 2, 0, 0)) for q in range(3)]
    for x in range(-44, 46, 11): rod(.22, .7, x, .35, Z - .5 if abs(x + 4) > 15 else Z - .3, '#4a5a8a', 12, bev=.03)
    bunting((-5.8, 7.4, 21), (-4.4, 6.5, -17), 30, 2); bunting((26, 3.4, 6), (13.6, 6.4, -10.6), 16, 1)

if SID in MOI4: exec(open(os.path.join(HERE, 'khu4.py')).read())
if SID in MOI5: exec(open(os.path.join(HERE, 'khu5.py')).read())
if SID == 'me': exec(open(os.path.join(HERE, 'khu6.py')).read())
P_ = lambda y, e, col, *L: [(x, y, z, e, col) for x, z in L]
if SID in MOI4: LAMPS = den4(); SKY_ = TROI4
elif SID == 'trai': LAMPS = P_(5.2, 260, '#ffdcae', (-22, -12), (-29, -12), (-28, -18), (-22, -18)) + P_(4.1, 170, '#ffe2bc', (18, 12), (18, 9), (25.6, 12)) + P_(2.6, 90, '#ffe2bc', (-27, 10), (-24, 8)); SKY_ = ('#ffd9c9', .82, 56, 8, -52, 4.4, '#ffc98a', '#b7a2ff')
elif SID == 'hoc': LAMPS = P_(2.9, 150, '#ffe6c4', (-19, -13.6), (-9, -13.6), (2, -13.6), (10, -13.6), (-18, -19.5), (-8, -19.5), (-3, -19.5), (3, -19.5), (9.6, -19.5)) + P_(4.2, 230, '#ffe6c4', (25, 6), (32, 6), (25, 12), (32, 12)) + P_(2.9, 130, '#ffe6c4', (-34, 0), (-30, 1), (-33, 5)); SKY_ = ('#c8e0ff', .8, 42, 8, 150, 4.1, '#ffe4b4', '#ffc9a0')
elif SID == 'cang': LAMPS = P_(5.2, 250, '#ffe8cc', (-17, -20), (-11, -20), (-14, -26)) + P_(4.6, 200, '#d8ecff', (-2.4, -20), (-2.4, -26)) + P_(2.8, 120, '#ffe6c4', (29, 9), (31, 12)); SKY_ = ('#c4e2ff', .85, 46, 8, -28, 4.3, '#ffe2b8', '#b0c4ff')
else:
    LAMPS = [((b['a'][0] + b['b'][0]) / 2, 3.1, (b['a'][2] + b['b'][2]) / 2, 170, '#ffd9a0') for b in BX if b['k'] == 'P den'] + P_(6.2, 320, '#ffe0b0', (-29, -12), (-33, -18), (-25, -18)) + P_(4.1, 170, '#ffd0e6', (23.5, -15), (23.5, -21), (30.6, -15), (30.6, -21)) + P_(2.4, 60, '#ffe0a8', (-4.6, 5.4)) + P_(8.4, 300, '#dcd0ff', (27, -18), (15, 7), (-17, 3), (3, -20)) + P_(4.4, 150, '#ffdca0', (-7, 18.4), (30, 18)) + P_(2.9, 110, '#ffc4e0', (11.2, -7.6), (11.2, -1.2)); SKY_ = ('#9aa6ff', .78, 48, 10, -35, 2.1, '#ccd6ff', '#b0a4ff')
CAMS = ((0, 1, 2, 3, 4, 5))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): w, e, ax, ay, az, p, col, c2 = SKY_; world(w, e); sun((math.radians(ax), math.radians(ay), math.radians(az)), p, col, .05); sun((math.radians(-48), 0, math.radians(az)), .6, c2, .6)
