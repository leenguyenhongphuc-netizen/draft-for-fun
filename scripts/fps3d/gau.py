# Sân Bệnh Viện Gấu Bông (zombie): hành lang màu kẹo, gấu bông khổng lồ giữa vườn. level.py nạp tệp này khi SAN=gau
exec(open(os.path.join(HERE, 'more.py')).read()); exec(open(os.path.join(HERE, 'more2.py')).read())
PK = '#ff8fb4'; MI = '#6fcfc0'; GO = '#ffd34d'; BLU = '#6fa8f0'; FUR = ('#d99a62', '#ffb0c8', '#a8c8f8', '#fff0dc', '#c9a0f0')
ROOMS = [((-32, -23), (-22, -13.2), '#fff6e4', '#fff0dc'), ((-23, -12), (-22, -13.2), '#d8f0ff', '#cfe6ff'), ((-12, -2), (-22, -13.2), '#e2d8ff', '#dcd4f8'), ((-2, 8), (-22, -13.2), '#fff0dc', '#ffe6cc'), ((8, 18), (-22, -13.2), '#d4f4ea', '#d8efe8'), ((18, 32), (-22, -13.2), '#ffdfe9', '#ffd4e2'),
    ((-32, -21), (13.2, 22), '#d8f3dc', '#d4eccf'), ((-21, -9), (13.2, 22), '#fff4cf', '#fff0c4'), ((-9, 2), (13.2, 22), '#dbeaff', '#d0def8'), ((2, 12), (13.2, 22), '#fff0e0', '#ffe9d8'), ((12, 22), (13.2, 22), '#ffe0ea', '#ffd0de'), ((22, 32), (13.2, 22), '#e6e8f4', '#d5d9ea'),
    ((-32, -21.45), (-9.3, 9.3), '#fff8ea', '#fff0e0'), ((25.45, 32), (-9.3, -.75), '#d8f0ff', '#cfe0f8'), ((25.45, 32), (-.75, 9.3), '#ffe3ee', '#ffd6e4'), ((-2, 6), (-9.3, 0), '#e6f6e0', '#d8eccd'), ((-2, 6), (0, 9.3), '#fff6dc', '#ffeccb')]
COURT = ((-18.05, -2.25), (6.25, 22.05))
def yard(p): return abs(p[2]) < 9.35 and any(a < p[0] < b for a, b in COURT)
def room(p):
    for (x0, x1), (z0, z1), w, f in ROOMS:
        if x0 - .02 < p[0] < x1 + .02 and z0 - .02 < p[2] < z1 + .02: return w
    return None
def ground():
    rect('y', 1, 0, -18, -2.3, -9.3, 9.3, 'grass', '#f6ffe6', 1); rect('y', 1, 0, 6.3, 22, -9.3, 9.3, 'grass', '#f6ffe6', 1)
    for (x0, x1), (z0, z1), w, f in ROOMS: rect('y', 1, 0, x0, x1, z0, z1, 'wood' if f in ('#fff0c4', '#ffeccb') else 'pave' if f in ('#fff0e0', '#ffe6cc') else 'stone', f, 1)
    H = '#fff4ea'
    for x0, x1, z0, z1 in ((-32, 32, -13.2, -9.3), (-32, 32, 9.3, 13.2), (-21.45, -18, -9.3, 9.3), (22, 25.45, -9.3, 9.3)): rect('y', 1, 0, x0, x1, z0, z1, 'pave', H, 1)
    for z in (-12.55, -10.0, 10.0, 12.55): g(-31.6, z - .07, 31.6, z + .07, 'plaster', MI if z < 0 else PK, .012)  # vạch màu chỉ đường
    for x in (-20.9, -18.5, 22.7, 24.9): g(x - .07, -9.8, x + .07, 9.8, 'plaster', GO, .012)
    g(-16.4, -9.3, -14.4, 1.4, 'cobble', '#ffe6cf', .012); g(-18, 2.4, -2.3, 4.6, 'cobble', '#ffe6cf', .014); g(-7.2, 4.6, -5, 9.3, 'cobble', '#ffe6cf', .012); g(6.3, -3.6, 22, -1.6, 'cobble', '#ffe6cf', .014); g(17.4, -9.3, 19.6, -3.6, 'cobble', '#ffe6cf', .012)
    # sàn mái: mỗi khúc một màu gạch, bãi đáp trực thăng, sân bóng nhỏ, sàn gỗ nhà kính
    R_ = lambda x0, z0, x1, z1, t, c, e=.012: rect('y', 1, 3.5 + e, x0, x1, z0, z1, t, c, 1)
    R_(-31.5, -21.5, -22.5, -14.7, 'wood', '#fff0d0'); R_(22.5, -21.5, 31.5, -14.7, 'stone', '#dff3ee'); R_(20, 17.4, 30, 20.8, 'wood', '#ffe2b8'); R_(-16.4, -21.8, 9.6, -17.4, 'pave', '#d9f0e6'); R_(-16.4, -11.6, 9.6, -9.7, 'pave', '#d9f0e6'); R_(-10.4, 11.4, 3.6, 20.4, 'road', '#a9b4dc'); R_(-31.6, -4.6, -18.4, 4.8, 'pave', '#ffe0b8'); R_(22.6, -4.4, 31.6, 8.2, 'pave', '#ffe0b8'); R_(-31.6, 12.4, -14, 21.6, 'pave', '#dce6ff'); R_(12.2, 10.2, 31.6, 16.4, 'pave', '#dce6ff');
    for q in range(28): t = q * math.tau / 28; X, Z = -3.4 + math.cos(t) * 4.1, 15.9 + math.sin(t) * 4.1; R_(X - .3, Z - .3, X + .3, Z + .3, 'plaster', '#ffd34d', .022)
    g(9.3, -1.6, 11.5, 9.3, 'cobble', '#ffe6cf', .012)
