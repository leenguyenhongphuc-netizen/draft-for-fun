# Sân Trường Học (zombie): dãy lớp vàng, sân gạch, phượng đỏ. level.py nạp tệp này khi SAN=hoc
exec(open(os.path.join(HERE, 'more.py')).read())
YE = '#ffd27a'; GR = '#3f9d7a'; RE = '#e8604c'; BL = '#4aa3d8'
def ins(p): return within(p, -21.75, 13.75, -19.75, -8.25)
def room(p): x, z = p[0], p[2]; return -1 if not ins(p) or z > -11.75 else 0 if x < -12 else 1 if x < -2 else 2 if x < 7 else 3
def ing(p): return within(p, 14.25, 27.75, 5.25, 18.75)
def inc(p): return within(p, -27.75, -15.25, 6.25, 17.75)
def ground():
    rect('y', 1, 0, -32, 32, -22, 22, 'grass', '#fff6da', .9); P = lambda *a, t='pave', c='#ffc9a8', y=.012: g(*a, t, c, y)
    P(-15, -8, 14, 6.4); P(-9.6, 6.4, 4, 21); P(-32, -4.6, -15, -2.2, t='cobble', c='#ffdcb8'); P(14, -2.2, 32, .4, t='cobble', c='#ffdcb8'); P(4, 5, 14, 20, t='road', c='#ffc9b0', y=.016); P(-13.6, 6.4, -9.6, 20, t='cobble', c='#ffdcb8')
    P(-22, -20, 14, -8, t='tile' if 0 else 'pave', c='#fff0d8', y=.02); P(-21.7, -19.7, -12.15, -12, t='wood', c='#ffe9cf', y=.026); P(-11.85, -19.7, -2.15, -12, t='wood', c='#ffe0c4', y=.026); P(7.15, -19.7, 13.7, -12, t='stone', c='#dff1ff', y=.026)
    P(14, 5, 28, 19, t='wood', c='#ffd9a0', y=.02); P(-28, 6, -15, 18, t='pave', c='#fff3d6', y=.02); P(-27.7, 12.65, -22.25, 17.7, t='stone', c='#ffffff', y=.026)
    W = '#ffffff'; L = lambda x0, z0, x1, z1, c=W, y=.022: g(x0, z0, x1, z1, 'plaster', c, y)  # vạch sân bóng rổ, ô nhảy lò cò
    L(4.4, 5.4, 4.5, 19.6); L(13.4, 5.4, 13.5, 19.6); L(4.5, 5.4, 13.4, 5.5); L(4.5, 19.5, 13.4, 19.6); L(4.5, 12.4, 13.4, 12.5)
    for i in range(7): L(-9.2 + i * .95, -6.6 - (i % 2) * .02, -9.2 + i * .95 + .85, -5.75, ('#ff9fbc', '#ffe08a', '#a8e0ff', '#b8f0c8')[i % 4])
    for x0, x1 in ((15, 22.6),): L(x0, 12.0, x1, 12.08, y=.03); L(18.7, 5.6, 18.78, 18.4, y=.03)
def walls():
    RC = ('#fff3d0', '#d8f0ff', '#ffe0ea', '#e2f6e4')
    for i, b in enumerate(BX):
        k = b['k']
        if k == 'sch': face(i, 'plaster', lambda p: '#fff6e2' if ins(p) and room(p) < 0 else RC[room(p)] if ins(p) else YE)
        elif k == 'gym': face(i, lambda n, p: 'siding' if ing(p) else 'brick', lambda p: ('#ffe9c4' if not within(p, 23.2, 27.75, 13.4, 18.75) else '#d9e4f5') if ing(p) else '#8fc3ea')
        elif k == 'can': face(i, lambda n, p: 'siding' if inc(p) else 'plaster', lambda p: ('#ffe6c9' if not within(p, -27.75, -22.2, 12.6, 17.75) else '#dff3ef') if inc(p) else '#ffb98a')
        elif k == 'roof': face(i, lambda n, p: 'stone' if n == 'Y' and p[1] < 4 else 'tile' if n == 'Y' else 'plaster', lambda p: '#ff9a7a' if p[1] > 4.4 else '#ffe9d0' if p[1] > 3.2 else '#fffaf0')
        elif k == 'rail': face(i, 'plaster', '#fff3d6')
        elif k == 'stair': face(i, lambda n, p: 'stone' if n == 'Y' else 'plaster', '#ffeed6')
        elif k == 'plat': face(i, 'wood', '#ffe2b8')
        elif k == 'stage': face(i, 'wood', '#ffb98a')
        elif k == 'bus': face(i, lambda n, p: 'plaster', lambda p: '#ffc93a' if not within(p, 18.05, 25.9, -5.1, -2.5) else '#fff3d6')
    edges(2.3, 'brick', '#ffcf9f')
