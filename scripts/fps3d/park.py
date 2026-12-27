# Sân Công Viên Đêm (zombie): hội chợ sáng đèn dưới trăng. level.py nạp tệp này khi SAN=vien
exec(open(os.path.join(HERE, 'more.py')).read())
NE = ('#ff6fae', '#ffd34d', '#5fe0ff', '#8dff9a', '#c58bff'); RE = '#f0485a'; PU = '#7a5fd8'
def tin(p): return within(p, -27.75, -11.25, -18.75, -6.25)
def back(p): return within(p, -27.75, -22.4, -18.75, -6.25)
def cin(p): return within(p, 20.25, 27.75, -18.75, -12.25) and p[1] < 2.75
def min_(p): return within(p, 11.25, 26.75, 6.25, 18.75)
def sin_(p): return within(p, -26.75, -15.25, 7.25, 16.75)
def ground():
    rect('y', 1, 0, -32, 32, -22, 22, 'grass', '#d8f2d0', .9); P = lambda *a, t='cobble', c='#ffd9ec', y=.012: g(*a, t, c, y)
    P(-11, -8.6, 14, 6); P(-32, -5.6, -11, 0.2); P(14, -8.6, 32, 5.8); P(-10.8, 6, 4.8, 12.2); P(4.8, 6, 10.8, 22, t='pave', c='#ffe0c4'); P(-14.8, 6, -10.8, 22, t='pave', c='#ffe0c4'); P(-10.8, -20, 14.4, -8.6, t='pave', c='#d9d2ff'); P(-10.8, 12.2, 4.8, 22, t='stone', c='#8fd8ff')
    P(-28, -19, -11, -6, t='wood', c='#ffdcb0', y=.02); P(-27.7, -18.7, -22.5, -6.3, t='wood', c='#d9c2ff', y=.026); P(20, -19, 28, -12, t='stone', c='#ffd9ea', y=.02); P(11, 6, 27, 19, t='pave', c='#c9d4ff', y=.02); P(-27, 7, -15, 17, t='pave', c='#ffe0ea', y=.02); P(-21.6, -.6, -17.4, 3.6, t='wood', c='#ffe0a8', y=.02); P(6, -20.6, 14, -18.4, t='wood', c='#ffd0a0', y=.03)
    for r, c in ((4.7, '#ffe08a'), (5.6, '#ff9fc8')):  # vòng gạch quanh vòng ngựa gỗ
        for q in range(26): t = q * math.tau / 26; x, z = math.cos(t) * r, math.sin(t) * r; g(x - .2, z - .2, x + .2, z + .2, 'plaster', c, .024)
    for x0, x1 in ((-10.5, 6),): [g(x0 + q * 1.0, -20.75, x0 + q * 1.0 + .5, -18.25, 'wood', '#b98a6a', .016) for q in range(16)]; [g(x0, z - .05, x1, z + .05, 'plaster', '#dfe6ff', .024) for z in (-20.2, -18.8)]
def walls():
    for i, b in enumerate(BX):
        k = b['k']
        if k == 'tent': face(i, 'siding', lambda p: ('#d9c2ff' if back(p) else '#ffe2b0') if tin(p) else RE)
        elif k == 'troof': face(i, 'plaster', lambda p: '#ffd9a0' if p[1] < 4.1 else '#ff8f9a')
        elif k == 'cast': face(i, lambda n, p: 'stone' if n == 'Y' else 'brick' if not cin(p) else 'siding', lambda p: '#ffe0ee' if p[1] > 2.9 else '#ffd3e6' if cin(p) else '#ffb3d4')
        elif k == 'mir': face(i, lambda n, p: 'siding' if min_(p) else 'plaster', lambda p: '#e6f2ff' if min_(p) else '#8f7cf0')
        elif k == 'mir2': face(i, 'siding', '#dcefff')
        elif k == 'roof': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', lambda p: '#d5ceff' if p[0] > 0 else '#ffd3e0')
        elif k == 'rail': face(i, 'plaster', '#b9a8ff')
        elif k == 'stair': face(i, lambda n, p: 'wood' if n == 'Y' or p[0] < 5 else 'brick', lambda p: '#ffd9a0' if p[0] < 5 else '#ffc4dc')
        elif k == 'ship': face(i, 'wood', lambda p: '#ffdca8' if p[1] > 2.3 else '#d98a5a')
        elif k == 'booth': face(i, 'siding', lambda p: '#ffd34d' if not within(p, -21.4, -17.6, -.4, 3.4) else '#fff0c0')
        elif k == 'shop': face(i, lambda n, p: 'plaster' if not sin_(p) else 'siding', lambda p: '#8ee0d2' if not sin_(p) else '#ffe3ef')
        elif k == 'car2': face(i, 'siding', lambda p: '#ff8f5a' if not within(p, 6, 13.8, -20.5, -18.5) else '#ffe9c4')
    edges(2.7, 'stone', '#a9a0ee')