def walls():
    def tint(p):
        if yard(p): return '#ffd9e4' if p[0] < 0 else '#cfeee6'
        return room(p) or ('#d6f4ec' if p[2] < -9.2 else '#ffe2ec' if p[2] > 9.2 else '#fff6e0')
    for i, b in enumerate(BX):
        k = b['k']
        if k == 'hos':
            a, c = b['a'], b['b']; ax = 'x' if c[0] - a[0] < c[2] - a[2] else 'z'; long = (c[2] - a[2]) if ax == 'x' else (c[0] - a[0])
            if long > 9:  # tường dài chạy qua nhiều phòng: cắt ra để mỗi phòng một màu
                n, u = (0, 2) if ax == 'x' else (2, 0); cuts = sorted({a[u], c[u], *[v for v in (-32, -23, -21.45, -18, -12, -9, -2.3, -2, 2, 6, 6.3, 8, 12, 18, 22, 25.45, 32) if u == 0 and a[u] < v < c[u]], *[v for v in (-9.3, -.75, 0, 9.3) if u == 2 and a[u] < v < c[u]]})
                for s, C0 in ((-1, a[n]), (1, c[n])):
                    for u0, u1 in zip(cuts, cuts[1:]):
                        P = [0, 1.6, 0]; P[n] = C0 + s * .05; P[u] = (u0 + u1) / 2
                        rect(ax, s, C0, u0, u1, a[1], c[1], 'plaster', tint(P))
                face(i, 'plaster', '#fffaf0', 'y' + ('xX' if ax == 'z' else 'zZ'))
            else: face(i, 'plaster', tint)
        elif k == 'hroof': face(i, lambda n, p: 'pave' if n == 'Y' else 'plaster', lambda p: '#ffeef2' if p[1] > 3.4 else '#fffaf4')
        elif k == 'rail': face(i, 'plaster', '#ffc4d6')
        elif k == 'rwall': face(i, lambda n, p: 'brick' if n in 'xXzZ' else 'stone', lambda p: '#ffe9d2')
        elif k == 'rm': face(i, 'siding', lambda p: '#cfeee6' if (22.55 < p[0] < 31.45 and -21.45 < p[2] < -14.75) else '#8fd8cc')
        elif k == 'rmroof': face(i, lambda n, p: 'tile' if n == 'Y' else 'plaster', lambda p: '#ffd6a0' if p[1] > 6.3 else '#fff3e0')
        elif k == 'cont': face(i, 'siding', lambda p: '#ffe9c4' if (20 < p[0] < 29.95 and 17.45 < p[2] < 20.75 and p[1] < 5.99) else '#ff9f6a')
        elif k == 'stair': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', lambda p: '#fff0f4' if p[1] > .05 else '#ffd9e4')
        elif k == 'sand': face(i, 'plaster', '#ffe3a8')
        elif k == 'ballp': face(i, 'siding', '#7fc8f0')
    edges(5.2, 'siding', '#ffd9e6')
def houses(): pass
def cross_(ax, s, c, u, v, r, col='#ff5f7e', bg='#ffffff'): X, Y, Z = at(ax, c, s, u, v, .04); cyl(r * 1.55, .08, (X, -Z, Y), mat(bg, .6), .01, rot=(0, math.pi / 2, 0) if ax == 'x' else (math.pi / 2, 0, 0), v=24); bx(ax, s, c, u - r * .32, u + r * .32, v - r, v + r, .12, col, .01); bx(ax, s, c, u - r, u + r, v - r * .32, v + r * .32, .122, col, .01)
def bed(a, c, i):
    ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; col = (PK, BLU, MI, GO)[i % 4]; L = lambda t: a[ax] + (c[ax] - a[ax]) * t; B = lambda t0, t1, y0, y1, e, cc, bv=.03: box(*((L(t0), y0, a[2] + e, L(t1), y1, c[2] - e) if ax == 0 else (a[0] + e, y0, L(t0), c[0] - e, y1, L(t1))), cc, bv)
    B(0, 1, .28, .42, .02, '#dfe6f7'); B(.02, .98, .42, .62, .06, '#ffffff', .06); B(.34, .97, .5, .68, .02, col, .06); B(.05, .24, .6, .76, .2, '#fff6ea', .06); B(0, .03, .2, .95 if c[1] < .9 else 1.0, .0, '#c4cfe8', .02); B(.97, 1, .2, .76, 0, '#c4cfe8', .02)
    for t in (.06, .94):
        for e in (.1, -.1): v = (a[2 - ax] + .1) if e > 0 else (c[2 - ax] - .1); ball(.09, *((L(t), .09, v) if ax == 0 else (v, .09, L(t))), '#5a6288', seg=8); beam((L(t), .1, v) if ax == 0 else (v, .1, L(t)), (L(t), .3, v) if ax == 0 else (v, .3, L(t)), .03, '#c4cfe8', 5)
    X, Z = (L(.36), (a[2] + c[2]) / 2) if ax == 0 else ((a[0] + c[0]) / 2, L(.36)); gau_(X, .62, Z, .32, 0 if ax == 0 else math.pi / 2, FUR[i % 5], '#fff0dc', col, 9)
