# Sân Nông Trại (zombie): level.py nạp tệp này khi SAN=trai, dùng lại các hàm dựng mặt, hộp, cây của level.py
SOLID.update({k: 0 for k in 'hay fence tractor chim tpost lrail none'.split()})
def within(p, x0, x1, z0, z1): return x0 < p[0] < x1 and z0 < p[2] < z1
def ground():
    g(-32, -22, 32, 22, 'grass', '#fff3d0'); P = lambda *a, t='cobble', c='#f2cf9f', y=.012: g(*a, t, c, y)
    P(-32, -3.6, 32, 1.6 + 1.2); P(-11.2, 2.8, -7, 22); P(-8.4, -22, -5.8, -3.6); P(4.6, -19, 7.2 - .8, -3.6); P(24, 2.8, 27, 22); P(-32 + 22, -20.4, 32 - 24, -18.2, y=.014)
    for z in (-3.6, 2.8): g(-32, z - .09, 32, z + .09, 'stone', '#ffe9c4', .016)
    P(-5.2, -4.6, 5.2, 4.6, t='pave', c='#ffe8c8', y=.018)
    g(-26, -18, -12, -6, 'wood', '#ffe2b4', .02); g(22, -18, 29, -11, 'wood', '#ffeac0', .02); g(10, 6, 24, 17, 'pave', '#fff6e6', .02); g(-27, 6, -15, 16, 'cobble', '#d9b08a', .02)
def walls():
    for i, b in enumerate(BX):
        k = b['k']
        if k == 'barn': face(i, lambda n, p: 'wood' if within(p, -25.8, -12.2, -17.8, -6.2) else 'siding', lambda p: '#ffdcb0' if within(p, -25.8, -12.2, -17.8, -6.2) else '#ff7a62')
        elif k == 'broof': face(i, lambda n, p: 'tile' if n == 'Y' else 'wood', lambda p: '#b9788a' if p[1] > 5.4 else '#ffd9b0')
        elif k in ('loft', 'plat', 'plank'): face(i, 'wood', '#ffe6c2')
        elif k == 'stair': face(i, lambda n, p: 'wood' if n == 'Y' else 'plaster', '#ffeed6')
        elif k == 'coop': face(i, 'siding', lambda p: '#fff3cf' if within(p, 22.2, 28.8, -17.8, -11.2) else '#ffd36a')
        elif k == 'croof': face(i, lambda n, p: 'tile' if n == 'Y' else 'wood', '#ff9a7a')
        elif k == 'farm': face(i, 'plaster', lambda p: '#d8eef6' if within(p, 10.2, 23.8, 6.2, 16.8) else '#fff0d8')
        elif k == 'roof': face(i, lambda n, p: 'wood' if n == 'Y' else 'plaster', '#fff7ee')
        elif k == 'rail': face(i, 'plaster', '#8fc6e8')
        elif k == 'chim': face(i, 'brick', '#ff9f8a')
        elif k == 'green': face(i, 'siding', lambda p: '#e6fff2' if within(p, -26.9, -15.1, 6.1, 15.9) else '#a8ecd2')
        elif k == 'groof': face(i, 'siding', '#c9f5ff')
        elif k == 'mill': face(i, lambda n, p: 'wood' if within(p, -1.7, 1.7, -1.7, 1.7) else 'brick' if p[1] < 1 else 'plaster', '#fff0da')
        elif k == 'cont': face(i, lambda n, p: 'wood' if n == 'Y' else 'siding', lambda p: '#ffe6c2' if p[1] > 2.3 else '#fff3d6' if within(p, 22.1, 28.9, -4.5, -2.1) else '#6fc6e8')
        elif k == 'edge':
            a, c = b['a'], b['b']; h = 2.4
            if a[0] < -32: rect('x', 1, -32, -22, 22, 0, h, 'siding', '#d9a878')
            elif c[0] > 32: rect('x', -1, 32, -22, 22, 0, h, 'siding', '#d9a878')
            elif a[2] < -22: rect('z', 1, -22, -32, 32, 0, h, 'siding', '#d9a878')
            else: rect('z', -1, 22, -32, 32, 0, h, 'siding', '#d9a878')
