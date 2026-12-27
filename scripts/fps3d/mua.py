# Sân Ngã Tư Bốn Mùa (chế độ Sinh Tử): bốn khối nhà Xuân Hạ Thu Đông, đường rộng, nhìn mái nhà là biết mình ở góc nào. level.py nạp tệp này khi SAN=mua
exec(open(os.path.join(HERE, 'more.py')).read()); SOLID.update({'thung': 0, 'khoi': 1})
# mùa: tường, chân tường, cửa chớp, vỉa hè, bảng hiệu
MUA = [('#ffc4d6', '#ff9dbb', '#e0608a', '#ffd9e4', 'HOA'), ('#ffe08a', '#ffc24d', '#2f9fb0', '#fff0c0', 'KEM'), ('#ffb585', '#ef8a52', '#a8452f', '#ffd8bd', 'TRADAO'), ('#b9d9ff', '#8bb8f2', '#4a6fc4', '#dcebff', 'SACH')]
def mua(x, z): return (0 if x < 0 else 1) if z < 0 else (3 if x < 0 else 2)
KH = [b for b in BX if b['k'] == 'khoi']
def ground():
    W = '#fff8ea'; N = '#efeaf6'  # chỉ trải chỗ nhìn thấy, để dành ô sáng
    for z0, z1 in ((-22, -14.9), (-3.1, 3.1), (14.9, 22)): g(-25.4, z0, 25.4, z1, 'road', N)
    for z0, z1 in ((-14.9, -3.1), (3.1, 14.9)): [g(x0, z0, x1, z1, 'road', N) for x0, x1 in ((-25.4, -21.4), (-4.1, 4.1), (21.4, 25.4))]
    for s in (-1, 1):
        g(min(s * 25.4, s * 32), -22, max(s * 25.4, s * 32), 22, 'pave', '#ffc9ce' if s > 0 else '#c4dcff', .012); g(s * 25.4 - .1, -22, s * 25.4 + .1, 22, 'stone', '#ffffff', .016)
        for i in range(8): z = -3.3 + i * .9; g(min(s * 5.6, s * 7.6), z, max(s * 5.6, s * 7.6), z + .48, 'plaster', W, .014); g(min(s * 18.2, s * 20.2), z, max(s * 18.2, s * 20.2), z + .48, 'plaster', W, .014)
        for i in range(10): x = -4.4 + i * .92; g(x, min(s * 4.6, s * 6.6), x + .5, max(s * 4.6, s * 6.6), 'plaster', W, .014)
        for i in range(4): x = s * (9 + i * 2.4); g(min(x, x + s * 1.3), -.09, max(x, x + s * 1.3), .09, 'plaster', '#ffe08a', .014)
        for i in range(3): z = s * (8 + i * 2.4); g(-.09, min(z, z + s * 1.3), .09, max(z, z + s * 1.3), 'plaster', '#ffe08a', .014)
        for i in range(16): x = -23.6 + i * 3; g(x, s * 18 - .09, x + 1.4, s * 18 + .09, 'plaster', '#ffe08a', .014)
    for b in KH:  # vỉa hè màu của mùa ôm quanh khối nhà
        a, c = b['a'], b['b']; m = mua(a[0], a[2]); [g(*q, 'pave', MUA[m][3], .01) for q in ((a[0] - .9, a[2] - .9, c[0] + .9, a[2]), (a[0] - .9, c[2], c[0] + .9, c[2] + .9), (a[0] - .9, a[2], a[0], c[2]), (c[0], a[2], c[0] + .9, c[2]))]; rect('y', 1, c[1], a[0], c[0], a[2], c[2], 'pave', MUA[m][3], .25)
        for x0, z0, x1, z1 in ((a[0] - 1, a[2] - 1, c[0] + 1, a[2] - .86), (a[0] - 1, c[2] + .86, c[0] + 1, c[2] + 1), (a[0] - 1, a[2] - .86, a[0] - .86, c[2] + .86), (c[0] + .86, a[2] - .86, c[0] + 1, c[2] + .86)): g(x0, z0, x1, z1, 'stone', '#ffffff', .026)
    # giữa ngã tư: hình tròn bốn màu của bốn mùa
    def fan(r, t0, t1, col, y, n=10, r0=0):
        for i in range(n):
            a, b = t0 + (t1 - t0) * i / n, t0 + (t1 - t0) * (i + 1) / n; P = lambda t, q: (math.cos(t) * q, math.sin(t) * q); L = [P(a, r0), P(b, r0), P(b, r), P(a, r)]; quad([(x, y, z) for x, z in L], L, 'plaster', col, 1.35)
    fan(3.5, 0, math.tau, W, .016, 32)
    for m, t in ((2, 0), (3, .5), (0, 1), (1, 1.5)): fan(3.25, t * math.pi + .035, (t + .5) * math.pi - .035, MUA[m][1], .02)
    fan(1.15, 0, math.tau, W, .024, 24); fan(.95, 0, math.tau, '#ffd34d', .028, 24)
