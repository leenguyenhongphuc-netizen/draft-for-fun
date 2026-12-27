# Sân Phố Đèn Lồng: phố cổ tường vàng lúc hoàng hôn. level.py nạp tệp này khi SAN=pho
exec(open(os.path.join(HERE, 'more.py')).read()); exec(open(os.path.join(HERE, 'more2.py')).read())
YEL = ['#ffdf94', '#ffd07a', '#fff0c8', '#ffc9a8', '#cfe6d0']; RO = ['#e8705f', '#d9604a', '#f08a5a']; SH = ['#3f8f74', '#8a4a2a', '#38808f', '#a8452f']; HOUSE[:] = YEL + ['#ffe9c0', '#ffd8a0', '#ffd4bc']; ROOF[:] = ['#e8705f', '#d9604a', '#e58055', '#cf5a48', '#f08a5a']
def tin(p): return 9.28 < abs(p[0]) < 18.72 and abs(p[2]) < 3.12 and p[1] < 2.95
def gin(p): return abs(p[0]) < 4.72 and abs(p[2]) < 3.42 and p[1] > 3.1
def ground():
    rect('y', 1, 0, -32, 32, -22, 22, 'cobble', '#ffe9d2', .9); P = lambda x0, z0, x1, z1, t='pave', c='#ffe2c0', y=.012: (g(x0, z0, x1, z1, t, c, y), g(-x1, -z1, -x0, -z0, t, c, y))
    P(-23, -8.5, -5, -3.4); P(-15.5, -14, -5, -8.5, 'stone', '#ffe6c9'); P(-12, -17.5, -8, -14); P(-17.5, 8.5, -5, 14, 'stone', '#ffdfc4'); P(-23, 3.4, -5, 8.5, c='#ffd8b4'); P(-9, -3.4, -5, 3.4, c='#ffd8b4'); P(-5, -12.2, 5, -9.2, 'stone', '#f3d2b4'); P(-17.5, 14, -14.5, 17.5, c='#ffd8b4'); g(-19, -3.4, -9, 3.4, 'wood', '#ffe0ba', .02); g(9, -3.4, 19, 3.4, 'wood', '#ffe0ba', .02)
    for s in (-1, 1): g(min(s * 26, s * 32), -7, max(s * 26, s * 32), 7, 'pave', '#ffc9ce' if s > 0 else '#c4dcff', .013)
    for q in range(16): P(-31.5 + q * 4, -19.9, -29.7 + q * 4, -19.6, 'stone', '#fff6e6', .016)
def walls():
    for i, b in enumerate(BX):
        k = b['k']; cx = (b['a'][0] + b['b'][0]); col = YEL[int(abs(cx * 3 + b['a'][2] * 7)) % 5]
        if k in ('nha', 'row', 'shoph'): face(i, lambda n, p: 'plaster', lambda p: col if p[1] > .1 else '#e9dccb', 'xXzZy')
        elif k == 'gac': face(i, lambda n, p: 'wood' if n == 'Y' else 'brick', lambda p: '#ffe0c0' if p[1] > 3.1 else '#ffb58c')
        elif k == 'gacw': face(i, lambda n, p: 'siding', lambda p: '#ffdca8' if gin(p) else '#d9543f')
        elif k == 'gacr': face(i, 'wood', '#ffd2a0', 'y')
        elif k == 'tea': face(i, lambda n, p: 'siding' if tin(p) else 'plaster', lambda p: '#ffe9c4' if tin(p) else '#ffd27a' if p[0] < 0 else '#ffbf8a')
        elif k == 'roof': face(i, lambda n, p: 'pave' if n == 'Y' else 'plaster', lambda p: '#ffe2c4' if p[1] > 3 else '#fff3dc')
        elif k == 'rail': face(i, 'plaster', '#ffe3a8')
        elif k == 'deck': face(i, 'wood', '#ffd2a0')
        elif k == 'broof2': face(i, 'wood', '#e8a878', 'yxXzZ')
        elif k == 'stair': face(i, lambda n, p: 'stone' if n == 'Y' else 'brick', lambda p: '#ffe9d2' if p[1] > .05 else '#ffcf9f')
        elif k == 'ring2': face(i, 'stone', '#ffe3c8')
