# Sân Ga Tàu Pum: nhà ga gạch đỏ buổi sáng, tàu đỏ và tàu xanh. level.py nạp tệp này khi SAN=ga
exec(open(os.path.join(HERE, 'more.py')).read()); exec(open(os.path.join(HERE, 'more2.py')).read())
TC = ('#e8504a', '#3f7fd8'); GO = '#ffd34d'; ST = '#5a6a98'; HOUSE[:] = ['#ffd9b0', '#bfe3e8', '#ffc4b8', '#e3d4fa', '#fff0c4', '#cdeabf', '#ffd2b4', '#c4dcfa']; T_ = lambda p: 0 if p[2] < 0 else 1
def nin(p): return abs(p[0]) < 20.72 and 15.78 < abs(p[2]) and p[1] < 3.95
def cin_(p): return 6.52 < abs(p[2]) < 9.08 and .7 < p[1] < 3.02
def ground():
    rect('y', 1, 0, -32, 32, -22, 22, 'cobble', '#e9dfe6', .9); P = lambda x0, z0, x1, z1, t='pave', c='#ffe2c0', y=.012: (g(x0, z0, x1, z1, t, c, y), g(-x1, -z1, -x0, -z0, t, c, y))
    P(-23.4, -10, 23.4, -5, 'road', '#e0cfc0', .014)
    for s in (-1, 1): g(min(s * 26, s * 32), -7, max(s * 26, s * 32), 7, 'pave', '#ffd9de' if s > 0 else '#d3e2ff', .013); g(min(s * 23.5, s * 26), -22, max(s * 23.5, s * 26), 22, 'pave', '#f3e3d6', .012)
def walls():
    for i, b in enumerate(BX):
        k = b['k']; z = b['a'][2]
        if k == 'plf': face(i, lambda n, p: ('wood' if abs(p[2]) > 15.8 and 0 else 'pave') if n == 'Y' else 'brick', lambda p: ('#fff0dc' if abs(p[2]) > 9 else '#ffe6d2') if p[1] > .43 else '#ffd0b8')
        elif k == 'ga': face(i, lambda n, p: 'siding' if nin(p) else 'brick', lambda p: ('#fff0d2', '#ffe3ea', '#dff0f2')[0 if abs(p[0]) < 6.9 else 1 if p[0] * (1 if p[2] > 0 else -1) > 0 else 2] if nin(p) else ('#ffab8f', '#ffc98a')[T_(p)])
        elif k == 'roof': face(i, lambda n, p: 'plaster', lambda p: '#fff6e6', 'yxXzZ')
        elif k == 'deck': face(i, 'wood', '#ffd9a8')
        elif k == 'stair': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', lambda p: '#f4eef4' if p[1] > .5 else '#d5dcf0')
        elif k == 'cfl': face(i, lambda n, p: 'wood' if n == 'Y' else 'plaster', lambda p: '#ffe0b8' if p[1] > .78 else ST, 'xXzZY')
        elif k == 'car3': face(i, lambda n, p: 'siding' if cin_(p) else 'plaster', lambda p: '#fff0d6' if cin_(p) else TC[T_(p)])
        elif k == 'croof2': face(i, 'plaster', lambda p: '#fff3e0' if p[1] < 3.05 else '#dfe6f7')
        elif k == 'stepb': face(i, 'wood', '#e8c08a')
        elif k == 'cbox': face(i, 'siding', ('#ffd166', '#8fd0a0')[T_((0, 0, z))])
        elif k == 'wait': face(i, 'siding', lambda p: '#e6f6f4' if 11.5 < abs(p[0]) < 17.9 and abs(p[2]) < 2.5 else '#7fd0c8')
        elif k == 'wroof': face(i, 'plaster', '#fff3e0')
def rail_(z):  # tà vẹt và hai thanh ray
    for q in range(64): x = -23.2 + q * .73; box(x, 0, z - 1.25, x + .28, .035, z + 1.25, '#a87850', 0) if abs(x) < 23.3 else None
    for e in (-.72, .72): box(-23.4, 0, z + e - .05, 23.4, .07, z + e + .05, '#c4cce0', 0)