def walls():
    for i, b in enumerate(BX):
        if b['k'] == 'khoi': m = MUA[mua(b['a'][0], b['a'][2])]; face(i, 'plaster', m[0], 'xXzZ')
def panel(ax, s, c, u, y, m, r=1.0):  # huy hiệu mùa: đĩa tròn trắng và hình nổi
    P = lambda du, dv, o=.12: at(ax, c, s, u + du, y + dv, o); F = (lambda q: (q, 1, 1)) if ax == 'x' else (lambda q: (1, 1, q)); x, yy, z = P(0, 0, .04); rt = (0, math.pi / 2, 0) if ax == 'x' else (math.pi / 2, 0, 0)
    cyl(r * 1.22, .1, (x, -z, yy), mat('#ffffff', .6), .02, rot=rt, v=32); cyl(r * 1.08, .14, (x, -z, yy), mat(MUA[m][1], .6), .02, rot=rt, v=32); B = lambda q, du, dv, col, o=.13, f=.35: ball(q, *P(du, dv, o), col, F(f), 14)
    if m == 0: [B(.33 * r, math.cos(t * 1.257 + 1.57) * .42 * r, math.sin(t * 1.257 + 1.57) * .42 * r, '#fff0f5') for t in range(5)]; B(.22 * r, 0, 0, '#ffd34d', .2)
    elif m == 1: B(.5 * r, 0, 0, '#ff8a3c', .14, .3); [B(.12 * r, math.cos(t * .785) * .76 * r, math.sin(t * .785) * .76 * r, '#fff3c0', .13, .5) for t in range(8)]
    elif m == 2: [B(.3 * r, math.cos(t) * .4 * r, math.sin(t) * .4 * r + .08, '#ffe0a0') for t in (.0, .8, 1.57, 2.35, 3.14)]; B(.36 * r, 0, .05, '#ffd070'); bx(ax, s, c, u - .05, u + .05, y - .75 * r, y - .05, .16, '#8a4a2a', 0)
    else:
        for t in range(3): a = t * math.pi / 3; p, q = P(math.cos(a) * .8 * r, math.sin(a) * .8 * r), P(-math.cos(a) * .8 * r, -math.sin(a) * .8 * r); beam(p, q, .07 * r, '#ffffff', 6); [B(.12 * r, math.cos(a) * .72 * r * e, math.sin(a) * .72 * r * e, '#ffffff', .13, .6) for e in (-1, 1)]
        B(.18 * r, 0, 0, '#ffffff', .14, .6)
def facade(ax, s, c, a, b, h, m):
    col, foot, sh, _, sg = MUA[m]; L = b - a; k = max(3, round(L / 3)); bx(ax, s, c, a - .04, b + .04, 0, .6, .07, foot, .01); bx(ax, s, c, a - .04, b + .04, 3.25, 3.45, .13, '#ffffff', .01); bx(ax, s, c, a - .1, b + .1, h - .24, h + .1, .17, '#ffffff', .03)
    for u in (a + .16, b - .16): bx(ax, s, c, u - .16, u + .16, 0, h - .2, .1, '#ffffff', .015)
    mid = (k - 1) / 2
    for i in range(k):
        u = a + (i + .5) * L / k
        if abs(i - mid) < .6 and k % 2: panel(ax, s, c, u, 4.85, m, .98)
        else: window(ax, s, c, u, 4.8, 1.05, 1.35, '#ffffff', sh, True, (i + m) % 3 == 0)
        if i in (1, k - 2) and k > 3 or k == 3 and i == 1: door(ax, s, c, u, sh); awning(ax, s, c, u - 1.05, u + 1.05, 3.05, sh, .8, .34)
        else: window(ax, s, c, u, 1.8, 1.1, 1.3, '#ffffff', sh, True, (i + m) % 2 == 0)
    if k > 3: sign(sg, ax, s, c, (a + b) / 2, 2.62, 2.5, .68)