_houses = houses
def houses(): _houses()
def shut(ax, s, c, u, v, w, h, sh, on):  # cửa sổ gỗ hai cánh mở, đèn trong nhà hắt ra
    bx(ax, s, c, u - w / 2, u + w / 2, v - h / 2, v + h / 2, .03, '#ffe08a' if on else '#7a5a4a', 0)
    if on: lit(bx(ax, s, c, u - w / 2 + .04, u + w / 2 - .04, v - h / 2 + .04, v + h / 2 - .04, .036, '#ffffff', 0), '#ffcf70', .9)
    for a, b, d, e in ((u - w / 2 - .08, u + w / 2 + .08, v + h / 2, v + h / 2 + .1), (u - w / 2 - .12, u + w / 2 + .12, v - h / 2 - .1, v - h / 2), (u - .03, u + .03, v - h / 2, v + h / 2), (u - w / 2, u + w / 2, v - .03, v + .03)): bx(ax, s, c, a, b, d, e, .08, '#8a4a2a', 0)
    for q in (-1, 1):
        a = u + q * (w / 2 + .24); bx(ax, s, c, a - .23, a + .23, v - h / 2, v + h / 2, .07, sh, .015); [bx(ax, s, c, a - .17, a + .17, v - h / 2 + .1 + j * (h - .1) / 4, v - h / 2 + .1 + j * (h - .1) / 4 + .06, .095, '#fff0d0' if j == 9 else sh, 0) for j in range(4)]
def bongo(ax, s, c, u, y, w, n=6):  # giàn hoa giấy
    for q in range(n): x, yy, z = at(ax, c, s, u + (q + .5 - n / 2) * w / n, y - .12 * (q % 3), .2); blob(.3 + .06 * (q % 2), (x, -z, yy), ('#ff5fa0', '#ff86b8', '#5fae5b')[q % 3], .14, 8, (1, 1, .8), seed=q + u)
def facade(ax, s, c, a, b, h, n):
    L = b - a; k = max(1, int(L / 2.9)); sh = SH[n % 4]; bx(ax, s, c, a, b, 0, .5, .05, '#b98a6a', 0); bx(ax, s, c, a, b, 3.15, 3.3, .09, '#fff0d0', 0); bx(ax, s, c, a, b, h - .22, h, .12, '#8a4a2a', 0)
    for i in range(k):
        u = a + (i + .5) * L / k; w = min(1.05, L / k - 1.1); 
        if w < .45: w = .5
        if L / k > 1.7: shut(ax, s, c, u, 4.35, w, 1.25, sh, (i + n) % 3 == 0)
        if (i + n) % 2 == 0 and L / k > 1.5: door(ax, s, c, u, sh, 1.1, 2.25); L / k > 2.4 and [silk(*at(ax, c, s, u + q * .85, 2.35, .24), LC[(n + i) % 6], .15) for q in (-1, 1)]
        elif L / k > 2: shut(ax, s, c, u, 1.75, w, 1.3, sh, (i + n) % 2 == 1)
    if L > 5: sign(('LUA', 'LONG', 'BAO', 'PHOCO', 'TRA')[n % 5], ax, s, c, a + L / 2, 3.0 + .72 - .12 * (n % 2) - .1, min(2.7, L * .5), .62) if k % 2 == 0 else None; awning(ax, s, c, a + .6, a + L / k - .1, 3.08, ('#e8604c', '#3f8f74', '#c2408a')[n % 3], .8, .35)
    if n % 3 == 1 and L > 3: bongo(ax, s, c, b - 1.1, 3.25, 1.9)