def houses(): pass
def phuong(x, z, h, s, tr=.42, k=1):  # cây phượng đỏ, k: độ rộng tán
    cone(tr, tr * .6, h, (x, -z, h / 2), mat('#8a5a3c', .9), v=12)
    for j, (dx, y, dz, r) in enumerate(((0, h + .9, 0, 1.7), (-1.5, h + .4, .5, 1.2), (1.45, h + .5, -.5, 1.25), (.3, h + .35, 1.45, 1.15), (-.3, h + .4, -1.45, 1.15))): blob(r * k, (x + dx * k, -(z + dz * k), y), ('#ff6a4d', '#ff8560', '#5fb85f')[(j + s) % 3 if j else 0], .14, 14, (1.1, 1.1, .75), seed=j + s * 9)
def hoop(x, z, s):
    rod(.09, 3.5, x, 1.75, z, '#5a6288', 10); beam((x, 3.3, z), (x, 3.3, z + s * .7), .06, '#5a6288'); box(x - .75, 2.9, z + s * .7 - .04, x + .75, 3.95, z + s * .7 + .04, '#ffffff', .02); [box(x - .28, y, z + s * .75 - .02, x + .28, y + .05, z + s * .75 + .02, RE, 0) for y in (3.1, 3.5)]
    T = [(x + math.cos(t * math.tau / 14) * .27, 3.05, z + s * 1.08 + math.sin(t * math.tau / 14) * .27) for t in range(14)]; [beam(T[q], T[(q + 1) % 14], .03, RE, 5) for q in range(14)]; [beam(T[q], (x + (T[q][0] - x) * .6, 2.65, z + s * 1.08 + (T[q][2] - z - s * 1.08) * .6), .01, '#ffffff', 4) for q in range(0, 14, 2)]; box(x - .25, 0, z - .25, x + .25, .3, z + .25, '#ffc24d', .05)
def books(x, z, y, n, al='x'):
    for q in range(n): h = .2 + .06 * (q % 3); c = ('#ff7f8f', '#ffd34d', '#6fb8f0', '#7fd19a', '#c58bff')[(q * 3 + n) % 5]; box(*((x + q * .09, y, z - .1, x + q * .09 + .08, y + h, z + .1) if al == 'x' else (x - .1, y, z + q * .09, x + .1, y + h, z + q * .09 + .08)), c, 0)