def houses(): pass
def hay(a, b, i):
    x0, y0, z0 = a; x1, y1, z1 = b; L = x1 - x0; W = z1 - z0; nx = max(1, round(L / 1.6)); nz = max(1, round(W / 1.6)); ny = max(1, round((y1 - y0) / 1.08)); col = ('#ffd76a', '#f7c955', '#ffe08a')
    for p in range(nx):
        for q in range(nz):
            for r in range(ny):
                X = x0 + p * L / nx; Z = z0 + q * W / nz; Y = y0 + r * (y1 - y0) / ny; e = .012; X1 = X + L / nx; Z1 = Z + W / nz; Y1 = Y + (y1 - y0) / ny
                if 0 < p < nx - 1 and 0 < q < nz - 1 and r < ny - 1: continue
                grid(box(X + e, Y + .005, Z + e, X1 - e, Y1 - e, Z1 - e, col[(p + q * 2 + r + i) % 3], .012), 3); alongx = (X1 - X) >= (Z1 - Z)
                for t in (.28, .72):  # dây buộc
                    if alongx: u = X + (X1 - X) * t; box(u - .03, Y, Z - .004, u + .03, Y1 + .004, Z1 + .004, '#e0743f', 0)
                    else: u = Z + (Z1 - Z) * t; box(X - .004, Y, u - .03, X1 + .004, Y1 + .004, u + .03, '#e0743f', 0)
                for _ in range(5): s = R.choice((-1, 1)); x = R.uniform(X + .1, X1 - .1); z = (Z if s < 0 else Z1); rod(.008, .26, x, Y + R.uniform(.1, .6), z, '#fff0a8', 4, (R.uniform(-.6, .6), R.uniform(-.8, .8), 0))
def fence(a, b):
    ax = 0 if b[0] - a[0] > b[2] - a[2] else 2; L = b[ax] - a[ax]; c = (a[2 - ax] + b[2 - ax]) / 2; n = max(3, round(L / .34)); B = lambda u0, u1, y0, y1, t: box(u0, y0, c - t, u1, y1, c + t, '#fffaf0', .012) if ax == 0 else box(c - t, y0, u0, c + t, y1, u1, '#fffaf0', .012)
    for y in (.3, .68): B(a[ax], b[ax], y, y + .09, .03)
    for q in range(n): u = a[ax] + (q + .5) * L / n; B(u - .07, u + .07, 0, .84, .055); o = cone(.075, 0, .12, ((u if ax == 0 else c), -(c if ax == 0 else u), .9), mat('#fffaf0', .7), v=4)
def tractor(a, b):
    x0, _, z0 = a; x1, h, z1 = b; cz = (z0 + z1) / 2; box(x0 + .1, .45, cz - .42, x1 - 1.1, 1.18, cz + .42, '#ff6a55', .12); box(x1 - 1.35, .4, cz - .55, x1 - .1, 1.0, cz + .55, '#ff6a55', .12); box(x1 - 1.0, 1.0, cz - .35, x1 - .3, 1.18, cz + .35, '#4a3f55', .06); box(x1 - .4, 1.1, cz - .35, x1 - .25, 1.45, cz + .35, '#4a3f55', .04)
    for s in (-1, 1):
        for x, r, w in ((x0 + .55, .38, .24), (x1 - .72, .66, .34)): rod(r, w, x, r, cz + s * (.72 - w * .1), '#4a3f55', 20, (math.pi / 2, 0, 0), .06); rod(r * .5, w + .04, x, r, cz + s * (.72 - w * .1), '#ffd34d', 16, (math.pi / 2, 0, 0), .03)
        ball(.11, x0 + .08, .95, cz + s * .28, '#fff3b0', (.5, 1, 1), 10)
    rod(.05, .5, x0 + .7, 1.35, cz + .2, '#4a3f55', 8); [box(x0 + .06, .55 + q * .12, cz - .25, x0 + .11, .6 + q * .12, cz + .25, '#fff1e2', 0) for q in range(4)]
def pumpkin(x, z, r, y=0):
    for i in range(8): t = i * math.tau / 8; ball(r * .62, x + math.cos(t) * r * .45, y + r * .62, z + math.sin(t) * r * .45, '#ff9a2e' if i % 2 else '#f5861c', (1, 1.05, 1), 10)
    rod(r * .1, r * .4, x, y + r * 1.35, z, '#4a9a48', 6)
