# Sân Đài Phát Sóng: nhà đài trên núi tuyết. level.py nạp tệp này khi SAN=dai
exec(open(os.path.join(HERE, 'more.py')).read())
SNOW = '#f4f8ff'; TE = '#38a9a8'; CO = '#ff7d6e'; NAVY = '#4a5a9a'
def hin(p): return abs(p[0]) < 8.62 and abs(p[2]) < 6.62
def stu(p): return abs(p[0]) < 2.72 and abs(p[2]) < 2.32
def mac(p): return 12.88 < abs(p[0]) < 22.62 and 9.38 < abs(p[2]) < 18.12 and p[0] * p[2] > 0
def ground():
    rect('y', 1, 0, -32, 32, -22, 22, 'plaster', SNOW, .9)
    P = lambda x0, z0, x1, z1, t='cobble', c='#e4ecff', y=.012: (g(x0, z0, x1, z1, t, c, y), g(-x1, -z1, -x0, -z0, t, c, y))
    P(-22, -7.4, -9, 7.4, 'stone', '#dbe5ff'); P(-12.4, -21, -9.1, -7.4, 'stone', '#dbe5ff'); P(-9.1, -19.4, 9.6, -9, 'stone', '#dbe5ff'); P(-9.1, -9, 9.6, -7, 'cobble', '#cfd8f4', .014); P(-24.6, 8, -9.6, 21, 'road', '#e6ecff', .016); P(-26, -21.4, -22, 21.4, 'cobble', '#dfe6fb')
    g(-9, -7, 9, 7, 'wood', '#ffeedd', .02); g(-3, -2.6, 3, 2.6, 'pave', '#d9c8f7', .026); P(-23, -18.5, -12.5, -9, 'stone', '#dfe6f7', .02)
    for s in (-1, 1): g(min(s * 26, s * 32), -7, max(s * 26, s * 32), 7, 'pave', '#ffd9de' if s > 0 else '#d3e2ff', .013)
    for s in (-1, 1):  # vạch vàng ở bãi chảo, mũi tên chỉ lối
        for i in range(6): x = s * (12.4 + i * 2); g(min(x, x + s * 1.1), s * -20.3 - .08, max(x, x + s * 1.1), s * -20.3 + .08, 'plaster', '#ffd34d', .02)
        for i in range(5): x = s * (11 + i * 2.2); g(min(x, x + s), -.08, max(x, x + s), .08, 'plaster', '#ffffff', .02)