def maple(x, y, z, r, cols, seed):  # cây trên mái
    cone(.2 * r, .13 * r, 1.7 * r, (x, -z, y + .8 * r), mat('#8a5a3c', .9), v=10); [blob(q * r, (x + dx * r, -(z + dz * r), y + dy * r), cols[j % len(cols)], .14, 14, seed=seed + j) for j, (dx, dy, dz, q) in enumerate(((0, 2.4, 0, 1.0), (-.75, 2.0, .3, .7), (.75, 2.05, -.25, .72), (.1, 1.95, .75, .66), (-.1, 2, -.75, .66), (0, 3.1, 0, .66)))]
def roof(a, c, m):
    h = c[1]; X = lambda t: a[0] + (c[0] - a[0]) * t; Z = lambda t: a[2] + (c[2] - a[2]) * t; r2 = random.Random(m + 3)
    for u0, v0, u1, v1 in ((a[0] - .05, a[2] - .05, c[0] + .05, a[2] + .25), (a[0] - .05, c[2] - .25, c[0] + .05, c[2] + .05), (a[0] - .05, a[2] + .25, a[0] + .25, c[2] - .25), (c[0] - .25, a[2] + .25, c[0] + .05, c[2] - .25)): box(u0, h + .02, v0, u1, h + .42, v1, '#ffffff', .05)
    T = [(.16, .25), (.5, .22), (.84, .27), (.17, .76), (.5, .78), (.83, .74)]
    if m == 0:
        for j, (u, v) in enumerate(T): maple(X(u), h, Z(v), 1.25 + .2 * (j % 2), ('#ff9fc0', '#ffb7d0', '#ffd6e4'), j)
        [ball(.07, X(r2.random()), h + .05, Z(r2.random()), '#ff9fc0', (1, .4, 1), 6) for _ in range(40)]
    elif m == 1:
        ball(1.9, X(.5), h + 2.5, Z(.5), '#ffb52e', seg=26); [ball(.36, X(.5) + math.cos(t * .524) * 2.55, h + 2.5 + math.sin(t * .524) * 2.55, Z(.5), '#ffe066', (1, 1, .7), 10) for t in range(12)]; cone(.9, .6, .9, (X(.5), -Z(.5), h + .4), mat('#ffffff', .6), v=20)
        for q in (-1, 1): [ball(.16, X(.5) + e * .6, h + 2.8, Z(.5) + q * 1.72, '#5a3038', seg=10) for e in (-1, 1)]; [ball(.24, X(.5) + e * 1.0, h + 2.3, Z(.5) + q * 1.5, '#ff8a5a', (1, .7, .6), 10) for e in (-1, 1)]; [ball(.07, X(.5) + (e - 2) * .17, h + 2.28 - .1 * (2 - abs(e - 2)) , Z(.5) + q * 1.88, '#5a3038', seg=6) for e in range(5)]
        for j, (u, v) in enumerate((T[0], T[2], T[3], T[5])):  # cây dừa
            x, z = X(u), Z(v); beam((x, h, z), (x + .3, h + 2.5, z), .16, '#c98f5a', 8)
            for t in range(8): e = t * .785 + j; p = (x + .3, h + 2.5, z); q = (x + .3 + math.cos(e) * 1.0, h + 2.75, z + math.sin(e) * 1.0); w = (x + .3 + math.cos(e) * 1.75, h + 2.05, z + math.sin(e) * 1.75); beam(p, q, .13, '#4fae5b', 5); beam(q, w, .11, '#79cc6a', 5)
            [ball(.15, x + .3 + math.cos(t * 2.1) * .2, h + 2.35, z + math.sin(t * 2.1) * .2, '#8a5236', seg=8) for t in range(3)]
    elif m == 2:
        for j, (u, v) in enumerate(T): maple(X(u), h, Z(v), 1.25 + .2 * (j % 2), (('#f0743a', '#ff9a3d', '#ffc24d'), ('#d9503a', '#ef7a3a', '#ffb347'))[j % 2], j + 20)
        for j, (u, v) in enumerate(((.33, .5), (.66, .52), (.5, .5))): x, z, q = X(u), Z(v), .62 - .1 * j; [ball(q * .72, x + math.cos(t * 1.047) * q * .45, h + q * .62, z + math.sin(t * 1.047) * q * .45, '#ff8a2e', (.8, .85, .8), 10) for t in range(6)]; rod(.08, .3, x, h + q * 1.3, z, '#4a8f4a', 6)
    else:
        box(a[0] + .25, h, a[2] + .25, c[0] - .25, h + .14, c[2] - .25, '#ffffff', .05)
        for j, (u, v) in enumerate((T[0], T[2], T[3], T[5])):
            x, z = X(u), Z(v); rod(.2, .7, x, h + .35, z, '#8a5a3c', 8)
            for t in range(3): R0 = 1.35 - .33 * t; cone(R0, .12, 1.35, (x, -z, h + 1.2 + t * .8), mat('#3f9f88', .8), v=14); cone(R0 * .74, .1, .8, (x, -z, h + 1.52 + t * .8), mat('#ffffff', .8), v=14)
        x, z = X(.5), Z(.5); ball(1.25, x, h + 1.1, z, '#ffffff', (1, .92, 1), 22); ball(.9, x, h + 2.75, z, '#ffffff', seg=20)
        for q in (-1, 1): [ball(.1, x + e * .3, h + 2.95, z + q * .82, '#3a2438', seg=8) for e in (-1, 1)]; cone(.13, .02, .6, (x, -(z + q * 1.1), h + 2.7), mat('#ff8a3c', .7), v=10, rot=(math.pi / 2 * (1 if q > 0 else -1), 0, 0)); [ball(.09, x, h + 1.1 + e * .4, z + q * 1.2, '#5a6fd0', seg=8) for e in (0, 1)]
        cyl(.98, .28, (x, -z, h + 2.05), mat('#ff5a6e', .8), .1, v=24); cone(.72, .1, 1.1, (x, -z, h + 3.95), mat('#5a8fe8', .8), v=18); ball(.2, x, h + 4.55, z, '#ffffff', seg=10); cyl(.76, .22, (x, -z, h + 3.45), mat('#ffffff', .8), .08, v=22)