def wheels(x0, x1, z, n):
    for q in range(n):
        x = x0 + (q + .5) * (x1 - x0) / n
        for s in (-1, 1): cyl(.34, .1, (x, -(z + s * 1.32), .34), mat('#4a4f70', .5), .02, rot=(math.pi / 2, 0, 0), v=16); cyl(.13, .12, (x, -(z + s * 1.34), .34), mat(GO, .5), 0, rot=(math.pi / 2, 0, 0), v=10)
def loco(a, c, m):  # đầu máy hơi nước mặt cười
    x0, _, z0 = a; x1, h, z1 = c; f = 1 if not m else -1; X = lambda t: (x0 if f > 0 else x1) + f * t; cz = (z0 + z1) / 2; col = (TC[0], '#e8883a')[m]; dk = ('#b8362f', '#2f5fb0')[m]; B = lambda t0, y0, za, t1, y1, zb, cc, bv=.05: box(min(X(t0), X(t1)), y0, za, max(X(t0), X(t1)), y1, zb, cc, bv); L = x1 - x0
    B(0, .35, z0 + .1, L - .3, .95, z1 - .1, '#4a4f70', .05); B(.05, .9, z0 + .05, 2.5, 3.0, z1 - .05, col, .1); B(-.05, 2.96, z0 - .1, 2.65, 3.2, z1 + .1, GO, .06); B(.5, 1.75, z0 + .02, 2.0, 2.6, z1 - .02, '#8cc6ee', .03); cyl(1.05, L - 3.4, (X(2.4 + (L - 3.4) / 2), -cz, 1.95), mat(col, .45), .08, rot=(0, math.pi / 2, 0), v=26)
    for t in (3.2, 4.6, 5.9): cyl(1.08, .1, (X(t), -cz, 1.95), mat(GO, .4), .02, rot=(0, math.pi / 2, 0), v=26)
    cyl(1.0, .14, (X(L - .95), -cz, 1.95), mat('#fff3e0', .6), .04, rot=(0, math.pi / 2, 0), v=26); T = L - .86
    for s in (-1, 1): ball(.15, X(T), 2.2, cz + s * .36, '#3a2438', (.5, 1.2, 1), 12); ball(.05, X(T + .06), 2.27, cz + s * .36 + .04, '#ffffff', seg=6); ball(.15, X(T - .02), 1.85, cz + s * .6, '#ffa8b8', (.35, .75, 1), 10); lit(ball(.14, X(L - .5), 1.05, cz + s * .8, '#ffffff', seg=10), '#ffe9a0', 1.6)
    beam((X(T + .04), 1.72, cz - .22), (X(T + .06), 1.6, cz), .045, '#3a2438', 6); beam((X(T + .06), 1.6, cz), (X(T + .04), 1.72, cz + .22), .045, '#3a2438', 6)
    cone(.26, .46, .9, (X(L - 2.1), -cz, 3.35), mat('#4a4f70', .5), v=16); rod(.5, .14, X(L - 2.1), 3.82, cz, GO, 16); ball(.34, X(L - 3.9), 3.0, cz, GO, (1, .9, 1), 14); [blob(r, (X(L - 2.1 - q * .7), -(cz + q * .15), 4.5 + q * .8), '#ffffff', .12, 12, seed=q) for q, r in enumerate((.42, .6, .85))]
    B(L - .6, .2, z0 + .25, L - .12, .8, z1 - .25, '#e8504a' if m else GO, .06)
    for q in range(4):
        x = X(1.1 + q * 1.5)
        for s in (-1, 1): cyl(.52, .14, (x, -(cz + s * 1.34), .52), mat('#4a4f70', .5), .03, rot=(math.pi / 2, 0, 0), v=20); cyl(.4, .16, (x, -(cz + s * 1.35), .52), mat(dk, .5), 0, rot=(math.pi / 2, 0, 0), v=18); cyl(.12, .2, (x, -(cz + s * 1.36), .52), mat(GO, .5), 0, rot=(math.pi / 2, 0, 0), v=10)
    for s in (-1, 1): beam((X(1.1), .52, cz + s * 1.47), (X(5.6), .52, cz + s * 1.47), .05, '#dfe6f7', 6)