def houses(): pass
def neon(p, q, col, r=.045, e=2.6): return lit(beam(p, q, r, '#ffffff', 6), col, e)
def outline(ax, s, c, u0, u1, y0, y1, col):  # viền đèn quanh một khung trên tường
    P = [at(ax, c, s, u, v, .07) for u, v in ((u0, y0), (u1, y0), (u1, y1), (u0, y1))]; [neon(P[q], P[(q + 1) % 4], col) for q in range(4)]
def bulbs(p, q, n, sag=.7, r=.085):  # dây đèn
    T = [(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n - sag * 4 * (t / n) * (1 - t / n), p[2] + (q[2] - p[2]) * t / n) for t in range(n + 1)]
    for t in range(n): beam(T[t], T[t + 1], .014, '#5a4a86', 4)
    for t in range(1, n): x, y, z = T[t]; lit(ball(r, x, y - .1, z, '#ffffff', seg=8), NE[t % 5], 2.6)
def post(x, z, col='#ffe7a8', h=3.5):
    rod(.16, .3, x, .15, z, PU, 10); rod(.06, h, x, h / 2, z, PU, 8); lit(ball(.27, x, h + .15, z, '#ffffff', seg=14), col, 2.4); cone(.3, .06, .2, (x, -z, h + .44), mat(PU, .6), v=12)
def balloon(x, y, z, col, r=.32): ball(r, x, y, z, col, (1, 1.18, 1), 14); beam((x, y - r, z), (x, y - r - .9, z), .01, '#ffffff', 4)
def horse(x, z, yaw, col, y=1.0):
    f = lambda a, b, h=0: (x + math.cos(yaw) * a - math.sin(yaw) * b, h, z + math.sin(yaw) * a + math.cos(yaw) * b)
    X, _, Z = f(0, 0); ball(.3, X, y, Z, '#ffffff', (1, .85, 1), 14); beam(f(-.25, 0, y), f(.25, 0, y + .02), .24, '#ffffff', 12); beam(f(.25, 0, y + .1), f(.48, 0, y + .5), .13, '#ffffff', 10); beam(f(.45, 0, y + .52), f(.74, 0, y + .4), .12, '#ffffff', 10); beam(f(.16, 0, y + .25), f(.38, 0, y + .66), .07, col, 8); beam(f(-.3, 0, y + .1), f(-.58, 0, y - .2), .08, col, 8)
    for a, b in ((.24, .13), (.24, -.13), (-.24, .13), (-.24, -.13)): beam(f(a, b, y - .1), f(a * 1.5, b, y - .55), .06, '#ffffff', 8)
    ball(.2, X, y + .2, Z, col, (1, .5, 1.1), 10); rod(.035, 2.6, X, y + .75, Z, '#ffd34d', 8)