def gift(a, c, m):  # thùng tiếp tế lớn ở sân nhà
    col, dk = (('#5b9bf0', '#3b6fd0'), ('#ff7d8c', '#d9485e'))[m]; grid(box(a[0] + .04, 0, a[2] + .04, c[0] - .04, c[1] - .04, c[2] - .04, col, .04), 4); corners(a, c, '#ffffff', .16); cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
    for s, x in ((-1, a[0] + .04), (1, c[0] - .04)): sign('DO' if m else 'XANH', 'x', s, x, cz, 1.3, 2.0, .9)
    for q in (.33, .66): z = a[2] + (c[2] - a[2]) * q; box(a[0] - .01, 0, z - .1, c[0] + .01, c[1] + .01, z + .1, dk, .01)
def props():
    for i, b in enumerate(BX):
        a, c, k, m = b['a'], b['b'], b['k'], 1 if b['a'][0] + b['b'][0] > 0 else 0
        if k == 'crate': crate(a, c, i // 2)
        elif k == 'bags': bags(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'thung': gift(a, c, m)
        elif k == 'tree': tree(a, c, (1, 1, 0, 0)[mua(a[0], a[2])])
        elif k == 'khoi':
            q = mua(a[0], a[2]); roof(a, c, q)
            for ax, s, C0, u0, u1 in (('x', -1, a[0], a[2], c[2]), ('x', 1, c[0], a[2], c[2]), ('z', -1, a[2], a[0], c[0]), ('z', 1, c[2], a[0], c[0])): facade(ax, s, C0, u0, u1, c[1], q)
        elif k == 'dc' and c[1] == 3.8:
            x, z = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2; q = mua(x, z); rod(.07, 3.5, x, 1.75, z, '#5a4a6a', 10); rod(.13, .3, x, .15, z, '#5a4a6a', 12); ball(.24, x, 3.62, z, '#fff3c0', seg=12); rod(.18, .06, x, 3.4, z, MUA[q][2], 12); cone(.24, .05, .16, (x, -z, 3.9), mat(MUA[q][2], .6), v=12)
    for ax, c, s, a, b, h, col, n in FAC:  # phố bao quanh
        L = b - a; k = max(2, int(L / 2.9)); sh = ('#6fa8dc', '#e8705f', '#6fbf8f', '#a583d6', '#f0a050')[n % 5]
        for i in range(k):
            u = a + (i + .5) * L / k; h - 1.4 > 4.2 and window(ax, s, c, u, 4.75, 1.05, 1.35, '#ffffff', sh, (i + n) % 2 == 0, (i * 5 + n) % 4 == 0)
            if i == n % k: door(ax, s, c, u, sh)
            else: window(ax, s, c, u, 1.75, 1.15, 1.35, '#ffffff', sh, (i + n) % 3 != 0, (i + n) % 3 == 0)
        bx(ax, s, c, a, b, 3.2, 3.34, .08, '#ffffff', .01); [bx(ax, s, c, u - .09, u + .09, 0, h - .1, .07, '#ffffff', .01) for u in (a + .1, b - .1)]
        if n % 2 == 1 and L > 7: awning(ax, s, c, a + 1, b - 1, 3.15, sh, .8, .4)
    for s in (1, -1):  # dây cờ qua đường, treo cao
        bunting((-5 * s, 5.6, -9 * s), (5 * s, 5.6, -9 * s), 14); bunting((-12.7 * s, 5.6, -4 * s), (-12.7 * s, 5.6, 4 * s), 12); bunting((-14 * s, 5.8, -14 * s), (-14 * s, 5.4, -22 * s), 11)
    for o in [o for o in bpy.data.objects if o.name.startswith('bt')]:  # vải cờ mỏng, nắng xuyên qua: tự sáng nhẹ cho mặt khuất nắng khỏi tối đen
        for i, m in enumerate(list(o.data.materials)):
            m = m.copy(); n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); n.inputs['Emission Color'].default_value = n.inputs['Base Color'].default_value; n.inputs['Emission Strength'].default_value = .5; o.data.materials[i] = m
    for i in range(30): t = i * math.tau / 30; x, z = math.cos(t) * (47 + 6 * R.random()), math.sin(t) * (37 + 6 * R.random()); q = mua(x, z); [blob(3.2 + R.random() * 1.6, (x + R.uniform(-3, 3), -(z + R.uniform(-3, 3)), 4 + j * 2.6), (('#ff9fc0', '#ffb7d0', '#8fd87a'), ('#5fb85f', '#79cc6a', '#8fd87a'), ('#f0843a', '#ffad4d', '#d9603a'), ('#e6f1ff', '#ffffff', '#6fb8a8'))[q][(i + j) % 3], .15, 12, seed=i * 3 + j) for j in range(2)]
    for x, z, y, col, r in ((-30, -56, 26, '#ff6f91', 5), (46, -42, 32, '#ffc24d', 5.6), (42, 54, 27, '#ef7a3a', 5), (-50, 40, 34, '#6fa8f0', 5.4)):  # khinh khí cầu màu bốn mùa
        ball(r, x, y, z, col, (1, 1.12, 1), 26); [ball(r * 1.005, x, y, z, '#fff6ea', (.36, 1.125, 1.004) if e else (1.004, 1.125, .36), 26) for e in (0, 1)]; cone(r * .28, r * .72, r * .8, (x, -z, y - r * 1.02), mat(col, .6), v=20); box(x - .9, y - r * 1.4 - 2, z - .9, x + .9, y - r * 1.4 - .7, z + .9, '#b9764a', .1); [beam((x + e * .8, y - r * 1.4 - .8, z + f * .8), (x + e * 1.2, y - r * 1.2, z + f * 1.2), .06, '#8a5a3c', 5) for e in (-1, 1) for f in (-1, 1)]
LAMPS = [(0, 5.5, 0, 1, '#ffffff')]
CAMS = (((-29, 1.6, -3.6), (-5, 2.4, 0)), ((-3, 1.6, 2.6), (12, 4, -9)), ((2, 1.6, -3), (-14, 4, 9)), ((-1, 40, 36), (0, 0, 3)), ((-24, 1.6, 18.5), (0, 2.6, 13)), ((-23, 1.6, -10), (-20, 3, -3)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#c4d8ff', .95); sun((math.radians(42), 0, math.radians(32)), 4.1, '#ffe6bc', .06); sun((math.radians(-50), 0, math.radians(32)), .5, '#a9c0ff', .6)