def kiosk(a, c, i):
    x0, y0, z0 = a; x1, h, z1 = c; m = i % 4; col = ('#ff9fae', '#8fd8c8', '#ffd98a', '#a8c8f8')[m]; box(x0 + .04, y0, z0 + .04, x1 - .04, h - .1, z1 - .04, col, .05); box(x0, h - .14, z0, x1, h, z1, '#fff6ea', .04); box(x0 + .01, y0, z0 + .01, x1 - .01, y0 + .3, z1 - .01, '#8a5a4a', .02)
    for ax, s, C0, u0, u1 in (('z', -1, z0, x0, x1), ('z', 1, z1, x0, x1), ('x', -1, x0, z0, z1), ('x', 1, x1, z0, z1)):
        u = (u0 + u1) / 2; w = u1 - u0 - .7; bx(ax, s, C0, u - w / 2, u + w / 2, y0 + .95, y0 + 1.85, .02, '#6b4a5e', 0); [bx(ax, s, C0, u - w / 2 + .05, u + w / 2 - .05, y0 + .97 + j * .42, y0 + 1.0 + j * .42, .04, '#fff0d0', 0) for j in range(2)]
        for q in range(int(w / .24)): X, Y, Z = at(ax, C0, s, u - w / 2 + .14 + q * .24, y0 + 1.08 + .42 * (q % 2), .03); ball(.085, X, Y, Z, ('#ff6f6f', '#ffd34d', '#8fd05a', '#ff9f45', '#c58bff')[q % 5], (1, 1.2, .5) if ax == 'z' else (.5, 1.2, 1), 6)
        bx(ax, s, C0, u - w / 2 - .06, u + w / 2 + .06, y0 + .85, y0 + .95, .1, '#ffffff', .01)