def da(x, z, s):  # cây đa cổ thụ, rễ rủ
    cone(.75, .52, 5.4, (x, -z, 3.4), mat('#8a6248', .95), v=14)
    for j in range(7): t = j * .9; beam((x + math.cos(t) * .5, .9, z + math.sin(t) * .5), (x + math.cos(t) * .3, 4.4, z + math.sin(t) * .3), .13, '#7a543c', 6)
    for j, (dx, y, dz, r) in enumerate(((0, 7.2, 0, 2.3), (-2.2, 6.5, .6, 1.7), (2.1, 6.6, -.7, 1.8), (.5, 6.3, 2.1, 1.6), (-.5, 6.4, -2.1, 1.6), (0, 8.5, 0, 1.5))): blob(r, (x + dx, -(z + dz), y), ('#5fae5b', '#74bf62', '#8fce70')[j % 3], .13, 15, seed=j + s * 4)
    for j in range(12): t = j * .53 + s; r = 1.5 + .7 * (j % 3); X, Z = x + math.cos(t) * r, z + math.sin(t) * r; beam((X, 6.2, Z), (X, 4.0 + .5 * (j % 3), Z), .025, '#8a6248', 4)
    for j in range(5): t = j * 1.257 + .4; silk(x + math.cos(t) * 1.9, 3.9 + .35 * (j % 2), z + math.sin(t) * 1.9, LC[j], .22); beam((x + math.cos(t) * 1.9, 4.1, z + math.sin(t) * 1.9), (x + math.cos(t) * 1.9, 6, z + math.sin(t) * 1.9), .012, '#6a3a20', 4)