def sunflower(x, z, h, s=1):
    rod(.03, h, x, h / 2, z, '#4fae5b', 6); ball(.17, x, h + .05, z + .03 * s, '#7a4a2a', (1, 1, .35), 12); [ball(.1, x + math.cos(t) * .23, h + .05 + math.sin(t) * .23, z, '#ffd02e', (1, 1, .3), 8) for t in [k * math.tau / 10 for k in range(10)]]; [ball(.16, x + q * .16, h * .5, z, '#5fbf5f', (1, .3, .6), 8) for q in (-1, 1)]
def props():
    for i, b in enumerate(BX):
        a, c, k = b['a'], b['b'], b['k']
        if k == 'hay': hay(a, c, i)
        elif k == 'crate': crate(a, c, i)
        elif k == 'planter': planter(a, c); box(a[0] + .06, a[1] + .5, a[2] + .08, c[0] - .06, c[1] - .04, c[2] - .08, '#4fae5b', .1)
        elif k == 'tree': tree(a, c, i)
        elif k == 'fence': fence(a, c)
        elif k == 'tractor': tractor(a, c)
        elif k == 'car': car(a, c, 0)
        elif k == 'bags': bags(a, c, i)
        elif k == 'tpost': grid(box(*a, *c, '#c98f5a', .02), 3)
        elif k == 'lrail':
            ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; L = c[ax] - a[ax]; m = (a[2 - ax] + c[2 - ax]) / 2; BB = lambda u0, u1, y0, y1, t: box(u0, y0, m - t, u1, y1, m + t, '#ffdca8', .012) if ax == 0 else box(m - t, y0, u0, m + t, y1, u1, '#ffdca8', .012)
            BB(a[ax], c[ax], c[1] - .1, c[1], .07); BB(a[ax], c[ax], a[1], a[1] + .1, .05); n = max(2, round(L / .3)); [BB(a[ax] + (q + .5) * L / n - .1, a[ax] + (q + .5) * L / n + .1, a[1] + .06, c[1] - .06, .03) for q in range(n)]
        elif k == 'bin': box(a[0], .12, a[2], c[0], 1.2, c[2], '#5fae8c', .07); box(a[0] - .03, 1.18, a[2] - .03, c[0] + .03, 1.4, c[2] + .03, '#4a9477', .06)
        elif k == 'cont' and c[1] > 2.2:
            for x in (a[0], c[0] - .12):
                for z in (a[2], c[2] - .12): box(x - .02, 0, z - .02, x + .14, c[1] + .01, z + .14, '#ffffff', .02)
            sign('DUAHAU', 'z', 1, c[2], (a[0] + c[0]) / 2, 1.2, 2.8, 1.3); sign('CAROT', 'z', -1, a[2], (a[0] + c[0]) / 2, 1.2, 2.8, 1.3)
    # kho thóc: viền trắng, chữ X cửa, đèn, gió gà
    W = '#fffaf0'; T = lambda x0, y0, z0, x1, y1, z1: box(min(x0, x1), y0, min(z0, z1), max(x0, x1), y1, max(z0, z1), W, .015)
    for x in (-26, -12): [T(x - .1, 0, z - .1, x + .1, 5.2, z + .1) for z in (-18, -6)]
    def trim(ax, c, o, u0, u1, y0, y1):  # viền quanh ô trống; o: phía ngoài
        for a, b, v0, v1 in ((u0 - .16, u0, max(0, y0 - .1), y1 + .16), (u1, u1 + .16, max(0, y0 - .1), y1 + .16), (u0, u1, y1, y1 + .16)) + (((u0, u1, y0 - .1, y0),) if y0 > .1 else ()): (T(a, v0, c, b, v1, c + o * .07) if ax == 'z' else T(c, v0, a, c + o * .07, v1, b))
    trim('z', -6, 1, -18.4, -15, 0, 3.1); trim('z', -6, 1, -24.2, -22.2, 4.15, 4.7); trim('z', -18, -1, -14, -12.8, 1.2, 2.4); trim('x', -12, 1, -15.6, -13.8, 0, 2.5); trim('x', -12, 1, -10.4, -8.4, 1, 2.4); trim('x', -26, -1, -13, -11, 3.9, 4.9)
    for u0, u1 in ((-20.3, -18.6), (-14.8, -13.1)):  # cánh cửa mở hai bên
        box(u0, .05, -5.93, u1, 3.0, -5.85, '#e85f4c', .02); [box(u0, y, -5.86, u1, y + .14, -5.8, W, .01) for y in (.05, 1.45, 2.86)]; [box(x, .05, -5.86, x + .14, 3.0, -5.8, W, .01) for x in (u0, u1 - .14)]
    sign('SAN', 'z', 1, -6, -16.7, 4.15, 2.4, 1.0); [lantern('z', 1, -6, u, 3.3) for u in (-20.8, -12.7)]; lantern('x', 1, -12, -12.4, 2.7)
    for z in (-15.5, -12, -8.5):  # xà ngang và đèn treo trong kho
        box(-25.7, 4.9, z - .1, -12.3, 5.1, z + .1, '#c98f5a', .02); rod(.012, .5, -16, 4.7, z, '#5a4a6a', 6); ball(.15, -16, 4.4, z, '#fff6d0', seg=10)
    rod(.03, 1, -14, 6, -8, '#5a4a6a', 6); ball(.32, -14, 6.6, -8, '#ffd34d', (1.2, 1, .4), 12); ball(.2, -13.7, 6.95, -8, '#ffd34d', (1, 1, .5), 10); ball(.09, -13.7, 7.18, -8, '#ff5a5a', (1.2, 1, .5), 8); cone(.06, 0, .16, (-13.46, 8, 6.95), mat('#ff9a2e', .6), v=8, rot=(0, math.pi / 2, 0)) if 0 else ball(.06, -13.5, 6.95, -8, '#ff9a2e', (1.6, .8, .6), 8)
    # chuồng gà
    trim('z', -11, 1, 24.4, 26, 0, 2.2 - .02); trim('x', 22, -1, -17, -15.4, 1.25, 1.75); trim('x', 29, 1, -16, -14.4, 1.25, 1.75); [T(x - .08, 0, z - .08, x + .08, 2.4, z + .08) for x in (22, 29) for z in (-18, -11)]
    for x, z, c in ((23.1, -12.2, '#fffaf0'), (27.8, -14.2, '#ffd9a0'), (20.6, -10.6, '#fffaf0'), (18, 6.0 - 1.2, '#ffd9a0')): ball(.2, x, .24, z, c, (1.2, 1, 1), 12); ball(.13, x + .2, .48, z, c, seg=10); ball(.05, x + .2, .62, z, '#ff5a5a', seg=6); ball(.045, x + .34, .47, z, '#ff9a2e', seg=6)
    # nhà vườn
    B1 = '#4f9fd8'; trim('z', 6, -1, 12.4, 14.1, 0, 2.4); trim('z', 6, -1, 17, 20, 1, 2.3); trim('z', 17, 1, 20, 21.7, 1.25, 1.75); trim('x', 10, -1, 12.6, 14.3, 0, 2.4); trim('x', 24, 1, 8.6, 10.8, 1, 2.3); trim('x', 24, 1, 13, 15, 1.25, 1.75); trim('x', 18.4, -1, 13.1, 14.9, 0, 2.4)
    awning('z', -1, 6, 11.6, 14.9, 2.95, B1, .9, .4); awning('z', -1, 6, 16.6, 20.4, 2.95, '#ff8fa8', .8, .35); sign('HOA', 'z', -1, 6, 22.3, 2.1, 1.6, .8); awning('x', 1, 24, 8.2, 11.2, 2.95, B1, .8, .35); window('z', 1, 17, 23, 1.75, .9, 1.2, W, B1) if 0 else None
    for x, z in ((14, 9), (20, 12), (15, 14)): rod(.012, .5, x, 2.95, z, '#5a4a6a', 6); cone(.26, .06, .2, (x, -z, 2.66), mat('#ff8fa8', .5), v=16); ball(.09, x, 2.56, z, '#fff6d0', seg=8)
    sign('KEM', 'x', 1, 10.3, 10.8, 1.8, 1.2, .8); sign('MEO', 'z', 1, 6.3, 22.2, 1.8, 1.6, .8); box(20.55, 5.05, 7.55, 21.85, 5.25, 8.85, W, .03)
    # nhà kính: gọng trắng
    for x in (-27, -23, -19, -15): [T(x - .09, 0, z - .09, x + .09, 2.95, z + .09) for z in (6, 16)]; box(x - .06, 2.78, 6, x + .06, 2.94, 16, W, .01)
    for z in (11,): [T(x - .09, 0, z - .09, x + .09, 2.95, z + .09) for x in (-27, -15)]
    trim('z', 6, -1, -22, -20.2, 0, 2.6); trim('z', 16, 1, -17.6, -15.9, 0, 2.6); trim('x', -15, 1, 11, 12.8, 0, 2.6); lantern('x', 1, -15, 10.4, 2.3)
    [pumpkin(-26.2 + (j % 2) * .3, 9.4 + j * .9, .2 + .05 * (j % 3)) for j in range(4)]
    # cối xay gió: mái chóp, cánh quạt to
    [T(x - .12, 0, z - .12, x + .12, 6, z + .12) for x in (-1.9, 1.9) for z in (-1.9, 1.9)]; box(-2.15, 5.9, -2.15, 2.15, 6.15, 2.15, W, .05); cone(3.0, 0, 2.6, (0, 0, 7.45), mat('#ff7a62', .7), v=4, rot=(0, 0, math.pi / 4)) if 0 else cone(2.7, .15, 2.4, (0, 0, 7.35), mat('#ff7a62', .7), v=16); ball(.28, 0, 8.7, 0, '#ffd34d', seg=12)
    trim('z', 1.9, 1, -.95, .95, 0, 2.4); trim('x', 1.9, 1, -.95, .95, 1.25, 1.75); trim('x', -1.9, -1, -.95, .95, 1.25, 1.75); awning('z', 1, 1.9, -1.3, 1.3, 2.75, B1, .8, .35); [window(ax, s, c, 0, 4.4, 1.0, 1.1, W, B1) for ax, s, c in (('z', 1, 1.9), ('x', 1, 1.9), ('x', -1, -1.9))]; sign('NGATU', 'z', -1, -1.9, 0, 1.7, .01, .01) if 0 else sign('TRADAO', 'z', -1, -1.9, 0, 1.7, 2.2, 1.1)
    rod(.16, .8, 0, 6.6, -2.35, '#8a5a3c', 12, (math.pi / 2, 0, 0)); ball(.3, 0, 6.6, -2.7, '#ffd34d', seg=12)
    for q in range(4):
        t = q * math.pi / 2 + .5; ux, uy = math.cos(t), math.sin(t); vx, vy = -uy, ux; me = bpy.data.meshes.new('cq'); V = []; F = []
        for r, w in ((.5, .1), (1.2, .62), (4.4, .72)): V += [(ux * r + vx * w, 2.62, 6.6 + uy * r + vy * w), (ux * r - vx * .1, 2.62, 6.6 + uy * r - vy * .1)]
        F = [(0, 1, 3, 2), (2, 3, 5, 4)]; me.from_pydata(V, [], F); me.materials.append(mat(('#fff6ea', '#ff9fb4')[q % 2], .8)); o = bpy.data.objects.new('cq', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .06; rod(.06, 4.2, ux * 2.3, 6.6 + uy * 2.3, -2.7, '#8a5a3c', 6, (0, math.pi / 2 - t, 0))
    # chòi canh: mái vải, thang trang trí, cờ
    for x, z in ((9.1, -16.9), (13.9, -16.9), (9.1, -12.1), (13.9, -12.1)): rod(.06, 2.4, x, 4.6, z, '#c98f5a', 8)
    cone(3.9, .1, 1.5, (11.5, 14.5, 6.5), mat('#6fc6e8', .8), v=4, rot=(0, 0, math.pi / 4)); ball(.2, 11.5, 7.35, -14.5, '#ffd34d', seg=10); sign('HEM', 'z', 1, -12.0, 13.2, 2.75, .9, .6) if 0 else None
    # vườn: luống rau, bí, hướng dương, bù nhìn
    for z in (-15.5, -13.2, -10.9):
        for j in range(5): x = -3.6 + j * 1.6; ball(.24, x, .1, z, ('#6fcf6a', '#8fdc7a')[j % 2], (1, .8, 1), 8); j % 2 and pumpkin(x + .5, z + .3, .22)
    for j in range(11): sunflower(-30.9 + j * .0, 8 + j * 1.2, 1.5 + .25 * (j % 3), 1) if 0 else sunflower(-29.6 + j * 1.15, 21.3, 1.5 + .25 * (j % 3), -1); sunflower(9 + j * 1.3, -21.4, 1.6 + .2 * (j % 3), 1)
    [pumpkin(x, z, r) for x, z, r in ((-10.6, -5.2, .34), (-10, -4.7, .24), (9.3, 5.2, .3), (24.9, 17.8, .36), (25.6, 17.3, .26), (3.0, -3.0, .3), (-2.9, 3, .34), (20.8, -10.4 - .6, .3), (-14.3, 15.4 + 1.2, .34), (-29, 4.2, .4), (-28.2, 4.6, .28))]
    bx0, bz0 = -13.2, 9; rod(.05, 1.9, bx0, .95, bz0, '#8a5a3c', 8); rod(.04, 1.4, bx0, 1.45, bz0, '#8a5a3c', 8, (math.pi / 2, 0, 0)); box(bx0 - .17, .95, bz0 - .3, bx0 + .17, 1.6, bz0 + .3, '#6fa8dc', .08); ball(.24, bx0, 1.9, bz0, '#ffe2b0', seg=12); cone(.4, .16, .1, (bx0, -bz0, 2.08), mat('#e0a04a', .9), v=16); cone(.2, .1, .26, (bx0, -bz0, 2.24), mat('#e0a04a', .9), v=16)
    bunting((-12, 5.0, -8.5), (-1.9, 5.7, -1.9), 16, 1); bunting((1.9, 5.7, 1.9), (10, 4.4, 6.4), 14, .9); bunting((1.9, 5.7, -1.9), (9.1, 5.4, -12.1), 16, 1); bunting((-1.9, 5.7, 1.9), (-15, 3.3, 6.2), 18, 1.1)
    # hàng rào ngoài có tán lá, đồi và cây xa
    for i in range(34): x = -31 + i * 1.88; [blob(.8 + .25 * R.random(), (x, -s * 22.5, 2.5 + .3 * R.random()), ('#5fae55', '#74c062', '#8ccf6e')[(i + (s > 0)) % 3], .16, 10, seed=i * 2 + s) for s in (-1, 1)]
    for i in range(23): z = -21 + i * 1.9; [blob(.8 + .25 * R.random(), (s * 32.5, -z, 2.5 + .3 * R.random()), ('#5fae55', '#74c062', '#8ccf6e')[(i + (s > 0)) % 3], .16, 10, seed=i * 3 + s) for s in (-1, 1)]
    for i in range(16): t = i * math.tau / 16; ball(1, math.cos(t) * 66, -4, math.sin(t) * 56, ('#9fcf6a', '#86bf62', '#b5d978')[i % 3], (18, 9 + 3 * (i % 3), 16), 16)
    for i in range(24): t = i * math.tau / 24 + R.random() * .1; x, z = math.cos(t) * (45 + R.random() * 6), math.sin(t) * (35 + R.random() * 6); [blob(2.8 + R.random() * 1.4, (x + R.uniform(-2, 2), -(z + R.uniform(-2, 2)), 3.4 + j * 2.4), ('#6fb858', '#8cc862', '#ffb35a', '#f79a4a')[(i + j) % (4 if i % 4 == 0 else 2)], .15, 12, seed=i * 3 + j) for j in range(2)]
    for x, z, y, col, r in ((-48, -40, 22, '#ffd34d', 4.4), (46, 38, 25, '#ff8fa8', 4.8)): ball(r, x, y, z, col, (1, 1.1, 1), 20); box(x - .8, y - r - 2.6, z - .8, x + .8, y - r - 1.4, z + .8, '#b9764a', .1)
LAMPS = [(-16, 4.2, -12, 120), (-22.5, 2.2, -10, 60), (14, 2.4, 9, 60), (20, 2.4, 12, 60), (25.5, 2.1, -14.5, 55), (21.6, 2.4, 14, 95), (14, 2.4, 14.2, 60), (0, 2.5, 0, 40), (26, 1.9, -3.3, 28), (-22, 4.7, -8.5, 40), (-21, 2.5, 11, 50)]
CAMS = (((-30, 1.6, 2), (0, 2.5, -4)), ((2, 1.6, 20), (0, 2, 0)), ((24, 1.6, -7), (0, 2, 2)), ((0, 34, 34), (0, 0, 1)), ((-13.5, 1.6, -9), (-26, 2.4, -13)), ((11.5, 5, -14), (0, 0, 4)))
S.cycles.sample_clamp_indirect = .5; S.cycles.sample_clamp_direct = 0; S.cycles.blur_glossy = 1  # phòng kín hay loang lổ vì vài tia quá sáng
def sky(): world('#ffd9c9', .82); sun((math.radians(56), math.radians(8), math.radians(-52)), 4.4, '#ffc98a', .05); sun((math.radians(-46), 0, math.radians(-52)), .7, '#b7a2ff', .6)