def suit(a, c, i): stack(a, c, i)
def props():
    for i, b in enumerate(BX):
        a, c, k, m = b['a'], b['b'], b['k'], 1 if b.get('m') else 0; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
        if k == 'crate': crate(a, c, i // 2)
        elif k == 'bagg': stack(a, c, i // 2)
        elif k == 'bench': benchy(a, c, ('#e8705f', '#5b9bf0')[m])
        elif k == 'seat': box(a[0], a[1], a[2], c[0], a[1] + .4, c[2], '#38a9a8', .06); w = a[2] if a[2] > 0 else c[2]; e = .16 if a[2] > 0 else -.16; box(a[0], a[1], min(w, w + e), c[0], c[1], max(w, w + e), '#2f8f8c', .05)
        elif k == 'kiosk': kiosk(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'tree': tree(a, c, i // 2 * 2 + 1)
        elif k == 'board': board(a, c, m, ['XANH' if a[0] < 0 else 'DO', 'GA'])
        elif k == 'bar': box(a[0], a[1], a[2], c[0], c[1] - .06, c[2], '#c9794a', .04); box(a[0] - .06, c[1] - .08, a[2] - .06, c[0] + .06, c[1], c[2] + .06, '#fff1e2', .03); [box(a[0] + .3 + q * 1.1, c[1], cz - .03, a[0] + 1.1 + q * 1.1, c[1] + .5, cz + .03, '#bfe6f5', .01) for q in range(3)]; ball(.12, cx + 1.4, c[1] + .1, cz, GO, seg=10)
        elif k == 'brail':
            ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; L = c[ax] - a[ax]; M = (a[2 - ax] + c[2 - ax]) / 2; BB = lambda u0, u1, y0, y1, t: box(u0, y0, M - t, u1, y1, M + t, '#ffffff', .01) if ax == 0 else box(M - t, y0, u0, M + t, y1, u1, '#ffffff', .01); BB(a[ax], c[ax], c[1] - .1, c[1], .06); BB(a[ax], c[ax], a[1], a[1] + .08, .05); n = max(1, round(L / 1.1))
            for q in range(n + 1): u = a[ax] + .05 + q * (L - .1) / n; BB(u - .04, u + .04, a[1], c[1], .04)
            for q in range(n): u0, u1 = a[ax] + .05 + q * (L - .1) / n, a[ax] + .05 + (q + 1) * (L - .1) / n; P0 = lambda u, y: (u, y, M) if ax == 0 else (M, y, u); beam(P0(u0, a[1] + .05), P0(u1, c[1] - .06), .025, ('#ff8f7a', '#7fb0f0')[m], 5); beam(P0(u1, a[1] + .05), P0(u0, c[1] - .06), .025, ('#ff8f7a', '#7fb0f0')[m], 5)
        elif k == 'bpost': box(a[0] + .05, a[1], a[2] + .05, c[0] - .05, c[1], c[2] - .05, ST, .04); box(a[0], a[1], a[2], c[0], a[1] + .35, c[2], GO, .03)
        elif k == 'cbox': corners(a, c, '#ffffff'); wheels(a[0], c[0], cz, 4)
        elif k == 'loco2': loco(a, c, m)
        elif k == 'cfl' and c[0] - a[0] > 3: wheels(a[0], c[0], cz, 4)
        elif k == 'stop':
            for z in (a[2] + .5, c[2] - .5): beam((cx, 0, z), (cx, 1.25, z), .12, ST, 8); beam((cx + (.6 if a[0] < 0 else -.6) * -1, 0.05, z), (cx, 1.0, z), .08, ST, 6)
            box(a[0] + .2, .75, a[2], c[0] - .2, 1.3, c[2], '#fff3e0', .05); [box(a[0] + .18, .77, a[2] + .1 + q * .8, c[0] - .18, 1.28, a[2] + .5 + q * .8, '#e8504a', .02) for q in range(4)]
        elif k == 'hut':
            box(a[0], 0, a[2], c[0], c[1], c[2], ('#a8c8f8', '#ffb8b8')[m], .06); hip(a[0], a[2], c[0], c[2], c[1], 1.3, '#e8705f' if m else '#5f8fd0', .4, False)
            for ax, s, C0, u in (('x', -1, a[0], cz), ('x', 1, c[0], cz), ('z', -1, a[2], cx), ('z', 1, c[2], cx)): (door(ax, s, C0, u, ('#3f7fd8', '#e8504a')[m]) if ax == 'x' and abs(C0) > 23.5 else window(ax, s, C0, u, 1.9, 1.1, 1.1, '#ffffff', None, True, True))
    # tháp đồng hồ trên cầu vượt: bốn mặt đồng hồ, mái nhọn
    box(-1.9, 5.8, -1.7, 1.9, 8.3, 1.7, '#ffab8f', .06); box(-2.05, 5.7, -1.85, 2.05, 6.0, 1.85, '#fff6ea', .05); box(-2.05, 8.2, -1.85, 2.05, 8.5, 1.85, '#fff6ea', .05); hip(-1.9, -1.7, 1.9, 1.7, 8.5, 2.4, '#5f8fd0', .5); ball(.2, 0, 11.1, 0, GO, seg=12)
    for ax, s, C0 in (('x', -1, -1.9), ('x', 1, 1.9), ('z', -1, -1.7), ('z', 1, 1.7)):
        X, Y, Z = at(ax, C0, s, 0, 7.1, .02); R0 = (0, math.pi / 2, 0) if ax == 'x' else (math.pi / 2, 0, 0); cyl(.98, .1, (X, -Z, Y), mat(GO, .4), .03, rot=R0, v=28); X, Y, Z = at(ax, C0, s, 0, 7.1, .06); lit(cyl(.84, .08, (X, -Z, Y), mat('#fffbe9', .6), .01, rot=R0, v=28), '#fffbe9', .25)
        for q in range(12): t = q * math.tau / 12; X, Y, Z = at(ax, C0, s, math.cos(t) * .7, 7.1 + math.sin(t) * .7, .11); ball(.045, X, Y, Z, '#4a4f70', seg=6)
        beam(at(ax, C0, s, 0, 7.1, .13), at(ax, C0, s, .3 * s, 7.45, .13), .04, '#3a2438', 5); beam(at(ax, C0, s, 0, 7.1, .13), at(ax, C0, s, -.1 * s, 7.68, .13), .03, '#3a2438', 5)
    for q in range(-1, 2): silk(q * 1.1, 5.35, 0, '#ffe9a0', .16, 1.2)
    frames(['ga'], '#ffffff', .12, .07); skirt(['ga'], .95, '#e6b090'); frames(['wait'], '#ffffff')
    for z in (-7.8, 7.8): rail_(z)
    for s in (1, -1):
        m = 0 if s > 0 else 1; col = TC[m]
        # nhà ga: mái ngói lớn, đầu hồi, bảng tên, đồng hồ, đèn
        hip(-21, min(-22 * s, -15.5 * s), 21, max(-22 * s, -15.5 * s), 4.2, 2.6, ('#e8705f', '#5f8fd0')[m], .55, False); box(-3.6, 4.0, min(-15.9 * s, -15.3 * s), 3.6, 6.3, max(-15.9 * s, -15.3 * s), ('#ffab8f', '#ffc98a')[m], .05); box(-3.75, 6.2, min(-16 * s, -15.2 * s), 3.75, 6.45, max(-16 * s, -15.2 * s), '#ffffff', .05); sign('GA', 'z', s, -15.3 * s, 0, 5.2, 5.4, 1.35)
        sign('VE2', 'z', s, -15.5 * s, -2.3 * s, 3.38, 2.3, .6); sign('CHO', 'z', s, -15.5 * s, -17.4 * s, 3.38, 2.3, .6); sign('LY', 'z', s, -15.5 * s, 10.4 * s, 3.38, 2.3, .6); sign('LY', 'z', s, -22 * s, 14 * s, 2.5, 3.4, 1.1); sign('VE2', 'z', s, -22 * s, 1.2 * s, 2.75, 3.2, 1.0); sign('CHO', 'z', s, -22 * s, -14 * s, 2.6, 3.2, 1.0)
        sign('CHO', 'x', -s, -21 * s, -19.5 * s, 3.35, 2.4, .6); sign('LY', 'x', s, 21 * s, -18.3 * s, 3.35, 2.4, .6)
        for x in (-20, -14, -7.6, -5, 1.2, 6.8, 13.4, 19.8): lantern('z', s, -15.5 * s, x * s, 2.5)
        for x0, x1 in ((-12.6, -9.4), (2.4, 5.2), (15.4, 18.8)): awning('z', s, -15.5 * s, min(x0 * s, x1 * s), max(x0 * s, x1 * s), 3.15, col, .9, .35)
        for x, z in ((-17, -18.5), (-11, -18.5), (-3, -18.5), (3, -18.5), (11, -18.5), (17, -18.5)): lamp_in(x * s, z * s, 3.9, (GO, '#38a9a8')[m], .3)
        for x in (-19.6, 8.4, 19.6): window('z', s, -22 * s, x * s, 2.1, 1.1, 1.3, '#ffffff', None, True, True)
        # vạch an toàn, mũi tên trên sân ga
        box(-22, .44, min(-10.55 * s, -10.35 * s), 22, .452, max(-10.55 * s, -10.35 * s), GO, 0); box(-20, .44, min(-4.65 * s, -4.45 * s), 20, .452, max(-4.65 * s, -4.45 * s), GO, 0)
        # toa tàu: vạch trắng, khung cửa, gờ nóc
        for x in (-20, -10):
            for z, q in ((-9.2, -1), (-6.4, 1)):
                for u0, u1 in ((0, 1.2), (2.8, 6.2), (7.8, 9)): y = 1.42; bx('z', q * s, z * s, min((x + u0) * s, (x + u1) * s), max((x + u0) * s, (x + u1) * s), y - .12, y + .06, .02, '#fff3e0', 0)
                for u in (1.2, 2.8, 6.2, 7.8): bx('z', q * s, z * s, (x + u) * s - .06, (x + u) * s + .06, .8, 2.8, .05, GO, .01)
                bx('z', q * s, z * s, min(x * s, (x + 9) * s), max(x * s, (x + 9) * s), 2.86, 3.02, .06, GO, .01); bx('z', q * s, z * s, min((x + 2.8) * s, (x + 6.2) * s), max((x + 2.8) * s, (x + 6.2) * s), 1.64, 1.72, .05, '#fff3e0', 0); [bx('z', q * s, z * s, (x + u) * s - .04, (x + u) * s + .04, 1.7, 2.46, .03, '#fff3e0', 0) for u in (3.9, 5.1)]
            for u in (2, 7): lit(ball(.13, (x + u) * s, 2.94, -7.8 * s, '#ffffff', (1, .5, 1), 10), '#fff0c0', 1.4)
        # phòng đợi, cột đèn, cờ
        sign('CHO', 'x', -s, -18 * s, 0, 2.95 - .1, 2.6, .0 + .5) if 0 else None; hip(min(-18 * s, -11.4 * s), -2.6, max(-18 * s, -11.4 * s), 2.6, 3.2, 1.3, '#38a9a8', .35, False); sign('CHO', 'x', s, -11.4 * s, 0, 2.0, 3.0, 1.0); benchy([min(-16.6 * s, -13 * s), .44, min(-.5 * s, .1 * s)], [max(-16.6 * s, -13 * s), 1.3, max(-.5 * s, .1 * s)], '#ffb35c') if 0 else None
        lamp_in(-14.7 * s, 0, 3, GO, .28)
        for x, z in ((-23.4, 13.4), (-23.4, -13.6)): rod(.07, 3.8, x * s, 1.9, z * s, ST, 8); lit(ball(.24, x * s, 3.85, z * s, '#ffffff', seg=12), '#fff3c9', .8); cone(.34, .05, .2, (x * s, -z * s, 4.1), mat(ST, .6), v=12)
        bunting((-8 * s, 5.2 - .6, -13.9 * s), (-20.6 * s, 4.4, -15.4 * s), 12, .5); bunting((-5.6 * s, 4.5, -13.9 * s), (12.6 * s, 4.2, -15.4 * s), 16, .6); bunting((1.9 * s, 5.9, -1.7 * s), (14.7 * s, 4.4, -2.5 * s), 12, .7); bunting((-1.9 * s, 5.9, -1.7 * s), (-14.7 * s, 4.4, -2.5 * s), 12, .7)
        for z in (-20.6, 13, 20): greens(-31.7 * s, z * s, -31.7 * s, z * s, .3, .42, 1)
    for ax, c, s, a, b, h, col, n in FAC:
        L = b - a; k = max(2, int(L / 2.9)); sh = ('#6fa8dc', '#e8705f', '#6fbf8f', '#a583d6', '#f0a050')[n % 5]
        if ax == 'z' and abs(a) < 21.5 and abs(b) < 21.5: continue
        for i in range(k):
            u = a + (i + .5) * L / k
            if ax == 'z' and abs(u) < 21.6: continue
            if h - 1.4 > 4.2: window(ax, s, c, u, 4.75, 1.05, 1.35, '#ffffff', sh, (i + n) % 2 == 0, (i * 5 + n) % 4 == 0)
            if i == n % k: door(ax, s, c, u, sh)
            else: window(ax, s, c, u, 1.75, 1.15, 1.35, '#ffffff', sh, (i + n) % 3 != 0, (i + n) % 3 == 0)
    for i in range(30): t = i * math.tau / 30 + R.random() * .1; x, z = math.cos(t) * (47 + R.random() * 8), math.sin(t) * (37 + R.random() * 8); blob(3.4 + R.random() * 1.6, (x, -z, 4.4), ('#5fb85f', '#79cc6a', '#8fd87a')[i % 3], .15, 12, seed=i * 3)
    for i in range(16): t = i * math.tau / 16; ball(1, math.cos(t) * 86, -6, math.sin(t) * 78, ('#a8d8a0', '#bfe3b0', '#9ccf98')[i % 3], (24, 13 + 4 * (i * 5 % 4), 20), 14)
LAMPS = [(s * x, y, s * z, e, c) for s in (1, -1) for x, y, z, e, c in ((-17, 3.1, -18.5, 125, '#fff0dc'), (-11, 3.1, -18.5, 125, '#fff0dc'), (-3, 3.1, -18.5, 125, '#fff0dc'), (3, 3.1, -18.5, 125, '#fff0dc'), (11, 3.1, -18.5, 125, '#fff0dc'), (17, 3.1, -18.5, 125, '#fff0dc'), (-18, 2.6, -7.8, 38, '#fff0d8'), (-13, 2.6, -7.8, 38, '#fff0d8'), (-8, 2.6, -7.8, 38, '#fff0d8'), (-3, 2.6, -7.8, 38, '#fff0d8'), (-14.7, 2.4, 0, 60, '#ffe6c4'))]
CAMS = (((-10, 2, -11.4), (4, 2.6, -6)), ((-18.5, 2.4, -7.8), (-8, 2, -7.8)), ((-6.8, 5.2, -11), (3, 5, 2)), ((-5, 2, 4.4), (6, 3.4, -2)), ((0, 40, 40), (0, 0, 2)), ((-19, 2, -17), (-9, 1.7, -20)), ((-26, 1.6, 7), (-12, 2.4, 1)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#cfe0ff', .82); sun((math.radians(46), 0, math.radians(35)), 3.7, '#ffeccb', .06); sun((math.radians(-48), 0, math.radians(35)), .4, '#b4c4ff', .6)