def shelf(a, c, i, bears=False):
    ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; h = c[1]; box(*a, *c, '#fff6ea', .03); L = c[ax] - a[ax]; cs = (PK, MI, GO, BLU, '#c58bff', '#ff9f6a')
    for s in (-1, 1):
        A = 'z' if ax == 0 else 'x'; C0 = (a if s < 0 else c)[2 - ax]
        for j in range(3): bx(A, s, C0, a[ax] + .06, c[ax] - .06, .18 + j * .6, .66 + j * .6, .012, '#c9a88a', 0); [bx(A, s, C0, a[ax] + .12 + q * .2, a[ax] + .26 + q * .2, .18 + j * .6, .42 + j * .6 + .05 * ((q * 3 + j) % 3), .05, cs[(q * 5 + j + i) % 6], .01) for q in range(int((L - .2) / .2))]
def props():
    import math as _m
    for i, b in enumerate(BX):
        a, c, k = b['a'], b['b'], b['k']; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2; al = c[0] - a[0] > c[2] - a[2]
        if k == 'crate2': crate(a, c, i)
        elif k == 'bags': bags(a, c, i)
        elif k == 'planter': planter(a, c) if a[1] < 1 else (box(a[0], a[1], a[2], c[0], a[1] + .55, c[2], '#fff1e2', .05), box(a[0] - .02, a[1] + .5, a[2] - .02, c[0] + .02, a[1] + .6, c[2] + .02, PK, .02), [greens(a[0] + .1, a[2] + .1, c[0] - .1, c[2] - .1, a[1] + .72, .32, 4)] if al else [blob(.36, (cx, -(a[2] + .35 + q * .55), a[1] + .74), ('#4fae5b', '#79cf6d')[q % 2], .15, 9, seed=q) for q in range(4)])
        elif k == 'bed': bed(a, c, i)
        elif k == 'shelf': shelf(a, c, i)
        elif k == 'tree': tree(a, c, 1 if cx < 0 else 0)
        elif k == 'sofa': col = (PK, MI, BLU)[i % 3]; box(a[0], 0, a[2], c[0], .45, c[2], col, .1); (box(a[0], .1, a[2], c[0], .95, a[2] + .25, col, .1) if al and cz < 0 else box(a[0], .1, a[2], a[0] + .25, .95, c[2], col, .1)); [box(*((x, .1, a[2], x + .2, .66, c[2]) if al else (a[0], .1, x, c[0], .66, x + .2)), '#fff0dc', .07) for x in ((a[0], c[0] - .2) if al else (a[2], c[2] - .2))]; gau_(cx, .45, cz, .26, 0 if not al else _m.pi / 2, FUR[i % 5], '#fff0dc', GO, 9)
        elif k == 'desk': table(a, c, '#ffffff', MI); box(cx - .25, c[1], cz - .03, cx + .25, c[1] + .36, cz + .03, '#5a6288', .01); lit(box(cx - .22, c[1] + .03, cz - .04, cx + .22, c[1] + .33, cz + .04, '#ffffff', 0), '#a8ecff', .9); [box(cx + (.5 if al else .0) + q * .02, c[1] + q * .03, cz + (0 if al else .55), cx + (.5 if al else .0) + .26, c[1] + .03 + q * .03, cz + (0 if al else .55) + .2, (PK, GO, BLU)[q], 0) for q in range(3)]
        elif k == 'recep': box(a[0], 0, a[2], c[0], 1.0, c[2], PK, .1); box(a[0] - .06, 1.0, a[2] - .06, c[0] + .06, 1.1, c[2] + .06, '#ffffff', .03); cross_('x', -1, a[0], cz, .56, .24); cross_('x', 1, c[0], cz, .56, .24); gau_(cx, 1.1, cz - 1.2, .34, _m.pi, '#d99a62', bow=MI); box(cx - .02, 1.1, cz + .3, cx + .04, 1.5, cz + .9, '#5a6288', .02)
        elif k == 'shelfb': box(a[0], 0, a[2], c[0], .1, c[2], '#c98f5a', .02); [box(a[0], y, a[2], c[0], y + .06, c[2], '#e3b27a', .01) for y in (.62, 1.28, 1.94)]; [box(x, 0, a[2], x + .06, c[1], c[2], '#c98f5a', .01) for x in (a[0], c[0] - .06)]; [gau_(a[0] + .4 + q * .55, y, cz + .02, .24, -math.pi / 2 if cz > 17 else 0, FUR[(q + int(y * 3)) % 5], '#fff0dc', (PK, MI, GO)[q % 3], 8, False) for q in range(int((c[0] - a[0] - .2) / .55)) for y in (.1, .68, 1.34)]
        elif k == 'xray': box(a[0], 0, a[2], c[0], .9, c[2], '#dfe6f7', .08); box(a[0] + .15, .88, a[2] + .15, c[0] - .15, 1.0, c[2] - .15, BLU, .04); gau_(cx, 1.0, cz, .34, 0, '#a8c8f8'); 
        elif k == 'wash':
            n = round((c[0] - a[0]) / .92)
            for q in range(n): x = a[0] + (q + .5) * (c[0] - a[0]) / n; box(x - .43, 0, a[2], x + .43, c[1], c[2], '#ffffff', .05); cyl(.27, .06, (x, -c[2], .52), mat('#c4cfe8', .4), .02, rot=(_m.pi / 2, 0, 0), v=20); cyl(.2, .08, (x, -c[2], .52), mat((BLU, PK, MI, GO, '#c58bff')[q % 5], .3), 0, rot=(_m.pi / 2, 0, 0), v=18); box(x - .3, .9, c[2] - .01, x + .3, 1.02, c[2] + .02, MI, 0)
        elif k == 'trol': box(a[0], .18, a[2], c[0], .24, c[2], '#c4cfe8', .02); box(a[0], .8, a[2], c[0], .87, c[2], '#ffffff', .02); [box(x, .1, z, x + .06, .95, z + .06, '#c4cfe8', 0) for x in (a[0], c[0] - .06) for z in (a[2], c[2] - .06)]; r2 = random.Random(i); n = max(3, int(max(c[0] - a[0], c[2] - a[2]) / .4)); [box(*(lambda x, z, h: (x - .13, y, z - .13, x + .13, y + h, z + .13))(a[0] + .25 + (c[0] - a[0] - .5) * ((q + .5) / n if al else r2.random()), a[2] + .25 + (c[2] - a[2] - .5) * ((q + .5) / n if not al else r2.random()), .14 + .12 * r2.random()), (PK, MI, GO, BLU)[q % 4], .03) for q in range(n) for y in (.24, .87)]
        elif k == 'vend':
            col = (MI, PK)[cx > 0]; box(*a, *c, col, .05); ax, s, C0, u0, u1 = ('z', 1, c[2], a[0], c[0]) if cx < 0 else ('x', -1, a[0], a[2], c[2]); bx(ax, s, C0, u0 + .12, u1 - .4, .75, 1.8, .02, '#4a4f70', 0); [ball(.075, *at(ax, C0, s, u0 + .25 + q * .2, .9 + j * .24, .04), (GO, '#ff6f6f', BLU, '#ffffff')[(q + j) % 4], (1, 1.4, .6) if ax == 'z' else (.6, 1.4, 1), 6) for q in range(int((u1 - u0 - .6) / .2)) for j in range(4)]; lit(bx(ax, s, C0, u0 + .1, u1 - .1, 1.84, 1.95, .03, '#ffffff', 0), '#fff0b0', 1.4)
        elif k == 'kinh':  # tường nhà kính: chân gạch trắng, khung trắng, kính màu bạc hà
            al2 = c[0] - a[0] > c[2] - a[2]; box(a[0], a[1], a[2], c[0], a[1] + .7, c[2], '#fff6ea', .03); box(a[0] + (0 if al2 else .05), a[1] + .7, a[2] + (.05 if al2 else 0), c[0] - (0 if al2 else .05), c[1] - .1, c[2] - (.05 if al2 else 0), '#bfeee2', 0); box(a[0] - .02, c[1] - .14, a[2] - .02, c[0] + .02, c[1], c[2] + .02, '#ffffff', .02); L2 = (c[0] - a[0]) if al2 else (c[2] - a[2]); n = max(1, round(L2 / 1.1))
            for q in range(n + 1): u = q * L2 / n; box(*((a[0] + u - .05, a[1] + .7, a[2] - .01, a[0] + u + .05, c[1], c[2] + .01) if al2 else (a[0] - .01, a[1] + .7, a[2] + u - .05, c[0] + .01, c[1], a[2] + u + .05)), '#ffffff', .01)
            box(*((a[0], a[1] + 1.55, a[2] - .005, c[0], a[1] + 1.63, c[2] + .005) if al2 else (a[0] - .005, a[1] + 1.55, a[2], c[0] + .005, a[1] + 1.63, c[2])), '#ffffff', 0)
        elif k == 'mach': box(*a, *c, '#8fa0d8', .08); [rod(.42, .3, a[0] + .75 + q * 1.1, c[1] + .1, cz, (GO, PK)[q % 2], 18, bev=.04) for q in range(3)]; lit(box(a[0] + .3, a[1] + .6, a[2] - .03, a[0] + 1.3, a[1] + 1.0, a[2] + .02, '#ffffff', .01), '#a8ffd8', 1.1); [box(a[0] + 1.6 + q * .3, a[1] + .7, a[2] - .04, a[0] + 1.8 + q * .3, a[1] + .9, a[2] + .02, (PK, GO, MI)[q], .01) for q in range(3)]
        elif k == 'copter' and c[1] > 5.3:  # trực thăng cứu thương của gấu
            ball(1.5, cx - .3, 4.75, cz, '#ffffff', (1.45, .86, .84), 20); ball(1.1, a[0] + 1.0, 4.95, cz, '#8fdcf2', (1.0, .84, .92), 18); box(cx - 1.0, 4.35, cz - 1.3, cx + 1.3, 4.6, cz + 1.3, PK, .05); rod(.12, .5, cx, 6.2, cz, '#5a6288', 10); ball(.24, cx, 6.45, cz, GO, seg=10)
            for q in range(2): t = q * math.pi / 2 + .4; beam((cx - math.cos(t) * 3.3, 6.42, cz - math.sin(t) * 3.3), (cx + math.cos(t) * 3.3, 6.42, cz + math.sin(t) * 3.3), .1, '#5a6288', 6)
            for s in (-1, 1): beam((a[0] + .4, 3.62, cz + s * 1.0), (c[0] - .2, 3.62, cz + s * 1.0), .07, '#5a6288', 8); [beam((cx + e, 3.62, cz + s * 1.0), (cx + e, 4.2, cz + s * .7), .05, '#5a6288', 6) for e in (-.9, .9)]; cross_('z', s, cz + s * 1.16, cx + .5, 4.95, .3)
            gau_(a[0] + 1.15, 4.35, cz, .3, math.pi, '#d99a62', '#fff0dc', PK, 9)
        elif k == 'copter': beam((a[0] - .5, 4.75, cz), (c[0], 4.85, cz), .24, '#ffffff', 12); box(c[0] - .5, 4.7, cz - .07, c[0], 5.7, cz + .07, PK, .05); box(a[0], 3.5, cz - .18, c[0] - .5, 4.1, cz + .18, '#5a6288', .05); [beam((c[0] - .2 - math.cos(t) * .5, 5.2 - math.sin(t) * .5, cz + .16), (c[0] - .2 + math.cos(t) * .5, 5.2 + math.sin(t) * .5, cz + .16), .05, '#5a6288', 6) for t in (.6, 2.17)]
        elif k == 'sheet':
            y0 = a[1]; n = 3; [box(*((a[0] + q * (c[0] - a[0]) / n + .05, y0 + .35, cz - .03, a[0] + (q + 1) * (c[0] - a[0]) / n - .05, c[1] - .04, cz + .03) if al else (cx - .03, y0 + .35, a[2] + q * (c[2] - a[2]) / n + .05, cx + .03, c[1] - .04, a[2] + (q + 1) * (c[2] - a[2]) / n - .05)), (('#ffffff', PK, BLU, GO)[(q + i) % 4]), .02) for q in range(n)]; beam((a[0], c[1], cz), (c[0], c[1], cz), .03, '#8a93b8'); [beam((x, y0, cz), (x, c[1] + .05, cz), .045, '#8a93b8') for x in (a[0] + .03, c[0] - .03)]
        elif k == 'tank': rod((c[0] - a[0]) / 2 - .04, c[1] - a[1] - .5, cx, (a[1] + .3 + c[1] - .2) / 2, cz, BLU, 24, bev=.05); cone((c[0] - a[0]) / 2, .2, .45, (cx, -cz, c[1] - .02), mat('#ffffff', .6), v=24); [box(cx + e * .85 - .1, a[1], cz + f * .85 - .1, cx + e * .85 + .1, a[1] + .35, cz + f * .85 + .1, '#5a6288', .02) for e in (-1, 1) for f in (-1, 1)]; rod((c[0] - a[0]) / 2, .1, cx, a[1] + 1.0, cz, '#ffffff', 24)
        elif k == 'ac': box(a[0], a[1] + .1, a[2], c[0], c[1], c[2], '#eef2ff', .06); [rod(.42, .06, a[0] + .6 + q * 1.15, c[1] + .01, cz, '#5a6288', 18) for q in (0, 1)]
        elif k == 'sky': box(*a, *c, '#ffffff', .06); lit(box(a[0] + .2, c[1] - .02, a[2] + .2, c[0] - .2, c[1] + .06, c[2] - .2, '#ffffff', .02), '#fff3c4', .9); [box(cx + q * .7 - .04, c[1], a[2] + .15, cx + q * .7 + .04, c[1] + .1, c[2] - .15, '#ffffff', 0) for q in (-1, 0, 1)]
        elif k == 'ballp': r2 = random.Random(3); [ball(.16, r2.uniform(a[0] + .2, c[0] - .2), .5 + r2.random() * .06, r2.uniform(a[2] + .2, c[2] - .2), (PK, MI, GO, BLU, '#c58bff')[q % 5], seg=7) for q in range(150)]
        elif k == 'bear2': n = 3 if c[1] > 1.3 else 2; r2 = random.Random(i); [gau_(a[0] + .45 + (c[0] - a[0] - .9) * q, .0 if j == 0 else .75, a[2] + .45 + (c[2] - a[2] - .9) * w, .4, -_m.pi / 2 + r2.uniform(-.6, .6), FUR[(q * 2 + w + j * 3 + i) % 5], '#fff0dc', (PK, MI, GO)[(q + w) % 3], 9, False) for j in range(n - 1) for q in (0, 1) for w in (0, 1)]
        elif k == 'ambu':
            B = lambda x0, y0, z0, x1, y1, z1, cc, bv=.08: box(x0, y0, z0, x1, y1, z1, cc, bv); B(a[0] + .02, .35, a[2] + 1.4, c[0] - .02, c[1], c[2] - .02, '#ffffff', .15); B(a[0] + .02, .35, a[2] + .1, c[0] - .02, 1.25, a[2] + 1.8, '#ffffff', .18); B(a[0] + .15, 1.1, a[2] + .55, c[0] - .15, 2.0, a[2] + 1.7, BLU, .2); B(a[0], 1.0, a[2] + .3, c[0], 1.22, c[2], PK, .02); lit(B(cx - .6, c[1] - .02, a[2] + 1.7, cx + .6, c[1] + .22, a[2] + 2.0, '#ffffff', .06), '#ff6a7a', 1.8); cross_('x', -1, a[0], cz + .9, 1.75, .3); cross_('x', 1, c[0], cz + .9, 1.75, .3)
            for z in (a[2] + 1.0, c[2] - 1.0):
                for x, s in ((a[0], 1), (c[0], -1)): rod(.4, .22, x + s * .1, .4, z, '#4a4f70', 18, (0, _m.pi / 2, 0), .05); rod(.2, .24, x + s * .1, .4, z, '#ffffff', 12, (0, _m.pi / 2, 0), .02)
            [lit(ball(.13, cx + q * .8, .8, a[2] + .1, '#ffffff', (1, 1, .5), 10), '#fff0b0', 1.2) for q in (-1, 1)]
        elif k == 'bigbear': gau_(cx - .15, .25, cz, 2.12, 0, '#e0a56c', '#fff0d8', '#ff5f7e', 22); cyl(1.75, .3, (cx, -cz, .15), mat('#fff1e2', .8), .06, v=30); [ball(.09, cx + _m.cos(t * .42) * 1.78, .3, cz + _m.sin(t * .42) * 1.78, (PK, GO, BLU, '#ffffff')[t % 4], seg=6) for t in range(15)]
        elif k == 'fort' and c[1] > 2: 
            for x in (a[0] + .12, c[0] - .12):
                for z in (a[2] + .12, c[2] - .12): beam((x, 0, z), (x, 4.6, z), .1, GO, 8)
            box(a[0], 0, a[2], c[0], 2.3, c[2], '#7fc8f0', .08); box(a[0] - .04, 2.28, a[2] - .04, c[0] + .04, 2.4, c[2] + .04, '#ffffff', .03); [box(a[0] + .5 + q * 1.0, .5, z - .03, a[0] + 1.1 + q * 1.0, 1.5, z + .03, (PK, GO, MI)[q], .05) for q in range(3) for z in (a[2], c[2])]; cone(2.6, .1, 1.3, (cx, -cz, 5.2), mat(PK, .7), v=4, rot=(0, 0, _m.pi / 4)); ball(.16, cx, 5.95, cz, GO, seg=10)
        elif k == 'fort': box(a[0], 0, a[2], c[0], 1.2, c[2], GO, .08); [box(a[0] - .02, .35 + q * .4, a[2] + .3, a[0] + .05, .5 + q * .4, c[2] - .3, '#ffffff', .02) for q in (0, 1)]
    frames(['hos'], '#ffffff', .1, .06); skirt(['hos'], .3, '#ff9fbc', .02); caps(['rail', 'rwall'], '#ffffff')
    # đồ trên mái: cửa ba phòng thủ, khung nhà kính, chậu hoa, dây đèn, ăng-ten
    for x0, x1, z0, z1, h in ((-22.5, -22.3, -19, -17.2, 2.2), (22.3, 22.5, -18.9, -17.1, 2.3)): [box(x0 - .06, 3.5, z - .07, x1 + .06, 3.5 + h, z + .07, '#ffffff', .02) for z in (z0, z1)]; box(x0 - .06, 3.5 + h, z0 - .1, x1 + .06, 3.62 + h, z1 + .1, '#ffffff', .02)
    box(22.31, 5.9, -18.9, 22.49, 6.2, -17.1, '#8fd8cc', 0)
    for q in range(8): x = -31.6 + q * 1.325; beam((x, 6.1, -21.6), (x, 7.2, -18.1), .05, '#ffffff', 6); beam((x, 7.2, -18.1), (x, 6.1, -14.6), .05, '#ffffff', 6)
    beam((-31.6, 7.2, -18.1), (-22.3, 7.2, -18.1), .06, '#ffffff', 6)
    for q in range(6): x = -30 + q * 1.25; rod(.2, .32, x, 3.66, -21.15, ('#ff9f8a', GO, MI)[q % 3], 12); blob(.32, (x, 21.15, 4.08), ('#5fb85f', '#79cc6a')[q % 2], .15, 9, seed=q); ball(.09, x, 4.42, -21.1, (PK, '#ffffff', GO)[q % 3], seg=6)
    for z in (17.2, 21.0): [box(x, 3.5, z - .05, x + .12, 6.15, z + .05, '#e8784a', .01) for x in (20, 22.5, 25, 27.5, 30.08)]
    box(29.96, 3.52, 17.45, 30.0, 5.9, 20.75, '#ffd9a0', 0); cross_('x', -1, 29.96, 19.1, 4.8, .45); cross_('x', -1, 22.3, -15.8, 5.0, .4)
    for x, z in ((31.2, -14), (-31.4, 21.4)): beam((x, 3.5, z), (x, 8.6, z), .05, '#8a93b8', 8); [beam((x - .6 + q * .1, 7 + q * .5, z), (x + .6 - q * .1, 7 + q * .5, z), .025, '#8a93b8', 5) for q in range(3)]; lit(ball(.12, x, 8.7, z, '#ffffff', seg=8), '#ff6a7a', 1.8)
    [beam((x, 3.5, z), (x, 7.6, z), .05, '#ffffff', 8) for x, z in ((-16.9, -14.4), (10.1, -9.4), (-12.9, 9.4), (11.5, 14.4))]; bunting((-16.9, 7.5, -14.4), (10.1, 7.5, -9.4), 26, .8); bunting((-12.9, 7.5, 9.4), (11.5, 7.5, 14.4), 24, .8)
    # sân: gờ mái, chữ thập, bảng tên
    for (x0, x1), col in zip(COURT, (PK, MI)):
        X0, X1 = round(x0 * 2) / 2 if 0 else (-18 if x0 < 0 else 6.3), (-2.3 if x0 < 0 else 22)
        for z, s in ((-9.3, 1), (9.3, -1)): bx('z', s, z, X0, X1, 2.98, 3.5, .06, col, .02); bx('z', s, z, X0, X1, 0, .4, .05, col, .01)
        for x, s in ((X0, 1), (X1, -1)): bx('x', s, x, -9.3, 9.3, 2.98, 3.5, .06, col, .02); bx('x', s, x, -9.3, 9.3, 0, .4, .05, col, .01)
    box(-13.2, 3.5, -9.75, -8.4, 5.4, -9.55, '#ffffff', .05) if 0 else None
    sign('GAU', 'z', 1, -9.62, -10.9, 4.95, 5.2, 1.3); [beam((x, 3.5, -9.7), (x, 4.4, -9.7), .06, '#8a93b8') for x in (-13, -8.8)]; sign('GAU', 'x', 1, -32, 0, 4.4, 5.4, 1.35) if 0 else None; sign('GAU', 'x', 1, -32, 0, 2.05, 5.0, 1.25); sign('GAU', 'x', -1, 22, 3.6 - 6, 2.72 + .02, .01, .01) if 0 else None
    for k, ax, s, C0, u in (('XQ', 'z', 1, -12.9, -4.1), ('MO', 'z', 1, -12.9, 9.9), ('THUOC', 'z', -1, 12.9, -22.7), ('KHOG', 'z', -1, 12.9, 10.7), ('CHOI', 'z', -1, 12.9, -18.6), ('CHOI', 'z', -1, 12.9, -11)): sign(k, ax, s, C0, u, 2.84, 1.9, .46)
    cross_('z', 1, -9.3, -13, 2.2, .42); cross_('z', -1, 9.3, -10, 2.0, .42); cross_('z', 1, -9.3, 14.8, 2.2, .42); cross_('x', -1, 22, .0, 2.0, .42); cross_('x', 1, 6.3, 1.4, 2.0, .42)
    # tranh, đèn phòng, gấu bệnh nhân ngồi dọc hành lang
    for x, z in [(l[0], l[2]) for l in LAMPS if l[1] < 3]: lit(rod(.42, .06, x, 3.17, z, '#ffffff', 20), '#fff6e0', 1.5); rod(.47, .05, x, 3.185, z, '#ffffff', 20)
    for x, y, z in ((27, 6.17, -18), (25.4, 5.97, 19.1)): lit(rod(.4, .06, x, y, z, '#ffffff', 20), '#fff6e0', 1.5)
    for x, z, yaw, q in ((-26.4, -12.6, 1.57, 0), (3.0 - 6, -12.6, 1.57, 1), (15.4, -12.6, 1.57, 2), (-25.6 - 1, 12.55, -1.57, 3), (6, 12.55, -1.57, 4), (22.7, -7.4, 0, 0), (-18.7, 6.6, 3.14, 2), (29.6, 12.55, -1.57, 1)): pass
    for ax, s, C0, u, q in (('z', 1, -22, -27.5, 0), ('z', 1, -22, -7, 1), ('z', 1, -22, 3, 2), ('z', 1, -22, 13, 3), ('z', 1, -22, 28, 4), ('z', -1, 22, -26.5, 2), ('z', -1, 22, -15, 0), ('z', -1, 22, -6.4, 1), ('z', -1, 22, 17, 4), ('x', -1, 32, -5, 1), ('x', -1, 32, 4, 0), *[('z', 1, -12.9, u, j % 5) for j, u in enumerate((-17, -8.6, -.6, 6, 14, 25.4))], *[('z', -1, 12.9, u, (j + 2) % 5) for j, u in enumerate((-28, -15.2, -6, 6, 18, 30))], ('x', 1, -21.3, 5, 3), ('x', 1, -21.3, -5, 1), ('x', -1, 25.3, 5, 4), ('x', -1, 25.3, -6, 2)):
        bx(ax, s, C0, u - .85, u + .85, 1.35, 2.65, .06, '#ffffff', .02); bx(ax, s, C0, u - .74, u + .74, 1.46, 2.54, .07, (PK, GO, MI, BLU, '#c9a0f0')[q], 0); X, Y, Z = at(ax, C0, s, u, 1.95, .08); sc = (1, 1, .3) if ax == 'z' else (.3, 1, 1); ball(.3, X, Y, Z, FUR[(q + 1) % 5], sc, 14)
        for e in (-1, 1): X, Y, Z = at(ax, C0, s, u + e * .22, 2.2, .08); ball(.12, X, Y, Z, FUR[(q + 1) % 5], sc, 10); X, Y, Z = at(ax, C0, s, u + e * .1, 2.0, .17); ball(.035, X, Y, Z, '#3a2438', seg=6)
        X, Y, Z = at(ax, C0, s, u, 1.88, .16); ball(.09, X, Y, Z, '#fff0dc', sc, 8)
    for x, z in ((-16.8, -9.0), (-3, 8.6), (21.2, -8.6), (7.4, -8.8)): blob(.42, (x, -z, .34), '#62bf64', .15, 10, seed=x); [ball(.07, x + math.cos(t) * .3, .62, z + math.sin(t) * .3, (PK, '#ffffff', GO)[t % 3], seg=6) for t in range(4)]
    bunting((-18, 3.9, -4), (-2.3, 3.9, -7), 14, .6); bunting((-18, 3.9, 6.6), (-2.3, 3.9, 7.4), 14, .6); bunting((6.3, 3.9, -6), (22, 3.9, -8), 14, .6); bunting((6.3, 3.9, 7), (22, 3.9, 5.4), 14, .6)
    # bóng bay trên mái, nhà và đồi phía xa
    for q, (x, z) in enumerate(((-13.4, -20), (-13, -19.4), (-12.6, -20.2), (16, 20.6), (16.5, 21), (15.6, 21.2), (6.8, 20), (7.2, 20.6))): ball(.36, x, 6.2 + .5 * (q % 3), z, (PK, GO, BLU, MI)[q % 4], (1, 1.2, 1), 12); beam((x, 5.8 + .5 * (q % 3), z), (x, 3.5, z), .012, '#ffffff', 4)
    for i in range(24): t = i * math.tau / 24; x, z = math.cos(t) * (46 + 5 * (i % 3)), math.sin(t) * (36 + 5 * (i % 3)); h = 7 + i * 5 % 4; (blob(3.6 + (i % 3) * .6, (x, -z, 5), ('#7fcf8a', '#94d89a', '#6fc08a')[i % 3], .15, 12, seed=i) if i % 2 else (box(x - 4, 0, z - 4, x + 4, h, z + 4, ('#ffd9e6', '#d4e8ff', '#fff0cc', '#d8f4e4')[i // 2 % 4], .1), hip(x - 4, z - 4, x + 4, z + 4, h, 2.8, ('#ff8fa8', '#6f9ad8', '#ffb35c')[i // 2 % 3], .5, False)))
    for i in range(14): t = i * math.tau / 14 + .2; ball(1, math.cos(t) * 90, -5, math.sin(t) * 82, ('#b8d8e8', '#c9c4ee', '#b4e0d0')[i % 3], (26, 14 + 4 * (i * 5 % 4), 20), 14)
W_ = '#fff0dc'; LAMPS = [(x, 2.95, z, e * 2.5, c) for x, z, e, c in [(-28, -17, 95, W_), (-20, -17.4, 90, '#e4f2ff'), (-14.6, -17.4, 90, '#e4f2ff'), (-7, -17.6, 95, '#e6dcff'), (.2, -17.6, 90, '#ffe6c4'), (5.6, -17.6, 90, '#ffe6c4'), (13, -17.6, 110, '#e0fff4'), (21.6, -17.6, 95, '#ffe6ee'), (28, -17.6, 95, '#ffe6ee'),
    (-29, 17.6, 85, '#eaffe6'), (-24, 16.4, 70, '#eaffe6'), (-17.8, 17.6, 90, '#fff0c0'), (-12.4, 17.6, 90, '#fff0c0'), (-4, 17.4, 95, '#e6f0ff'), (7, 17.6, 100, '#ffe2c4'), (17, 17.6, 105, '#ffe6ee'), (24.8, 17.4, 90, W_), (30.4, 17, 70, W_), (-28.6, -5, 85, W_), (-28.6, 4.6, 85, W_), (-23.6, 0, 80, W_), (28.8, -5, 85, '#e6f2ff'), (28.8, 4, 90, '#ffe6ee'), (2, -4.8, 95, '#efffe6'), (2, 4.6, 95, '#fff0c8')]
    + [(x, z, 62, W_) for z in (-11.25, 11.25) for x in (-28, -20, -12.4, -4.6, 3.2, 11, 18.6, 26.6)] + [(-19.7, -4.6, 60, W_), (-19.7, 4.6, 60, W_), (23.7, -4.6, 60, W_), (23.7, 4.6, 60, W_)]]
LAMPS += [(27, 5.9, -18, 170, '#e6fff6'), (25.4, 5.75, 19.1, 130, '#fff0dc')]
CAMS = (((-16.8, 1.6, 7.6), (-8, 2.4, -3)), ((-19.6, 1.6, -11.3), (0, 1.5, -11.3)), ((11.4, 1.6, 14), (3, 1.2, 21)), ((-19, 5.1, -9.9), (-30, 4.6, -20)), ((0, 44, 40), (0, 0, 2)), ((8.6, 5.3, 10.4), (-6, 4.4, 17)), ((12, 5.2, -11.4), (27, 4.8, -18.4)), ((14, 5.2, 11), (28, 4.8, 20)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#dcd8ff', .84); sun((math.radians(45), 0, math.radians(120)), 3.3, '#ffe6cc', .06); sun((math.radians(-48), 0, math.radians(120)), .4, '#bfb4ff', .6)