def props():
    for i, b in enumerate(BX):
        a, c, k = b['a'], b['b'], b['k']; cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
        if k == 'crate': crate(a, c, i)
        elif k == 'bags': bags(a, c, i)
        elif k == 'planter': planter(a, c)
        elif k == 'fence': fencing(a, c)
        elif k == 'lrail': slats(a, c, '#ffdca8')
        elif k == 'tpost': grid(box(*a, *c, '#c98f5a', .02), 3)
        elif k == 'car': car(a, c, 1)
        elif k == 'tree': phuong(cx, cz, 3.3, i, k=.62 if cx > 28 and cz > 4 else 1)
        elif k == 'trunk': cone(.72, .5, 7, (cx, -cz, 3.5), mat('#8a5a3c', .9), v=14); [blob(r, (cx + dx, -(cz + dz), y), col, .13, 16, (1.15, 1.15, .8), seed=j) for j, (dx, y, dz, r, col) in enumerate(((0, 8, 0, 2.7, '#ff6a4d'), (-2.4, 7.1, .8, 1.8, '#ff8560'), (2.3, 7.2, -.8, 1.9, '#ff7655'), (.4, 6.9, 2.4, 1.7, '#5fb85f'), (-.4, 7, -2.4, 1.8, '#ff8560'), (1.2, 9.2, .6, 1.5, '#ff9a70')))]
        elif k == 'desk':
            table(a, c, '#ffd9a0'); s = 1; books(a[0] + .15, cz, c[1], 4)
            if c[2] > -12 or a[2] < -12: [(box(x - .17, .38, a[2] - .55, x + .17, .44, a[2] - .2, BL, .02), box(x - .17, .44, a[2] - .6, x + .17, .85, a[2] - .55, BL, .02), [box(x + e * .13 - .02, 0, a[2] - .4 - .02 + f * .13, x + e * .13 + .02, .38, a[2] - .4 + .02 + f * .13, '#8a93b8', 0) for e in (-1, 1) for f in (-1, 1)]) for x in (cx - .35, cx + .35)] if c[0] - a[0] > 1.2 and c[2] - a[2] < 1.2 else None
        elif k == 'shelf':
            box(*a, *c, '#c98f5a', .03)
            for y in (.15, .75, 1.35):
                for s, x in ((-1, a[0]), (1, c[0])): box(x - .02, y, a[2] + .1, x + .02, y + .5, c[2] - .1, '#8a5a3c', 0); [box(x + s * .02 - .03, y, a[2] + .15 + q * .17, x + s * .02 + .03, y + .3 + .05 * (q % 3), a[2] + .28 + q * .17, ('#ff7f8f', '#ffd34d', '#6fb8f0', '#7fd19a', '#c58bff')[(q * 3 + int(y * 4)) % 5], 0) for q in range(int((c[2] - a[2] - .3) / .17))]
        elif k == 'tank': rod(1.0, 1.7, cx, 4.45, cz, '#8fc3ea', 24, bev=.06); rod(.3, .12, cx, 5.35, cz, '#5a8ab8', 14); box(a[0] + .1, 3.5, a[2] + .1, c[0] - .1, 3.62, c[2] - .1, '#8a93b8', .02); [rod(1.02, .06, cx, y, cz, '#5a8ab8', 24) for y in (3.9, 4.5, 5.1)]
        elif k == 'mat': [box(a[0] + .02 * (q % 2), .02 + q * (c[1] - .02) / 4, a[2] + .03 * (q % 2), c[0] - .02 * (q % 2), (q + 1) * (c[1] - .02) / 4, c[2], (BL, '#ff8f6a', '#ffd34d', '#7fd19a')[q], .06) for q in range(4)]
        elif k == 'sand': g(a[0] + .15, a[2] + .15, c[0] - .15, c[2] - .15, 'stone', '#ffe2a0', .42); [box(x0, 0, z0, x1, .5, z1, col, .04) for x0, z0, x1, z1, col in ((a[0], a[2], c[0], a[2] + .2, RE), (a[0], c[2] - .2, c[0], c[2], RE), (a[0], a[2] + .2, a[0] + .2, c[2] - .2, '#ffd34d'), (c[0] - .2, a[2] + .2, c[0], c[2] - .2, '#ffd34d'))]; cone(.4, .16, .4, (cx + .6, -cz, .6), mat('#f5cf86', .9), v=12); cone(.18, .14, .26, (cx - .7, -cz - .2, .55), mat('#ff6f91', .6), v=12)
        elif k == 'hoop': hoop(cx, cz, 1 if cz < 12 else -1)
        elif k == 'stove': box(*a, *c, '#dfe6ef', .04); [rod(.2, .05, a[0] + .4 + q * .7, c[1] + .01, cz, '#4a3f55', 14) for q in range(4)]; rod(.24, .3, a[0] + 1.1, 1.12, cz, RE, 16); ball(.26, a[0] + 1.1, 1.27, cz, '#ff9a8a', (1, .3, 1), 14); rod(.2, .22, a[0] + 2.5, 1.08, cz, BL, 16)
        elif k == 'busn': box(a[0], .3, a[2], c[0], 1.15, c[2], '#ffc93a', .12); [ball(.14, c[0] - .02, .7, z, '#fff3b0', (.5, 1, 1), 10) for z in (a[2] + .3, c[2] - .3)]; box(c[0] - .06, .3, a[2] + .1, c[0] + .06, .45, c[2] - .1, '#ffffff', .04)
        elif k == 'bin': box(a[0], .12, a[2], c[0], 1.2, c[2], '#5fae8c', .07); box(a[0] - .03, 1.18, a[2] - .03, c[0] + .03, 1.4, c[2] + .03, '#4a9477', .06)
    frames(['sch'], GR); frames(['gym'], '#ffffff'); frames(['can'], '#ffffff'); frames(['bus'], '#5a4a6a', .05, .03); skirt(['sch'], .55, '#e79a5a'); skirt(['gym'], .4, '#4a7fb8'); skirt(['can'], .4, RE); caps(['rail'], '#ffffff')
    # xe buýt: sọc, bánh, bảng
    for z, s in ((-5.2, -1), (-2.4, 1)):
        box(18.05, .92, z - .02, 25.95, 1.02, z + .02, '#4a3f55', 0); [(rod(.44, .2, x, .44, z + s * .04, '#4a3f55', 18, (math.pi / 2, 0, 0), .05), rod(.22, .24, x, .44, z + s * .04, '#ffffff', 14, (math.pi / 2, 0, 0), .03)) for x in (19.6, 24.4)]; sign('TRUONG', 'z', s, z, 22, 2.02, 2.6, .38) if 0 else None
    box(26, 1.3, -4.9, 26.04, 2.1, -2.7, '#8cc6ee', .02); [box(19 + q * 1.5, 0.02, -3.0, 19.6 + q * 1.5, .06, -2.6, '#e79a5a', 0) for q in range(4)]; lit(ball(.1, 22, 2.2, -3.8, '#ffffff', seg=8), '#fff0c0', 2)
    # dãy lớp: cột hiên, bảng tên, bảng đen, đồng hồ, trống trường
    [box(x - .14, 0, -7.98, x + .14, 3.2, -7.86, '#fffaf0', .03) for x in (-20.4, -11.4, -6.2, -.8, 5.4, 12.6)]; bx('z', 1, -8, -22, 14, 3.14, 3.34, .22, '#ffffff', .03); sign('TRUONG', 'z', 1, -7.98, -3.5, 4.75, 7.2, 1.5); [box(x - .1, 3.5, -8.15, x + .1, 4.1, -7.95, '#8a5a3c', 0) for x in (-6.4, -.6)]
    rod(.5, .1, -7.5 + .0, 2.75 + .0, -7.93, '#ffffff', 24, (math.pi / 2, 0, 0)) if 0 else None; [window('z', 1, -8, x, 1.75, 1.5, 1.4, '#ffffff', GR) for x in (-8.6, 6.4, 12)]
    sign('LOP', 'z', 1, -11.7, -16.4, 2.0, 1.4, .6); sign('TN', 'z', 1, -11.7, 11.6, 2.0, 2, .8); sign('CAROT', 'z', 1, -11.7, 4.2, 1.8, 2.4, 1.2); sign('SACH', 'z', 1, -11.7, -1.0, 2.75, 1.6, .5) if 0 else None
    sign('BANG', 'x', 1, -21.7, -15.2, 1.75, 3.2, 1.5, '#c98f5a'); sign('BANG', 'x', -1, -2.15, -14, 1.75, 2.8, 1.4, '#c98f5a'); sign('SACH', 'x', -1, 6.85, -13.2, 2.3, 2, .8); sign('MEO', 'x', 1, 7.15, -15.6, 1.8, 2, 1)
    for x, z in ((-17, -16), (-7, -16), (2.4, -16), (10.4, -16), (-17, -10), (-7, -10), (3, -10), (11, -10)): lamp_in(x, z, 3.2, GR)
    for q in range(6): x = -20.9 + q * .5; box(x - .2, 1.35, -19.68, x + .2, 1.85, -19.64, ('#ff9fbc', '#ffe08a', '#a8e0ff', '#b8f0c8', '#ffc58a', '#d8c0ff')[q], .01) if x < -18.9 or x > -16.4 else None
    [ball(.14, x, 1.05, -15.9, c, (.7, 1, .7), 10) for x, c in ((10.1, '#7df0b0'), (10.6, '#ff8fb0'), (11.2, '#8fd0ff'))]; [rod(.05, .2, x, 1.2, -15.9, '#ffffff', 8) for x in (10.1, 10.6, 11.2)]
    rod(.5, .7, -20.8, 1.1, -9.0, RE, 20, (0, math.pi / 2, 0), .04) if 0 else None
    # nhà thể thao
    sign('THE', 'z', -1, 5, 20.8, 3.4, 3.8, 1.1); sign('THE', 'x', -1, 14, 7.6, 3.2, 3, .9); awning('z', -1, 5, 15.6, 19, 3.05, BL, 1, .35); awning('x', -1, 14, 9.2, 12.2, 2.85, BL, .9, .35); [window('z', -1, 5, x, 2, 1.3, 1.3, '#ffffff', None, False, True) for x in (24, 26.4)]; box(13.75, 4.42, 4.75, 28.25, 4.62, 5.2, '#ffffff', .04); box(13.75, 4.42, 4.75, 14.2, 4.62, 19.25, '#ffffff', .04)
    [(box(27.45, .98, z - .5, 27.62, 3.8, z + .5, RE, .1)) for z in (5.9, 10.1)]; box(27.4, 3.5, 5.4, 27.6, 4.0, 10.6, RE, .05); bunting((14.4, 3.9, 6), (27.4, 3.9, 6), 16, .5); bunting((14.4, 3.9, 11.6), (22.8, 3.9, 11.6), 10, .4)
    for x, z in ((17.5, 9), (21.5, 9), (17.5, 15), (21, 15.6), (25.5, 16)): lamp_in(x, z, 4.2, BL, .34)
    [ball(.17, x, y, z, '#ff8f3c', seg=12) for x, y, z in ((24, 1.25, 18.2), (24.4, 1.25, 18.3), (16.4, .17, 17.8), (12, .17, 8), (22.2, 1.25, 14.2))]
    # nhà ăn
    sign('AN', 'z', -1, 6, -21.5, 2.35 + .35, 2.0, .6) if 0 else sign('AN', 'x', 1, -15, 15.2, 2.45, 2.2, .7); sign('AN', 'z', -1, 6, -21.6, 1.7, 1.8, .9); awning('z', -1, 6, -20.4, -17.6, 2.95, RE, .9, .35); awning('z', -1, 6, -26.4, -22.6, 2.75, RE, .8, .35); awning('x', 1, -15, 7, 10.4, 2.75, RE, .8, .35); [box(x0, 3.22, z0, x1, 3.4, z1, '#ffffff', .03) for x0, z0, x1, z1 in ((-28.1, 5.9, -14.9, 6.15), (-28.1, 17.85, -14.9, 18.1), (-28.1, 6, -27.85, 18), (-15.15, 6, -14.9, 14.5))]
    for x, z in ((-24.5, 9), (-19, 9), (-19, 15), (-25, 15)): lamp_in(x, z, 3, RE)
    [(rod(.17, .05, x, .81, z, '#ffffff', 14), ball(.13, x, .84, z, col, (1, .5, 1), 10)) for x, z, col in ((-25.5, 8.9, '#ffb45a'), (-24.4, 8.9, '#8fd06a'), (-23.4, 8.9, '#ff8f8f'), (-20.3, 10.4, '#ffb45a'), (-20.3, 12, '#ffd34d'))]; sign('BANHMI', 'x', 1, -22, 16.4, 1.8, 1.8, .8)
    # cột cờ, dây cờ, ghế đá, xe đạp
    rod(.07, 7.5, 6.8, 3.75, -.6, '#ffffff', 8); ball(.14, 6.8, 7.6, -.6, '#ffd34d', seg=10); rod(.5, .3, 6.8, .15, -.6, '#ffd9b0', 16); box(6.85, 6.4, -.63, 8.4, 7.3, -.57, '#ff8fb0', .01); ball(.26, 7.6, 6.85, -.6, '#ffffff', (1, 1, .2), 12)
    bunting((-12, 4.2, -8), (-4, 5.6, 6.6), 16, 1); bunting((1.4, 5.4, 6.6), (14, 4.4, 5.2), 14, .9); bunting((4, 4.2, -8), (6.8, 6.2, -.6), 10, .6); bunting((-4, 4.6, 11.6), (-15, 3.3, 12), 12, .9)
    for x, z in ((-19, 1.8), (10.6, -6.4), (0.2, 3.6), (-22, -6)): box(x - .8, .4, z - .22, x + .8, .5, z + .22, '#fff1e2', .03); [box(x + q * .55 - .1, 0, z - .18, x + q * .55 + .1, .4, z + .18, '#e9d6c2', .02) for q in (-1, 1)]
    for x, z in ((-28.4, -8.4), (-28.4, -7.4), (-28.4, -6.4)): [rod(.32, .05, x + q * .5, .34, z, '#4a3f55', 16, (math.pi / 2, 0, 0)) for q in (-1, 1)]; beam((x - .5, .34, z), (x + .3, .8, z), .03, RE); beam((x + .5, .34, z), (x + .3, .9, z), .03, RE); beam((x - .5, .34, z), (x - .2, .85, z), .03, RE); box(x - .32, .85, z - .07, x - .08, .92, z + .07, '#4a3f55', .02)
    for _ in range(230):  # cánh phượng rơi ngoài sân
        q = (R.uniform(-31, 31), 0, R.uniform(-21.5, 21.5))
        if not (within(q, -22.4, 14.4, -20.4, -7.6) or within(q, 13.6, 28.4, 4.6, 19.4) or within(q, -28.4, -14.6, 5.6, 18.4)): ball(.07, q[0], .05, q[2], R.choice(('#ff6a4d', '#ff8560', '#ffffff', '#ffd34d')), (1, .5, 1), 6)
    # tường rào, cây xa, đồi
    for x0, z0, x1, z1 in ((-32.5, -22.5, 32.5, -21.95), (-32.5, 21.95, 32.5, 22.5), (-32.52, -22.52, -31.93, 22.52), (31.93, -22.52, 32.52, 22.52)): box(x0, 2.24, z0, x1, 2.45 + (.015 if x1 - x0 < 1 else 0), z1, '#fffaf0', .05)
    for i in range(22): x = -33 + i * 3.1; [blob(1.7 + .7 * R.random(), (x, -s * (25 + R.random() * 2), 3 + R.random()), ('#5fb85f', '#79cc6a', '#8fd87a', '#ff7a5a')[(i * 3 + (s > 0)) % (4 if i % 3 == 0 else 3)], .15, 12, seed=i + s) for s in (-1, 1)]
    for i in range(15): z = -21 + i * 3; [blob(1.7 + .7 * R.random(), (s * (35 + R.random() * 2), -z, 3 + R.random()), ('#5fb85f', '#79cc6a', '#8fd87a', '#ff7a5a')[(i * 3 + (s > 0)) % (4 if i % 3 == 0 else 3)], .15, 12, seed=i * 3 + s) for s in (-1, 1)]
    for i in range(16): t = i * math.tau / 16; ball(1, math.cos(t) * 68, -4, math.sin(t) * 58, ('#8fcf7a', '#a4da86', '#7cc270')[i % 3], (19, 9 + 3 * (i % 3), 16), 16)
    for i in range(14): t = i * math.tau / 14 + .1; x, z = math.cos(t) * 50, math.sin(t) * 42; h = 7 + (i * 5 % 4) * 2.2; box(x - 3.4, 0, z - 3.4, x + 3.4, h, z + 3.4, ('#ffd9a8', '#ffb7a0', '#d9e8f7', '#fff0b8', '#c9e8c0')[i % 5], .1); cone(5.2, .2, 2.6, (x, -z, h + 1.3), mat(('#e8705f', '#5f8fd0', '#e0913f')[i % 3], .8), v=4, rot=(0, 0, math.pi / 4)); [box(x + q * 1.9 - .5, y, z - 3.5, x + q * 1.9 + .5, y + 1.3, z + 3.5, '#8cc6ee', 0) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 3)]
LAMPS = [(x, 2.45, z, 145, '#ffe6c4') for x, z in ((-17, -16), (-7, -16), (2.4, -16), (10.4, -16), (-17, -10), (-7, -10), (3, -10), (11, -10), (-24.5, 9), (-19, 9), (-19, 15), (-25, 15))] + [(x, 3.3, z, 210, '#ffe6c4') for x, z in ((17.5, 9), (21.5, 9), (17.5, 15), (21, 15.6), (25.5, 16))] + [(22, 1.9, -3.8, 42, '#ffe6c4')]
CAMS = (((-27, 1.6, 4), (-2, 3, -4)), ((12, 1.6, 3), (-3, 3, 3)), ((-20.5, 1.6, -10), (0, 1.6, -10)), ((-13.2, 1.6, -12.8), (-20, 1.2, -17)), ((0, 40, 40), (0, 0, 2)), ((15, 1.6, 6.4), (24, 1.5, 15)), ((-3.2, 4.5, 11), (6, 2, -6)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1
def sky(): world('#c8e0ff', .8); sun((math.radians(42), math.radians(8), math.radians(150)), 4.1, '#ffe4b4', .06); sun((math.radians(-48), 0, math.radians(150)), .5, '#ffc9a0', .6)