def stall(a, c, i):  # sạp chợ: hoa quả và mái bạt
    box(a[0], 0, a[2], c[0], .82, c[2], '#b9764a', .03); box(a[0] - .04, .8, a[2] - .04, c[0] + .04, .9, c[2] + .04, '#8a5236', .02); al = c[0] - a[0] > c[2] - a[2]; r2 = random.Random(i)
    nx, nz = max(2, round((c[0] - a[0]) / .62)), max(2, round((c[2] - a[2]) / .62)); FR = ('#ff8a3c', '#ff5a5a', '#ffd34d', '#8fd05a', '#c2408a', '#ffb0c0')
    for q in range(nx):
        for j in range(nz):
            x, z = a[0] + (q + .5) * (c[0] - a[0]) / nx, a[2] + (j + .5) * (c[2] - a[2]) / nz; col = FR[(q * 2 + j + i) % 6]; box(x - .26, .88, z - .26, x + .26, 1.0, z + .26, '#e3b980', 0); [ball(.105, x + dx, 1.03, z + dz, col, seg=6) for dx, dz in ((-.12, -.12), (.12, -.1), (-.1, .13), (.13, .12))]
    for x in (a[0] + .06, c[0] - .06):
        for z in (a[2] + .06, c[2] - .06): beam((x, .8, z), (x, 3.0, z), .035, '#8a5236', 6)
    m = 6; col = ('#e8604c', '#38a9a8')[i // 2 % 2]
    for q in range(m): t0, t1 = q / m, (q + 1) / m; z0, z1 = a[2] - .3 + (c[2] - a[2] + .6) * t0, a[2] - .3 + (c[2] - a[2] + .6) * t1; xm = (a[0] + c[0]) / 2; cc = col if q % 2 else '#fff3dc'; [slab([(xm, 3.45, z0), (xm, 3.45, z1), (e, 2.95, z1), (e, 2.95, z0)], cc) for e in (a[0] - .35, c[0] + .35)]
    silk((a[0] + c[0]) / 2, 2.72, a[2] + .1, '#ffb52e', .17); silk((a[0] + c[0]) / 2, 2.72, c[2] - .1, '#ff5a4a', .17)
def slab(L, col): me = bpy.data.meshes.new('sl'); me.from_pydata([(x, -z, y) for x, y, z in L], [], [(0, 1, 2, 3)]); me.materials.append(mat(col, .8)); o = bpy.data.objects.new('sl', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03; return o
def props():
    n = 0
    for i, b in enumerate(BX):
        a, c, k, m = b['a'], b['b'], b['k'], 1 if b.get('m') else 0; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
        if k in ('nha', 'row', 'shoph') and a[1] == 0:
            for ax, s, C0, u0, u1 in faces(b): n += 1; facade(ax, s, C0, u0, u1, c[1], n)
            if k != 'row' : hip(a[0], a[2], c[0], c[2], c[1], min(2.6, min(c[0] - a[0], c[2] - a[2]) * .34 + .3), RO[(i // 2) % 3], tip=min(c[0] - a[0], c[2] - a[2]) > 3)
        elif k == 'crate': crate(a, c, i // 2)
        elif k == 'jar': jars(a, c, i // 2)
        elif k == 'stall': stall(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'brail': slats(a, c, '#d9543f', .34)
        elif k == 'tree': da(cx, cz, m) if a[1] > .5 else tree(a, c, i // 2 * 2 + 1)
        elif k == 'none': box(a[0], a[1], a[2], c[0], c[1], c[2], '#b8402f', .02)
        elif k == 'board': board(a, c, m, ['XANH' if a[0] < 0 else 'DO', 'PHOCO'])
        elif k == 'bar': table(a, c, '#d99a62', '#8a5236'); [(rod(.13, .05, a[0] + .5 + q * .75, c[1] + .03, cz, '#ffffff', 12), ball(.13, a[0] + .5 + q * .75, c[1] + .14, cz, ('#4f8f9a', '#e8604c', '#3f8f74', '#ffc24d')[q], (1, .85, 1), 10), beam((a[0] + .62 + q * .75, c[1] + .14, cz), (a[0] + .74 + q * .75, c[1] + .22, cz), .025, '#ffffff', 6)) for q in range(4)]
        elif k == 'drum':
            for z in (-.75, .75): box(-.75, 3.2, z - .1, .75, 3.5, z + .1, '#6a2a1c', .03)
            box(-.75, 3.2, -.85, -.6, 4.2, .85, '#6a2a1c', .03); box(.6, 3.2, -.85, .75, 4.2, .85, '#6a2a1c', .03); o = cyl(.78, 1.9, (0, 0, 4.18), mat('#d9382c', .5), .1, rot=(math.pi / 2, 0, 0), v=30)
            for s in (-1, 1): cyl(.79, .1, (0, s * .92, 4.18), mat('#ffcf5a', .4), .02, rot=(math.pi / 2, 0, 0), v=30); cyl(.7, .06, (0, s * .98, 4.18), mat('#fff0d0', .8), 0, rot=(math.pi / 2, 0, 0), v=30); cyl(.24, .03, (0, s * 1.02, 4.18), mat('#d9382c', .6), 0, rot=(math.pi / 2, 0, 0), v=20); [ball(.045, math.cos(t * .524) * .74, 4.18 + math.sin(t * .524) * .74, s * .985, '#ffcf5a', seg=6) for t in range(12)]
            [ball(.12, q * .4, 4.98, 0, '#ffcf5a', seg=8) for q in (-1, 0, 1)]
    # mái gác trống hai tầng và dãy nhà giữa, mái cầu
    hip(-5, -3.4, 5, 3.4, 6.5, 2.6, '#d9604a', .9); box(-1.6, 8.1, -1.2, 1.6, 9.3, 1.2, '#d9543f', .04); hip(-1.6, -1.2, 1.6, 1.2, 9.3, 1.2, '#e8705f', .7); ball(.3, 0, 10.75, 0, '#ffcf5a', seg=14)
    [lit(box(q * 1.0 - .3, 8.45, z - .03, q * 1.0 + .3, 9.0, z + .03, '#ffffff', 0), '#ffcf70', 1.2) for q in (-1, 0, 1) for z in (-1.22, 1.22)]
    caps(['rail'], '#b8402f'); frames(['tea'], '#8a4a2a'); skirt(['tea'], .35, '#b98a6a')
    for s in (1, -1):
        hip(min(-8 * s, 8 * s), min(-17.5 * s, -12.2 * s), max(-8 * s, 8 * s), max(-17.5 * s, -12.2 * s), 6.2, 2.1, '#e8705f'); hip(-5, min(-12.2 * s, -3.4 * s), 5, max(-12.2 * s, -3.4 * s), 6.2, 1.9, '#f08a5a', .4, False); hip(min(-9.2 * s, -5 * s), -1.9, max(-9.2 * s, -5 * s), 1.9, 5.9, 1.15, '#d9604a', .3)
        for x in (-5, 5):  # cổng vòm: khung gỗ, bảng tên, đèn hai bên
            X = x * s; q = 1 if X > 0 else -1; sign('PHOCO' if (x < 0) else 'LONG', 'x', q, X, -10.7 * s, 3.62, 2.5, .72)
            for z in (-12.16, -9.24): box(min(X, X + q * .14), 0, z * s - .14, max(X, X + q * .14), 3.05, z * s + .14, '#b8402f', .02); silk(X + q * .4, 2.45, z * s, '#ff5a4a', .22)
            box(min(X, X + q * .16), 2.95, -12.35 * s if s < 0 else -12.35 * s, max(X, X + q * .16), 3.18, -9.05 * s, '#b8402f', .02)
        for q in range(4): silk((-3.6 + q * 2.4) * s, 2.66, -10.7 * s, LC[(q * 2) % 6], .19)
        sign('TRONG', 'x', -s, -5 * s, 2.35 * s, 5.8, 1.9, .55); sign('TRONG', 'x', -s, -5 * s, 0, 2.5, 2.7, .8); door('x', -s, -5 * s, 2.2 * s, '#a8452f'); door('x', -s, -5 * s, -2.2 * s, '#a8452f')
        for z in (-2.6, 2.6): silk(-3.4 * s, 5.7, z * s, LC[1 if z > 0 else 0], .24); silk(3.4 * s, 5.7, z * s, LC[3], .24)
        for x in (-8.6, -7, -5.5): silk(x * s, 5.2, 0, LC[int(-x) % 6], .2)
        sign('TRA', 'z', -s, -3.4 * s, -12.7 * s, 2.72 + .02, 1.6, .42) if 0 else sign('TRA', 'x', s, -9 * s, 1.5 * s, 2.72, 1.7, .5); sign('TRA', 'x', -s, -19 * s, -2.4 * s, 2.3, 1.4, .5)
        awning('z', -s, -3.4 * s, min(-18 * s, -15.4 * s), max(-18 * s, -15.4 * s), 2.86, '#3f8f74', .9, .35); awning('z', s, 3.4 * s, min(-13 * s, -10.4 * s), max(-13 * s, -10.4 * s), 2.86, '#3f8f74', .9, .35)
        for x, z in ((-16.8, 0), (-14, -1.6), (-11.4, .6)): silk(x * s, 2.55, z * s, LC[int(abs(x)) % 6], .2)
        # dây đèn lồng bắc qua phố
        for q, (p0, p1, nn) in enumerate((((-15.5, 4.9, -9.4), (-5, 5.3, -7.4), 9), ((-15.5, 4.7, -13), (-8, 5.2, -14.6), 7), ((-17.5, 4.8, 9.2), (-5, 5.3, 6.4), 10), ((-23, 4.9, -10), (-32, 4.4, -6), 7), ((-23, 4.9, 10), (-32, 4.4, 6), 7), ((-17.5, 4.6, 15), (-14.5, 4.6, 15.6), 3), ((-12, 4.7, -17.2), (-10, 4.5, -22), 4), ((-23, 4.8, -9), (-23, 4.2, 9), 11), ((-8, 5, -13.4), (-15.5, 4.7, -11), 7))): garland((p0[0] * s, p0[1], p0[2] * s), (p1[0] * s, p1[1], p1[2] * s), nn, .5, .21, 1.5, q)
        for x, z in ((-31.6, 12), (-31.6, -12.6), (-31.6, 19.6)): greens(x * s, (z - .6) * s, x * s, (z - .6) * s, .3, .4, 1); blob(.42, (x * s, -z * s, .3), '#62bf64', .15, 10, seed=x + z)
        for x, z, h in ((-23.35, 12.4, 1.0), (-23.35, 13.4, .8), (-23.35, -14.2, .9), (-15.1, -9.4, .8)): pass
    for ax, c, s, a, b, h, col, q in FAC: facade(ax, s, c, a, b, min(h, 6.4), q + 2)
    for i in range(26): t = i * math.tau / 26; x, z = math.cos(t) * (48 + 5 * (i % 3)), math.sin(t) * (38 + 5 * (i % 3)); (blob(3.4 + (i % 3) * .6, (x, -z, 4.4), ('#7fbf6a', '#8fc870', '#6fb060')[i % 3], .15, 12, seed=i) if i % 2 else (box(x - 4, 0, z - 4, x + 4, 7.5 + i % 4, z + 4, YEL[i % 5], .1), hip(x - 4, z - 4, x + 4, z + 4, 7.5 + i % 4, 2.6, RO[i % 3], .6)))
    for i in range(14): t = i * math.tau / 14 + .2; ball(1, math.cos(t) * 92, -5, math.sin(t) * 84, ('#c9a0c8', '#b892c4', '#d9b0c4')[i % 3], (26, 16 + 5 * (i * 5 % 4), 20), 14)
LAMPS = [(s * x, y, s * z, e, c) for s in (1, -1) for x, y, z, e, c in ((-3.6, 2.4, -10.7, 60, '#ffdcb0'), (0, 2.4, -10.7, 60, '#ffdcb0'), (3.6, 2.4, -10.7, 60, '#ffdcb0'), (-3, 5.5, -2, 70, '#ffdcb0'), (-3, 5.5, 2, 70, '#ffdcb0'), (-7, 4.9, 0, 60, '#ffd0a0'), (-16.8, 2.4, 0, 60, '#ffd9a0'), (-14, 2.4, -1.8, 50, '#ffd9a0'), (-11.4, 2.4, .8, 55, '#ffd9a0'), (-10.5, 4.2, -8.4, 80, '#ffcb98'), (-11.5, 4.2, 7.8, 80, '#ffcb98'), (-9.9, 3.6, 8.8, 50, '#ffa0b0'), (-10.8, 3.8, -19.6, 70, '#ffd4a0'), (-4, 3.6, -18.6, 55, '#ffcb98'), (4, 3.6, -20.8, 55, '#ffcb98'), (-16, 3.8, 15.4, 55, '#ffcb98'), (-27, 4, -8, 70, '#ffd4a0'), (-27, 4, 8, 70, '#ffd4a0'), (-20, 3.8, -19.8, 60, '#ffcb98'), (-20, 3.8, 19.8, 60, '#ffcb98'))]
CAMS = (((-13, 1.6, -5.6), (-4, 3.2, -10)), ((-15.8, 1.6, 6), (-7, 3, 10)), ((-28, 1.6, 6), (-14, 3, -3)), ((-17, 4.8, 1.8), (0, 5, -1)), ((0, 40, 40), (0, 0, 2)), ((-12, 1.6, -20), (4, 2.4, -19)), ((-12, 1.6, 2.2), (-16, 1.4, -3)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#f2d8ea', .86); sun((math.radians(58), 0, math.radians(-48)), 3.3, '#ffdcae', .06); sun((math.radians(-50), 0, math.radians(-48)), .45, '#c9b0ff', .6)