def walls():
    for i, b in enumerate(BX):
        k = b['k']; m = 1 if b.get('m') else 0
        if k == 'hall': face(i, lambda n, p: 'siding' if hin(p) else 'plaster', lambda p: '#d6f1ec' if hin(p) else '#fff6ea')
        elif k == 'studio': face(i, 'siding', lambda p: '#b9a3f2' if stu(p) else '#ffe0c4')
        elif k == 'mach': face(i, lambda n, p: 'siding' if mac(p) else 'brick', lambda p: '#e3ecff' if mac(p) else ('#8fb4ea', '#ff9d92')[0 if p[0] < 0 else 1])
        elif k == 'roof': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', lambda p: '#dfe8ff' if p[1] > 3.5 else '#fffaf2')
        elif k == 'rail': face(i, 'plaster', lambda p: '#fff6ea' if abs(p[0]) < 9.2 and abs(p[2]) < 7.2 else '#e3ecff')
        elif k == 'stair': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', '#e6edff')
        elif k == 'cbox': face(i, 'siding', ('#5fb8d8', '#ff9a7a', '#ffd166', '#8fd0a0')[(i // 2) % 4])
        elif k == 'tower': face(i, 'stone', '#ffd9c9')
    edges(2.7, 'stone', '#cfdaf5')
def houses(): pass
def cap(a, c, t=.05): blobcap = box(a[0] - .05, c[1] - .03, a[2] - .05, c[0] + .05, c[1] + t, c[2] + .05, '#ffffff', .05); return blobcap
def pine_(x, z, h, s=0, w=.36):  # w: tán dưới cùng rộng mấy phần chiều cao; cây trong sân thon để khớp khối chặn người
    cone(.26 * h / 4, .2 * h / 4, h * .3, (x, -z, h * .15), mat('#8a5a3c', .9), v=8)
    for q in range(4): r = h * (w - w * .208 * q); y = h * (.34 + .18 * q); cone(r, r * .16, h * .3, (x, -z, y), mat(('#2f8f7a', '#38a288', '#46b496', '#58c4a4')[q], .9), v=12); cone(r * .74, r * .1, h * .2, (x, -z, y + h * .075), mat('#ffffff', .9), v=12)
def dish(x, y, z, r, yaw, tilt, col='#ffffff'):
    me = bpy.data.meshes.new('ch'); V, F = [], []; n, k = 28, 6
    for j in range(k + 1):
        q = r * j / k
        for i in range(n): t = i * math.tau / n; V.append((q * q / (r * 2.6), q * math.cos(t), q * math.sin(t)))
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)]; M = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Rotation(-tilt, 4, 'Y'); me.from_pydata([M @ Vector(v) for v in V], [], F); me.shade_smooth(); me.materials.append(mat(col, .6)); o = bpy.data.objects.new('ch', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .07
    W = lambda v: (lambda w: (w.x, w.z, -w.y))(M @ Vector(v)); tip = W((r * .78, 0, 0)); e = r / 2.6
    for t in (.5, 2.6, 4.7): beam(W((e, r * .97 * math.cos(t), r * .97 * math.sin(t))), tip, .035, '#8a93b8')
    ball(.2 * r / 2, *tip, CO, seg=12); T = [W((e, r * math.cos(t * math.tau / 28), r * math.sin(t * math.tau / 28))) for t in range(28)]; [beam(T[j], T[(j + 1) % 28], .06, CO, 6) for j in range(28)]; beam(W((0, 0, 0)), W((-.5, 0, 0)), r * .16, '#8a93b8', 12); return W((-.45, 0, 0))
def gen(a, c, i):
    x0, _, z0 = a; x1, h, z1 = c; col = ('#ffc24d', '#6fc3d8')[i // 2 % 2]; box(x0 + .02, .1, z0 + .02, x1 - .02, h - .02, z1 - .02, col, .08); box(x0, 0, z0, x1, .16, z1, '#5a6288', .02); box(x0 + .1, h - .04, z0 + .1, x1 - .1, h + .02, z1 - .1, '#5a6288', .02)
    for s, z in ((-1, z0), (1, z1)):
        for q in range(4): box(x0 + .25, .4 + q * .2, z - .02, x0 + (x1 - x0) * .55, .5 + q * .2, z + .02, '#5a6288', 0)
        u = x0 + (x1 - x0) * .78; ball(.17, u, h * .62, z + s * .01, '#ffffff', (1, 1, .25), 14); beam((u, h * .62, z + s * .05), (u + .08, h * .62 + .09, z + s * .05), .018, '#ff5a6e', 5); [lit(ball(.05, u - .16 + q * .16, h * .34, z + s * .02, '#ffffff', seg=8), ('#7df09a', '#ffd34d', '#ff6f6f')[q], 1.6) for q in range(3)]
def rack(a, c, i):
    x0, _, z0 = a; x1, h, z1 = c; al = x1 - x0 > z1 - z0; L = max(x1 - x0, z1 - z0); n = max(2, round(L / .8)); box(x0 + .02, 0, z0 + .02, x1 - .02, h, z1 - .02, '#5b5f8f', .04); r2 = random.Random(i)
    for s in (-1, 1):
        for q in range(n):
            for j in range(int((h - .2) / .3)):
                u0 = (x0 if al else z0) + q * L / n + .07; u1 = u0 + L / n - .14; y = .14 + j * .3; cc = (z0 if s < 0 else z1) if al else (x0 if s < 0 else x1); bx('z' if al else 'x', s, cc, u0, u1, y, y + .22, .02, ('#7f86c0', '#6b72ac')[j % 2], 0)
                for e in range(3): X, Y, Z = at('z' if al else 'x', cc, s, u0 + .1 + e * .12, y + .11, .03); lit(ball(.026, X, Y, Z, '#ffffff', seg=6), r2.choice(('#6dffa0', '#6dffa0', '#ffd34d', '#5fc8ff', '#ff7a7a')), 2.2)
def van(a, c, m):
    x0, _, z0 = a; x1, h, z1 = c; f = -1 if not m else 1; X = lambda t: (x0 if f < 0 else x1) - f * t; B = lambda t0, y0, za, t1, y1, zb, col, bv=.05: box(min(X(t0), X(t1)), y0, za, max(X(t0), X(t1)), y1, zb, col, bv); c1 = ('#5b9bf0', '#ff7d8c')[m]
    B(1.4, .35, z0 + .02, 4.78, 2.42, z1 - .02, '#ffffff', .16); B(1.39, .34, z0 + .005, 4.79, .95, z1 - .005, c1, .08); B(1.39, 1.5, z0 + .01, 4.785, 1.72, z1 - .01, '#ffd34d', .03); B(.05, .35, z0 + .1, 1.6, 1.25, z1 - .1, c1, .16); B(.4, 1.1, z0 + .14, 1.6, 2.15, z1 - .14, c1, .2); B(.34, 1.28, z0 + .3, .5, 1.95, z1 - .3, '#8cc6ee', .04); B(-.02, .33, z0 + .15, .2, .5, z1 - .15, '#ffffff', .05)
    for z, s in ((z0, -1), (z1, 1)):
        B(.7, 1.3, z - s * .16, 1.35, 1.9, z - s * .1, '#8cc6ee', .03); ball(.11, X(.06), .75, z - s * .35, '#fff3b0', (.5, 1, 1), 10)
        for t in (.85, 3.9): rod(.36, .22, X(t), .36, z - s * .1, '#4a3f55', 18, (math.pi / 2, 0, 0), .05); rod(.19, .24, X(t), .36, z - s * .1, '#ffffff', 14, (math.pi / 2, 0, 0), .03)
        u = sorted((X(2.0), X(4.4))); sign('CHAO', 'z', s, z - s * .06, sum(u) / 2, 1.95 - .72, 1.0, .5) if 0 else None
        for q in range(3): r = .16 + q * .15; [beam((X(3.1) + math.cos(t) * r, 1.12 + math.sin(t) * r, z + s * .01), (X(3.1) + math.cos(t + .4) * r, 1.12 + math.sin(t + .4) * r, z + s * .01), .022, '#ffffff', 5) for t in (.55, .95, 1.35, 1.75, 2.15)]
        ball(.08, X(3.1), 1.1, z, '#ffffff', seg=8)
    rod(.1, .5, X(3.3), 2.6, (z0 + z1) / 2, '#8a93b8', 10); dish(X(3.3), 3.1, (z0 + z1) / 2, .85, 0 if m else math.pi, .7)
def snowman(x, z, k, y=0, sc='#ff6f91'):
    ball(.52 * k, x, y + .45 * k, z, '#ffffff', seg=18); ball(.38 * k, x, y + 1.08 * k, z, '#ffffff', seg=16); f = -1 if x > 0 else 1
    for q in (-1, 1): ball(.05 * k, x + f * .33 * k, y + 1.18 * k, z + q * .14 * k, '#3a2438', seg=8); ball(.17 * k, x, y + 1.42 * k, z + q * .24 * k, '#ffffff', (.6, 1, .8), 10); ball(.07 * k, x + f * .3 * k, y + 1.02 * k, z + q * .2 * k, '#ffb7c8', seg=8)
    ball(.12 * k, x + f * .37 * k, y + 1.05 * k, z, '#ff9fba', (.7, .8, 1.1), 12); [rod(.4 * k, .11 * k, x, y + .8 * k, z, sc, 16)]; [ball(.045 * k, x + f * .5 * k, y + (.35 + .2 * q) * k, z, '#5a4a6a', seg=8) for q in (0, 1)]
def props():
    for i, b in enumerate(BX):
        a, c, k, m = b['a'], b['b'], b['k'], 1 if b.get('m') else 0
        if k == 'crate': crate(a, c, i // 2); any(q['a'][1] == c[1] and q['a'][0] == a[0] and q['a'][2] == a[2] for q in BX) or cap(a, c)
        elif k == 'gen': gen(a, c, i)
        elif k == 'rack': rack(a, c, i)
        elif k == 'van': van(a, c, m)
        elif k == 'bags': bags(a, c, i); [blob(.3, (a[0] + .4 + q * .72, -(a[2] + c[2]) / 2, c[1] + .0), '#ffffff', .1, 8, (1.1, .9, .4), seed=q) for q in range(int((c[0] - a[0]) / .72))]
        elif k == 'planter': box(a[0], 0, a[2], c[0], .55, c[2], '#fff1e2', .05); box(a[0] - .02, .5, a[2] - .02, c[0] + .02, .6, c[2] + .02, TE, .02); n = 5; [blob(.4, (a[0] + (q + .5) * (c[0] - a[0]) / n, -(a[2] + c[2]) / 2, .72), ('#46b496', '#58c4a4')[q % 2], .14, 10, seed=q) for q in range(n)]; [blob(.32, (a[0] + (q + .5) * (c[0] - a[0]) / n, -(a[2] + c[2]) / 2, .92), '#ffffff', .1, 8, (1, 1, .4), seed=q) for q in range(n)]
        elif k == 'board': board(a, c, m, ['XANH' if a[0] < 0 else 'DO', 'CHAO', 'DAI']) if 0 else (box(a[0] + .1, 0, a[2], c[0] - .1, c[1], c[2], '#fff1e2', .05), [box(a[0], 0, z, c[0], c[1] + .02, z + .16, NAVY, .03) for z in (a[2] + .08, c[2] - .24)], [sign(('XANH' if a[0] < 0 else 'DO', 'DAI', 'XANH' if a[0] < 0 else 'DO')[q], 'x', s, (a[0] + .02 if s < 0 else c[0] - .02) - s * .02, a[2] + (q + .5) * (c[2] - a[2]) / 3, 1.42, 2.6, 1.3) for s in (-1, 1) for q in range(3)], cap(a, c, .1))
        elif k == 'tree': x, z = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2; pine_(x, z, 6, w=.2)
        elif k == 'snow': [blob(.62, (a[0] + .45 + q * .5, -(a[2] + c[2]) / 2, .28), '#ffffff', .12, 12, (1, .85, .8), seed=q) for q in range(4)]; snowman((a[0] + c[0]) / 2, (a[2] + c[2]) / 2, .85, .28, ('#5b9bf0', '#ff7d8c')[m])
        elif k == 'cbox': corners(a, c, '#ffffff'); cap(a, c)
        elif k == 'sofa': box(a[0], 0, a[2], c[0], .45, c[2], CO, .1); w = a[0] if a[0] > 0 else c[0]; box(*((c[0] - .28, .1, a[2], c[0], .95, c[2]) if a[0] > 0 else (a[0], .1, a[2], a[0] + .28, .95, c[2])), CO, .1); [box(a[0], .1, z, c[0], .68, z + .22, '#ff9a8a', .08) for z in (a[2], c[2] - .22)]; [ball(.2, (a[0] + c[0]) / 2, .58, z, col, (.6, 1, 1), 10) for z, col in ((a[2] + .5, '#ffd34d'), (c[2] - .5, '#8fd0ff'))]
        elif k == 'ac': box(a[0], a[1] + .1, a[2], c[0], c[1], c[2], '#dfe6f7', .06); [rod(.42, .06, a[0] + .6 + q * 1.0, c[1] + .01, (a[2] + c[2]) / 2, '#5a6288', 18) for q in (0, 1)]; [box(a[0] + .15, a[1] + .3 + q * .2, z - .015, c[0] - .15, a[1] + .38 + q * .2, z + .015, '#8a93b8', 0) for q in range(4) for z in (a[2], c[2])]
        elif k == 'dish':
            cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2; box(a[0], 0, a[2], c[0], .5, c[2], '#8a93b8', .06); box(a[0] + .12, .5, a[2] + .12, c[0] - .12, 2.05, c[2] - .12, '#fff6ea', .1); box(a[0] + .04, 2.0, a[2] + .04, c[0] - .04, 2.2, c[2] - .04, ('#5b9bf0', '#ff7d8c')[m], .05); [box(a[0] + .3, .6 + q * .28, z - .01, c[0] - .3, .74 + q * .28, z + .01, '#c7d2f0', 0) for q in range(4) for z in (a[2] + .12, c[2] - .12)]
            rod(.42, 1.5, cx, 2.9, cz, '#8a93b8', 16, bev=.04); back = dish(cx, 4.7, cz, 3.0, (-.55 if m else math.pi - .55), .75); beam((cx, 3.5, cz), back, .22, '#8a93b8', 10); beam((cx - .4, 3.2, cz), back, .08, CO)
        elif k == 'desk':
            box(a[0], 0, a[2], c[0], .92, c[2], '#6a5fb8', .08); box(a[0] - .06, .9, a[2] - .06, c[0] + .06, 1.0, c[2] + .06, '#fff6ea', .03)
            for s in (-1, 1): rod(.09, .03, s * .5, 1.02, s * .1, '#4a3f55', 12); beam((s * .5, 1.02, s * .1), (s * .42, 1.32, s * .02), .018, '#4a3f55'); ball(.085, s * .4, 1.38, s * .0, '#ff6f91', seg=12); box(s * .15 - .2, 1.0, s * .3 - .02, s * .15 + .2, 1.3, s * .3 + .02, '#4a5a9a', .01); lit(box(s * .15 - .17, 1.03, s * .3 + s * .02, s * .15 + .17, 1.27, s * .3 + s * .03, '#ffffff', 0), '#8fe8ff', 1.2)
    frames(['hall', 'studio']); frames(['mach'], '#ffffff'); skirt(['hall'], .42, TE); skirt(['mach'], .3, '#5a6288'); skirt(['studio'], .3, '#8c6fd1'); caps(['rail'])
    # tháp phát sóng đỏ trắng trên mái
    H, Y0 = 17, 5.2; W = lambda t: 1.15 * (1 - t) + .12 * t
    for j in range(10):
        t0, t1 = j / 10, (j + 1) / 10; col = ('#ff5f5a', '#ffffff')[j % 2]; A = [(q * W(t0), Y0 + H * t0, r * W(t0)) for q, r in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; D = [(q * W(t1), Y0 + H * t1, r * W(t1)) for q, r in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for q in range(4): beam(A[q], D[q], .09 - .04 * t0, col); beam(A[q], D[(q + 1) % 4], .04, col); beam(A[(q + 1) % 4], D[q], .04, col); beam(D[q], D[(q + 1) % 4], .05, col)
    beam((0, Y0 + H, 0), (0, Y0 + H + 3, 0), .06, '#ff5f5a'); lit(ball(.32, 0, Y0 + H + 3.1, 0, '#ffffff', seg=12), '#ff6a5a', 2.5)
    for y, t, r in ((9.5, .4, .8), (12.4, 2.4, .7), (12.8, 5.2, .6), (15.5, 3.8, .5)): dish(math.cos(t) * .9, y, math.sin(t) * .9, r, t, .1)
    box(-1.42, 5.1, -1.42, 1.42, 5.24, 1.42, '#ffffff', .03)
    for s in (1, -1):
        sign('DAI', 'x', -s, -9 * s, 0, 4.08, 5.6, 1.0); sign('DAI', 'z', -s, -7 * s, 5.2 * s, 4.12, 4.6, .9); sign('ONAIR', 'z', -s, -2.6 * s, -1.45 * s, 2.86, 2.1, .62, '#ff5f5a'); sign('THU', 'x', -s, -3 * s, 0, 2.86, 2.2, .6); sign('MAY', 'z', s, -9 * s, -19 * s if 0 else -18.3 * s, 2.45, 2.2, .8); sign('MAY', 'x', s, -12.5 * s, -16 * s, 2.3, 2.2, .8); sign('TRADAO', 'z', s, -6.6 * s, 0 * s, 1.9, 1.9, .95); sign('MEO', 'x', s, -8.6 * s, 5.2 * s, 1.9, 1.3, .7)
        for x, z in ((-5.8, 0), (-5.8, 4.8), (5.8, 4.8), (0, 4.8)): lamp_in(x * s, z * s, 3.4, CO if x else TE)
        lamp_in(1.3 * s, 1.4 * s, 3.4, '#8c6fd1'); [lamp_in(-x * s, -z * s, 3.2, '#ffc24d', .34) for x, z in ((15.6, 12), (20, 12), (15.6, 16), (20, 16))]
        for u in (-6.4, 1.4 - 4.0): lantern('x', -s, -9 * s, u * s, 2.4)
        lantern('z', -s, -7 * s, 2.8 * s, 2.4); lantern('z', -s, -7 * s, 5.8 * s, 2.4); window('x', -s, -9 * s, 5.6 * s, 1.8, 1.5, 1.2, '#ffffff', None, False, True); window('z', -s, -7 * s, 7.2 * s, 1.8, 1.4, 1.2, '#ffffff', None, False, True)
        for u in (-15.6,): window('x', s, -12.5 * s, u * s - s * 1.9 if 0 else -10.4 * s, 1.8, .9, 1.1, '#ffffff', None, False, True)
        awning('z', -s, -7 * s, min(3.0 * s, 5.6 * s), max(3.0 * s, 5.6 * s), 3.1, CO, .9, .35); awning('x', -s, -9 * s, min(-6 * s, -3.4 * s), max(-6 * s, -3.4 * s), 3.1, CO, .9, .35)
        # tấm tiêu âm và loa trong phòng thu, đĩa than trên tường nhà đài
        for q in range(4): bx('z', -s, 2.3 * s, (-2.2 + q * .62) * s - .26, (-2.2 + q * .62) * s + .26, .9, 2.4, .06, ('#ff9fbc', '#8fd0ff', '#ffd34d', '#b8f0c8')[q], .03) if not (-2.3 < (-(-2.2 + q * .62)) < -.6) else None
        box(2.25 * s - .22, 0, -1.95 * s - .22, 2.25 * s + .22, 1.5, -1.95 * s + .22, '#4a3f55', .04); [ball(r, 2.25 * s - s * .22, y, -1.95 * s, '#8a93b8', (.3, 1, 1), 14) for r, y in ((.16, .5), (.12, 1.05))]
        for q, col in enumerate(('#ff6f91', '#ffd34d', '#5fc8ff')): bx('z', s, -6.6 * s, (-5.2 + q * .8) * s - .3, (-5.2 + q * .8) * s + .3, 1.5, 2.1, .03, '#fff6ea', .01); x, y, z = at('z', -6.6 * s, s, (-5.2 + q * .8) * s, 1.8, .05); ball(.24, x, y, z, '#4a3f55', (1, 1, .12), 18); ball(.09, x, y, z + s * .02, col, (1, 1, .3), 10)
        # ống dẫn, cáp căng tháp, cột đèn, dây cờ
        for q in (-1, 1): beam((q * .4, 14, s * .4), (q * 8.6, 4.6, s * 6.6), .025, '#8a93b8', 5)
        for x, z in ((-23.8, 6.6), (-10.4, -8.2), (-10, 20.6)): rod(.07, 3.6, x * s, 1.8, z * s, NAVY, 8); ball(.24, x * s, 3.7, z * s, '#fff3c9', seg=12); cone(.34, .05, .2, (x * s, -z * s, 3.94), mat(NAVY, .6), v=12)
        bunting((-9 * s, 4.6, 5 * s), (-20.4 * s, 4.2, 9 * s), 16, .8); bunting((-9 * s, 4.6, -6 * s), (-13 * s, 4.4, -9.2 * s), 7, .4); bunting((-22.9 * s, 4.4, -9.2 * s), (-23.2 * s, 2.6, -4.4 * s), 8, .3)
        for x, z, r in ((-31.2, -19, 1.1), (-30.8, 19.6, 1.3), (-31.4, -8.5, .8), (-31.3, 9.5, .8), (-25, 21.2, .9), (-13.6, -21.4, .7), (12.4, -21.5, .8), (-23.9, 20.8, .6)): blob(r, (x * s, -z * s, .05), '#ffffff', .12, 14, (1.1, 1, .55), seed=x)
        snowman(-30.8 * s, 12.6 * s, .8, 0, '#8c6fd1')
    # tường rào phủ tuyết, thông, núi xa
    for x0, z0, x1, z1 in ((-32.6, -22.6, 32.6, -21.9), (-32.6, 21.9, 32.6, 22.6), (-32.62, -22.62, -31.88, 22.62), (31.88, -22.62, 32.62, 22.62)): box(x0, 2.6, z0, x1, 2.95 + (.02 if x1 - x0 < 1 else 0), z1, '#ffffff', .12)
    for i in range(26): x = -34 + i * 2.7; [pine_(x + R.uniform(-.8, .8), s * (26.5 + R.random() * 4), 5 + R.random() * 3.5) for s in (-1, 1)]
    for i in range(16): z = -22 + i * 2.8; [pine_(s * (36.5 + R.random() * 4), z + R.uniform(-.8, .8), 5 + R.random() * 3.5) for s in (-1, 1)]
    for i in range(20): t = i * math.tau / 20; ball(1, math.cos(t) * 62, -5, math.sin(t) * 54, ('#eaf1ff', '#f6f9ff')[i % 2], (17, 11 + 2 * (i % 3), 15), 16)
    for i in range(13): t = i * math.tau / 13 + .2; r = 96; h = 22 + 8 * ((i * 5) % 4); x, z = math.cos(t) * r, math.sin(t) * r; cone(30, 2.5, h, (x, -z, h / 2 - 4), mat(('#a9bdf0', '#9ab0ea', '#b9c9f5')[i % 3], .9), v=9, rot=(0, 0, i)); cone(30 * .42 + 1.6, 2.2, h * .42, (x, -z, h * .79 - 3.7), mat('#ffffff', .9), v=9, rot=(0, 0, i))
LAMPS = [(s * x, y, s * z, e * 1.45, '#ffe6c4') for s in (1, -1) for x, y, z, e in ((-5.8, 2.5, 0, 55), (-5.8, 2.5, 4.8, 50), (5.8, 2.5, 4.8, 50), (0, 2.5, 4.8, 45), (1.3, 2.5, 1.4, 38), (-15.6, 2.3, -12, 60), (-20, 2.3, -12, 60), (-15.6, 2.3, -16, 60), (-20, 2.3, -16, 60))]
CAMS = (((-28, 1.6, 2.5), (-4, 3, -1)), ((-10.4, 1.6, -19), (0, 2.6, -6)), ((-7.6, 1.6, 5.8), (2, 1.4, 3)), ((-15, 1.6, 20.5), (-18, 2.4, 10)), ((0, 40, 40), (0, 0, 2)), ((-21, 1.6, -11), (-14, 1, -16)), ((-8.2, 5.4, -6), (6, 5, 6)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#c3dbff', .78); sun((math.radians(50), math.radians(6), math.radians(-30)), 3.5, '#ffe9c8', .06); sun((math.radians(-48), 0, math.radians(-30)), .4, '#b0c4ff', .6)