def props():
    for i, b in enumerate(BX):
        a, c, k = b['a'], b['b'], b['k']; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
        if k == 'crate2': crate(a, c, i)
        elif k == 'bags': bags(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'fence': fencing(a, c)
        elif k == 'srail': slats(a, c, '#ffcf8a')
        elif k == 'merl':  # lỗ châu mai trên thành
            box(a[0], a[1] - .01, a[2], c[0], a[1] + .42, c[2], '#ffc4dc', .03); al = c[0] - a[0] > c[2] - a[2]; L = max(c[0] - a[0], c[2] - a[2]); n = max(1, round(L / .85))
            for q in range(n): u0, u1 = (q + .16) * L / n, (q + .84) * L / n; box(*((a[0] + u0, a[1] + .4, a[2] - .03, a[0] + u1, c[1], c[2] + .03) if al else (a[0] - .03, a[1] + .4, a[2] + u0, c[0] + .03, c[1], a[2] + u1)), '#ffe3ef', .04)
        elif k == 'tur':
            cylr = 1.22; rod(cylr, 4.6, cx, 2.3, cz, '#ffb3d4', 24, bev=.03); rod(cylr + .14, .3, cx, 4.6, cz, '#ffe3ef', 24, bev=.05); cone(1.6, .05, 2.6, (cx, -cz, 6.0), mat(PU, .7), v=24); lit(ball(.18, cx, 7.45, cz, '#ffffff', seg=12), '#ffd34d', 2.5); [lit(box(cx + math.cos(t) * 1.18 - .2, 2.6, cz + math.sin(t) * 1.18 - .2, cx + math.cos(t) * 1.18 + .2, 3.4, cz + math.sin(t) * 1.18 + .2, '#ffffff', .08), '#ffe08a', 1.6) for t in (.6, 2.2, 3.7, 5.3)]
        elif k == 'ring':
            n = 26; [box(cx + math.cos(t) * 1.5 - .19, 0, cz + math.sin(t) * 1.5 - .19, cx + math.cos(t) * 1.5 + .19, .42 + .004 * (q % 3), cz + math.sin(t) * 1.5 + .19, (RE, '#ffffff')[q % 2], .04, -t) for q in range(n) for t in [q * math.tau / n]]; rod(1.27, .38, cx, .19, cz, '#ffd98a', 26); ball(.3, cx + .7, .7, cz - .6, '#5fc8ff', seg=16); [ball(.31, cx + .7, .7, cz - .6, '#ffd34d', (1, .25, 1), 16)]
        elif k == 'mast':
            rod(.2, 7.4, cx, 3.7 + 2.0, cz, '#b9764a', 12); rod(.09, 5, cx, 6.6, cz, '#b9764a', 8, (0, math.pi / 2, math.pi / 2)); rod(.5, .4, cx, 8.2, cz, '#d98a5a', 14, bev=.05)
            me = bpy.data.meshes.new('sail'); n = 8; V = [(cx + .15 + math.sin(p * math.pi / n) * .7 * (.4 + .6 * math.sin(q * math.pi / n)), -(cz - 2.2 + 4.4 * q / n), 3.9 + 2.6 * p / n) for p in range(n + 1) for q in range(n + 1)]; me.from_pydata(V, [], [(p * (n + 1) + q, p * (n + 1) + q + 1, (p + 1) * (n + 1) + q + 1, (p + 1) * (n + 1) + q) for p in range(n) for q in range(n)]); me.shade_smooth()
            for col in ('#ffffff', RE): me.materials.append(mat(col, .8))
            for f in me.polygons: f.material_index = (f.index % n) // 2 % 2
            o = bpy.data.objects.new('sail', me); C.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .05; box(cx - .02, 8.6, cz - .1, cx + .02, 9.4, cz + 1.2, '#4a3f86', 0); ball(.2, cx, 9.0, cz + .55, '#ffffff', (.3, 1, 1), 10); [ball(.09, cx, 9.0 + .2, cz + .55 + q * .17, '#ffffff', (.4, 1, 1), 8) for q in (-1, 0, 1)]
        elif k == 'bar': box(a[0], 0, a[2], c[0], .92, c[2], '#ff9fc8', .06); box(a[0] - .06, .88, a[2] - .06, c[0] + .06, 1.0, c[2] + .06, '#ffffff', .03); [(rod(.17, .32, a[0] + .5 + q * .6, 1.16, cz, '#dff6ff', 14, bev=.04), ball(.13, a[0] + .5 + q * .6, 1.34, cz, NE[q % 5], seg=10)) for q in range(6)]
        elif k == 'loco':
            box(a[0], .3, a[2] + .1, a[0] + 1.2, 2.2, c[2] - .1, RE, .1); box(a[0] - .1, 2.12, a[2], a[0] + 1.35, 2.3, c[2], '#ffd34d', .05); loops(rod(.72, 1.9, a[0] + 2.0, 1.15, cz, '#4a90e8', 22, (0, math.pi / 2, 0))); rod(.76, .12, c[0] - .1, 1.15, cz, '#ffd34d', 22, (0, math.pi / 2, 0)); lit(ball(.2, c[0], 1.5, cz, '#ffffff', seg=12), '#fff0b0', 2.6); cone(.16, .3, .7, (a[0] + 2.5, -cz, 2.1), mat('#ffd34d', .5), v=16); [ball(.24 + .07 * q, a[0] + 2.4 - q * .35, 2.8 + q * .42, cz, '#dfe6ff', seg=12) for q in range(3)]
            [rod(.4, .16, x, .4, z, '#ffd34d', 18, (math.pi / 2, 0, 0), .03) for x in (a[0] + .6, a[0] + 1.6, a[0] + 2.5) for z in (a[2] + .1, c[2] - .1)]; ball(.1, c[0], 1.0, cz - .3, '#3a2438', seg=8); ball(.1, c[0], 1.0, cz + .3, '#3a2438', seg=8)
        elif k == 'cart':
            box(a[0], .45, a[2], c[0], 1.05, c[2], NE[i % 3], .08); L = c[0] - a[0] > c[2] - a[2]; [rod(.32, .1, x, .32, z, '#ffffff', 16, (math.pi / 2, 0, 0) if L else (0, math.pi / 2, 0)) for x, z in (((a[0] + .5, a[2]), (c[0] - .5, a[2]), (a[0] + .5, c[2]), (c[0] - .5, c[2])) if L else ((a[0], a[2] + .4), (c[0], a[2] + .4), (a[0], c[2] - .4), (c[0], c[2] - .4)))]; [rod(.035, 1.3, x, 1.65, z, '#ffffff', 6) for x in (a[0] + .1, c[0] - .1) for z in (a[2] + .1, c[2] - .1)]; n = 6; [box(*((a[0] - .1 + q * (c[0] - a[0] + .2) / n, 2.25, a[2] - .15, a[0] - .1 + (q + 1) * (c[0] - a[0] + .2) / n, 2.42, c[2] + .15) if L else (a[0] - .15, 2.25, a[2] - .1 + q * (c[2] - a[2] + .2) / n, c[0] + .15, 2.42, a[2] - .1 + (q + 1) * (c[2] - a[2] + .2) / n)), (RE, '#ffffff')[q % 2], .03) for q in range(n)]; [ball(.17, a[0] + (q + .5) * (c[0] - a[0]) / 4, 1.2, cz + .2 * (q % 2), NE[q % 5], seg=10) for q in range(4)]
        elif k == 'tree': cone(.36, .22, 3, (cx, -cz, 1.5), mat('#7a5a6a', .9), v=10); [blob(r, (cx + dx, -(cz + dz), y), col, .15, 12, seed=q + i) for q, (dx, y, dz, r, col) in enumerate(((0, 4.5, 0, 1.5, '#4fae8a'), (-1, 3.7, .3, 1.0, '#5fc096'), (1, 3.8, -.3, 1.05, '#459c80'), (.1, 3.6, 1, .95, '#5fc096')))]; [lit(ball(.09, cx + math.cos(t * 2.4) * (1.1 + .4 * (t % 3) / 2), 3.4 + t * .17, cz + math.sin(t * 2.4) * (1.1 + .4 * (t % 3) / 2), '#ffffff', seg=6), NE[t % 5], 2.4) for t in range(11)]
        elif k == 'wheel': box(a[0], 0, a[2], c[0], 1.2, c[2], PU, .08); box(a[0] - .04, 1.1, a[2] - .04, c[0] + .04, 1.24, c[2] + .04, '#ffd34d', .03); [neon((a[0] - .03, y, z), (c[0] + .03, y, z), NE[2]) for z in (a[2] - .05, c[2] + .05) for y in (.6,)]
    frames(['tent'], '#ffd34d'); frames(['cast'], '#ffffff'); frames(['mir'], '#5fe0ff'); frames(['booth', 'car2'], '#ffffff', .05, .03); frames(['shop'], '#ffffff'); caps(['rail'], '#ffffff'); skirt(['mir'], .35, '#5a4fc0'); skirt(['shop'], .4, '#ff8fb8'); skirt(['cast'], .35, '#e88fb8')
    # sọc trắng và mái vải rạp xiếc
    for b in BX:
        if b['k'] != 'tent': continue
        a, c = b['a'], b['b']; al = c[0] - a[0] > c[2] - a[2]; u0, u1 = (a[0], c[0]) if al else (a[2], c[2])
        for ax, s, cc, ok in ((('z', -1, a[2], a[2] < -18.9), ('z', 1, c[2], c[2] > -6.1)) if al else (('x', 1, c[0], c[0] > -11.1), ('x', -1, a[0], a[0] < -27.9))):
            if ok: [bx(ax, s, cc, max(u0, q * 1.4), min(u1, q * 1.4 + .7), a[1] + (.003 if a[1] else 0), c[1], .02, '#fff3e0', 0) for q in range(-24, 0) if min(u1, q * 1.4 + .7) - max(u0, q * 1.4) > .05]
    A = (-19.5, 9.6, -12.5); E = [(-28.5 + q * 18 / 18, -19.5) for q in range(18)] + [(-10.5, -19.5 + q * 14 / 14) for q in range(14)] + [(-10.5 - q, -5.5) for q in range(18)] + [(-28.5, -5.5 - q) for q in range(14)]; V, F, M = [], [], []; n = len(E)
    for j in range(6):
        t = (j / 5) ** .8; V += [(x + (A[0] - x) * t, -(z + (A[2] - z) * t), 4.25 + (A[1] - 4.25) * (t ** 1.35)) for x, z in E]
    for j in range(5): F += [(j * n + q, j * n + (q + 1) % n, (j + 1) * n + (q + 1) % n, (j + 1) * n + q) for q in range(n)]; M += [q % 2 for q in range(n)]
    me = bpy.data.meshes.new('mai'); me.from_pydata(V, [], F); [me.materials.append(mat(col, .85)) for col in (RE, '#fff3e0')]
    for f in me.polygons: f.material_index = M[f.index]
    me.validate(); o = bpy.data.objects.new('mai', me); C.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .06
    for q in range(n): x, z = E[q]; x2, z2 = E[(q + 1) % n]; box(min(x, x2) - .02, 3.86, min(z, z2) - .02, max(x, x2) + .02, 4.3, max(z, z2) + .02, ('#ffd34d', '#ffffff')[q % 2], .02); q % 2 or lit(ball(.09, x, 3.78, z, '#ffffff', seg=6), NE[q // 2 % 5], 2.6)
    rod(.06, 1.6, A[0], 10.2, A[2], '#ffd34d', 6); box(A[0], 10.4, A[2] - .03, A[0] + 1.4, 11, A[2] + .03, '#5fc8ff', 0)
    sign('XIEC', 'z', 1, -5.96, -16.8, 3.42, 3.6, 1.0, '#ffd34d'); sign('XIEC', 'x', 1, -10.96, -12.5, 3.38, 3.4, .9, '#ffd34d'); outline('z', 1, -5.94, -19.75, -16.85, .05, 2.9, NE[1]); outline('x', 1, -10.94, -13.95, -11.05, .05, 2.9, NE[1])
    [box(-22.2, 2.5, -13.5 + q * .35, -22.12, 3.9, -13.5 + q * .35 + .3, (RE, '#ff6f7e')[q % 2], .03) for q in range(6)]; bunting((-22, 3.9, -18), (-11.4, 3.9, -7), 16, .6); bunting((-22, 3.9, -7), (-11.4, 3.9, -18), 16, .6)
    for x, z in ((-19, -9), (-14, -16), (-19, -16), (-14.5, -8.6)): lamp_in(x, z, 4, '#ffd34d', .34)
    for z in (-15.6, -9.2): lamp_in(-25, z, 4, PU, .34)
    [ball(.22, x, .22, z, col, seg=12) for x, z, col in ((-15, -17.6, NE[0]), (-21.6, -17.8, NE[1]), (-12.2, -7, NE[2]))]
    # lâu đài
    sign('LAU', 'x', -1, 20, -16.6, 2.56 - .0, 2.4, .5) if 0 else sign('LAU', 'z', 1, -12, 21.6, 1.75, 2.1, .9); outline('z', 1, -11.98, 22.7, 25.3, .05, 2.5, NE[0]); outline('x', -1, 19.98, -17.7, -15.5, .05, 2.4, NE[0]); [bulbs((20.1, 3.95, z), (27.9, 3.95, z), 14, .0) for z in (-12.1, -18.9)]
    for x, z in ((20.15, -12.15), (20.15, -18.85), (27.85, -12.15)): rod(.05, 1.6, x, 4.4, z, '#ffffff', 6); box(x, 4.7, z - .02, x + .8, 5.15, z + .02, NE[0], 0)
    [lit(ball(.13, x, 1.9, z, '#ffffff', seg=8), '#ffb45a', 2.6) or box(x - .08, 1.5, z - .08, x + .08, 1.8, z + .08, '#8a5a3c', 0) for x, z in ((20.5, -14.6), (27.5, -17.8), (26.4, -12.5), (24.4, -18.5))]; lamp_in(24, -14, 2.7, NE[0], .3)
    # nhà gương: tấm gương sáng xếp dọc lối
    sign('GUONG', 'z', -1, 6, 17.4, 2.35 + .2, 3.2, .8, '#5fe0ff'); sign('GUONG', 'x', -1, 11, 8.6, 1.9, 2.4, 1, '#5fe0ff'); outline('z', -1, 5.98, 12.9, 15.1, .05, 2.6, NE[2]); outline('x', -1, 10.98, 10.3, 12.3, .05, 2.5, NE[2]); [neon((11 - .06, y, 6.2), (11 - .06, y, 18.8), NE[(3 + q) % 5]) for q, y in enumerate((3.05,))]; [neon((11.2, y, 5.94), (26.8, y, 5.94), NE[4]) for y in (3.05,)]
    def mirror(ax, s, c, u, w=.9): bx(ax, s, c, u - w / 2 - .07, u + w / 2 + .07, .35, 2.45, .05, '#ffd34d', .02); X = at(ax, c, s, u, 1.4, .055); q = (w, 1.96, .02) if ax == 'z' else (.02, 1.96, w); lit(box(X[0] - q[0] / 2, .42, X[2] - q[2] / 2, X[0] + q[0] / 2, 2.38, X[2] + q[2] / 2, '#ffffff', 0), '#a9e4ff', .55); [neon(at(ax, c, s, u - w * .3 + e * .16, .9 + e * .2, .075), at(ax, c, s, u - w * .3 + e * .16 + .3, 1.6 + e * .2, .075), '#ffffff', .012, 1.2) for e in (0, 1)]
    for ax, s, c, us in (('x', -1, 16.6, (10, 11.4, 12.8, 14.2)), ('x', 1, 16.85, (10, 11.4, 12.8, 14.2)), ('x', 1, 11.3, (7.6, 13.3)), ('z', -1, 18.7, (12.6, 14, 18, 19.6, 23.4, 25)), ('x', -1, 21.4, (12.9, 16.4, 17.6)), ('x', 1, 21.65, (16.6,)), ('z', -1, 12, (22.6, 24, 25.4)), ('x', -1, 26.7, (13.4, 11.2)), ('z', 1, 6.3, (18.6, 24.6, 25.8))): [mirror(ax, s, c, u) for u in us]
    for x, z in ((13.8, 9.6), (13.8, 16), (19.2, 14.6), (22.8, 9), (24.2, 15.4)): lamp_in(x, z, 3.2, '#5fe0ff')
    # tàu cướp biển trên hồ, thú nhún
    for s in (-1, 1): Z = 15.5 + s * 3.1; box(-5.5, 1.95, Z - .06, .5, 2.2, Z + .06, '#ffd34d', .03); box(-5.5, .9, Z - .05, .5, 1.1, Z + .05, '#8a5a3c', .02); [(rod(.26, .1, -4.4 + q * 1.5, 1.55, Z + s * .02, '#ffd34d', 16, (math.pi / 2, 0, 0)), lit(rod(.18, .12, -4.4 + q * 1.5, 1.55, Z + s * .03, '#ffffff', 14, (math.pi / 2, 0, 0)), '#ffe08a', 1.8)) for q in range(4)]
    cone(1.7, .15, 2.6, (-6.5, -15.5, 1.6), mat('#d98a5a', .8), v=4, rot=(0, -math.pi / 2, 0)) if 0 else None; ball(.75, -5.9, 2.9, 15.5, '#ffb04d', seg=18); [cone(.22, .02, .4, (-5.9, -(15.5 + q * .42), 3.55), mat('#ff9a3c', .8), v=10) for q in (-1, 1)]; [ball(.1, -6.55, 3.05, 15.5 + q * .28, '#3a2438', seg=8) for q in (-1, 1)]; ball(.1, -6.66, 2.8, 15.5, '#ff7f9f', seg=8); rod(.8, .1, -5.85, 3.42, 15.5, RE, 18)
    [neon((-5.4, 3.28, 15.5 + s * 3.0), (.3, 3.28, 15.5 + s * 3.0), NE[1], .035) for s in (-1, 1)]; [ball(.35 + .1 * (q % 3), x, -.12, z, '#ffffff', (1.4, .6, 1.2), 10) for q, (x, z) in enumerate(((-6.4, 12.6), (-7, 14.8), (-6.2, 18.4), (-2.6, 19.4), (-4.6, 11.7), (-.6, 11.6), (1.2, 18.8), (1.4, 12.4)))]; bulbs((-4.6, 7.6, 15.4), (.3, 3.4, 12.6), 10, .4); bulbs((-4.6, 7.6, 15.4), (.3, 3.4, 18.4), 10, .4)
    # quầy vé, tiệm kẹo
    sign('VE', 'x', 1, -17.4, 1.5, 2.95, 2.4, .7, RE); n = 9; [box(-21.8 + q * 4.6 / n, 2.58, -.8, -21.8 + (q + 1) * 4.6 / n, 2.72, 3.8, (RE, '#ffffff')[q % 2], .03) for q in range(n)]; outline('x', 1, -17.38, .5, 2.5, .05, 2.28, NE[1]); lamp_in(-19.5, 1.5, 2.4, RE)
    sign('KEO', 'z', -1, 7, -21, 2.72 - .02, 2.2, .55) if 0 else sign('KEO', 'x', 1, -15, 12.3, 2.6, 1.3, .55) if 0 else None; sign('KEO', 'z', -1, 7, -20.7, 1.85, 1.9, .9); sign('KEO', 'x', 1, -15, 8.0, 1.9, 1.5, .8); awning('z', -1, 7, -25.4, -21.6, 2.8, '#ff8fb8', .9, .35); awning('x', 1, -15, 8.8, 15.2, 2.8, '#ff8fb8', .9, .35); [neon((-27, 3.36, z), (-15, 3.36, z), NE[0]) for z in (6.93,)]; neon((-14.93, 3.36, 7), (-14.93, 3.36, 17), NE[0])
    for x, z, col in ((-27.6, 6.5, RE), (-14.3, 6.6, '#5fc8ff')): rod(.07, 2.6, x, 1.3, z, '#ffffff', 8); rod(.62, .16, x, 2.9, z, col, 22, (math.pi / 2, 0, 0), .05); [ball(.1, x + math.cos(t) * t * .085, 2.9 + math.sin(t) * t * .085, z - .09, '#ffffff', (1, 1, .4), 6) for t in [q * .55 for q in range(11)]]
    for x, z in ((-24, 10), (-18, 13), (-24, 14.6), (-17.6, 9)): lamp_in(x, z, 3, '#ff8fb8')
    # vòng ngựa gỗ
    rod(3.25, .4, 0, .2, 0, '#ff9fc8', 40, bev=.05); rod(3.28, .12, 0, .3, 0, '#ffd34d', 40); rod(.7, 3.7, 0, 2.2, 0, '#fff3e0', 20); [neon((math.cos(t) * .73, .45, math.sin(t) * .73), (math.cos(t) * .73, 3.7, math.sin(t) * .73), NE[q % 5], .035) for q in range(8) for t in [q * math.tau / 8]]
    for q in range(16): t0, t1 = q * math.tau / 16, (q + 1) * math.tau / 16; me = bpy.data.meshes.new('mv'); p = lambda t, r, y: (math.cos(t) * r, -math.sin(t) * r, y); me.from_pydata([p(t0, 3.7, 3.7), p(t1, 3.7, 3.7), p(t1, 2, 4.6), p(t0, 2, 4.6), (0, 0, 5.8), p(t0, 3.7, 3.35), p(t1, 3.7, 3.35)], [], [(0, 1, 2, 3), (3, 2, 4), (5, 6, 1, 0)]); me.materials.append(mat((RE, '#fff3e0')[q % 2], .8)); o = bpy.data.objects.new('mv', me); C.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .05; lit(ball(.1, math.cos(t0) * 3.74, 3.3, math.sin(t0) * 3.74, '#ffffff', seg=6), NE[q % 5], 2.8)
    lit(ball(.24, 0, 5.95, 0, '#ffffff', seg=12), '#ffd34d', 2.6); [horse(math.cos(t) * 2.35, math.sin(t) * 2.35, t + math.pi / 2, NE[q % 5], 1.05 + .18 * (q % 2)) for q in range(7) for t in [q * math.tau / 7]]
    # đu quay
    X, Y, Z = -3.5, 9, -17.5; R0 = 6; n = 12; T = [(X + math.cos(q * math.tau / n) * R0, Y + math.sin(q * math.tau / n) * R0) for q in range(n)]
    for s in (-1, 1):
        z = Z + s * 1.0; [neon((*T[q], z), (*T[(q + 1) % n], z), NE[q % 5], .09, 2.2) for q in range(n)]; [beam((X, Y, z), (*T[q], z), .05, '#ffffff') for q in range(n)]; [beam((X + e * 3, 1.2, Z + s * 1.7), (X, Y, Z + s * 1.5), .16, PU, 8) for e in (-1, 1)]; ball(.5, X, Y, Z + s * 1.5, '#ffd34d', (1, 1, .5), 16)
    beam((X, Y, Z - 1.6), (X, Y, Z + 1.6), .2, '#ffd34d', 12)
    for q in range(n): x, y = T[q]; col = NE[(q * 2) % 5]; beam((x, y, Z - 1), (x, y, Z + 1), .05, '#ffffff'); rod(.62, .5, x, y - .95, Z, col, 14, bev=.08); cone(.72, .1, .34, (x, -Z, y - .12), mat(col, .7), v=14); [rod(.03, .6, x + math.cos(t) * .5, y - .5, Z + math.sin(t) * .5, '#ffffff', 5) for t in (.8, 2.4, 3.9, 5.5)]
    # tàu hoả tí hon
    [rod(.36, .14, x, .36, z, '#ffd34d', 16, (math.pi / 2, 0, 0), .03) for x in (7.2, 9, 11, 12.8) for z in (-20.78, -18.22)]; box(5.9, 2.48, -20.85, 14.1, 2.6, -18.15, '#ffd34d', .04); [neon((6, .95, z), (14, .95, z), NE[1], .035) for z in (-20.74, -18.26)]; lamp_in(10, -19.5, 2.3, RE)
    # đèn đường, dây đèn, bóng bay
    PO = [(-10.2, -4.9), (-10.2, 5.2), (9.6, -8), (10.2, 4.8), (17.4, -2), (28.8, -7.4), (28.6, 4.4), (-23, -4.8), (-29.6, -2.4), (-29.8, 12), (-12.8, 10.4), (-8.6, 20.4), (5.4, 13.8), (9, 21), (29.4, 14), (17.6, -20.8), (4.4, -14.4), (-9.6, -13), (-29.8, -13), (30.6, -14)]
    [post(x, z) for x, z in PO]
    for p, q in (((-10.2, 3.9, -4.9), (0, 5.8, 0)), ((-10.2, 3.9, 5.2), (0, 5.8, 0)), ((9.6, 3.9, -8), (0, 5.8, 0)), ((10.2, 3.9, 4.8), (0, 5.8, 0)), ((-10.2, 3.9, -4.9), (-23, 3.9, -4.8)), ((10.2, 3.9, 4.8), (17.4, 3.9, -2)), ((17.4, 3.9, -2), (28.6, 3.9, 4.4)), ((17.4, 3.9, -2), (28.8, 3.9, -7.4)), ((-10.2, 3.9, 5.2), (-4.6, 6.8, 15.4)), ((5.4, 3.9, 13.8), (10.2, 3.9, 4.8))): bulbs(p, q, 14, 1.1)
    for x, z in ((-17.9, -1.1), (15.8, .7), (-26.8, 2.6), (6.2, -7.2)): [balloon(x + math.cos(q * 1.3) * .32, 2.9 + .28 * (q % 3), z + math.sin(q * 1.3) * .32, NE[q % 5], .25) for q in range(5)]
    # tường rào, cây tối, đồi, trăng sao
    for x0, z0, x1, z1 in ((-32.6, -22.6, 32.6, -21.95), (-32.6, 21.95, 32.6, 22.6), (-32.62, -22.62, -31.93, 22.62), (31.93, -22.62, 32.62, 22.62)): box(x0, 2.64, z0, x1, 2.88 + (.015 if x1 - x0 < 1 else 0), z1, '#ffd34d', .05)
    for s in (-1, 1): [lit(ball(.12, -31 + q * 3.1, 3.02, s * 22.25, '#ffffff', seg=6), NE[q % 5], 2.4) for q in range(21)]; [lit(ball(.12, s * 32.25, 3.02, -21 + q * 3, '#ffffff', seg=6), NE[q % 5], 2.4) for q in range(15)]
    for i in range(22): x = -33 + i * 3.1; [blob(1.8 + .7 * R.random(), (x, -s * (25 + R.random() * 2), 3 + R.random()), ('#5fa8b0', '#6fb8b8', '#5596b0')[i % 3], .15, 12, seed=i + s) for s in (-1, 1)]
    for i in range(15): z = -21 + i * 3; [blob(1.8 + .7 * R.random(), (s * (35 + R.random() * 2), -z, 3 + R.random()), ('#5fa8b0', '#6fb8b8', '#5596b0')[i % 3], .15, 12, seed=i * 3 + s) for s in (-1, 1)]
    for i in range(16): t = i * math.tau / 16; ball(1, math.cos(t) * 68, -4, math.sin(t) * 58, ('#7f86d8', '#8f8fe0', '#7480cc')[i % 3], (19, 9 + 3 * (i % 3), 16), 16)
    for i in range(16): t = i * math.tau / 16 + .1; x, z = math.cos(t) * 50, math.sin(t) * 42; h = 8 + (i * 5 % 4) * 2.6; box(x - 3, 0, z - 3, x + 3, h, z + 3, ('#8f86dc', '#a08ae0', '#7f8edc')[i % 3], .1); [lit(box(x + q * 1.7 - .45, y, z - 3.08, x + q * 1.7 + .45, y + 1, z + 3.08, '#ffffff', 0), '#ffe08a', 1.1) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 2) if (q + y + i) % 3]
LAMPS = [(x, 3.1, z, 150, '#ffd9a0') for x, z in ((-10.2, -4.9), (-10.2, 5.2), (9.6, -8), (10.2, 4.8), (17.4, -2), (28.8, -7.4), (28.6, 4.4), (-23, -4.8), (-29.6, -2.4), (-29.8, 12), (-12.8, 10.4), (-8.6, 20.4), (5.4, 13.8), (9, 21), (29.4, 14), (17.6, -20.8), (4.4, -14.4), (-9.6, -13), (-29.8, -13), (30.6, -14))]
LAMPS += [(x, y, z, 185, c) for x, y, z, c in ((-19, 3.3, -9, '#ffe0b0'), (-14, 3.3, -16, '#ffe0b0'), (-19, 3.3, -16, '#ffe0b0'), (-14.5, 3.3, -8.6, '#ffe0b0'), (-25, 3.3, -15.6, '#e6c8ff'), (-25, 3.3, -9.2, '#e6c8ff'))] + [(x, 2.4, z, 115, c) for x, z, c in ((13.8, 9.6, '#cfeaff'), (13.8, 16, '#cfeaff'), (19.2, 14.6, '#dcd0ff'), (22.8, 9, '#cfeaff'), (24.2, 15.4, '#ffd9ee'), (-24, 10, '#ffe0c8'), (-18, 13, '#ffe0c8'), (-24, 14.6, '#ffe0c8'), (-17.6, 9, '#ffe0c8'), (24, -14, '#ffd0e0'), (22, -17.4, '#ffd0e0'))] + [(-19.5, 1.7, 1.5, 55, '#ffe0a8'), (8, 1.6, -19.5, 40, '#ffe0a8'), (12, 1.6, -19.5, 40, '#ffe0a8'), (0, 3.0, 2.6, 90, '#ffc4e0'), (0, 3.0, -2.6, 90, '#ffc4e0'), (24, 5.2, -15.4, 130, '#ffc4dc'), (-2, 5.4, 15.5, 130, '#ffdca0'), (-3.5, 6, -15, 170, '#c4e8ff'), (19, 5.6, 11, 130, '#cfc4ff')]
CAMS = (((-11, 1.6, 2.6), (2, 3.4, -9)), ((9.5, 1.6, 1), (-2, 3.2, 12)), ((-13, 1.6, -9), (-20, 1.6, -13)), ((14, 1.6, 8), (18, 1.4, 16)), ((0, 40, 40), (0, 0, 2)), ((16, 1.6, -5), (25, 3, -14)), ((-9, 1.6, 4), (-20, 2, 8)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#9aa6ff', .78); sun((math.radians(48), math.radians(10), math.radians(-35)), 2.1, '#ccd6ff', .05); sun((math.radians(-48), 0, math.radians(-35)), .3, '#b0a4ff', .6)
