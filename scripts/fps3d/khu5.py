# Đồ vật, cây, cảnh xa và đèn của ba sân có vật chạy trong public/game/fps-san5.js: mo (mỏ pha lê), bien (làng biển), deo (núi tuyết có cáp treo). Nạp từ khu.py, sau khu4.py
PL = ('#a46bff', '#5fd8ff', '#ff7fd0', '#7f8cff'); _vat4 = dovat4; _dovat = dovat
def dovat(k, a, c, i):  # đồ đặt trên thềm cao: dựng ở mặt đất rồi nhấc cả cụm lên
    y = a[1]
    if y < .01: return _dovat(k, a, c, i)
    old = set(bpy.data.objects); n = len(Q); _dovat(k, (a[0], 0, a[2]), (c[0], c[1] - y, c[2]), i); bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o not in old: o.location.z += y
    for j in range(n, len(Q)): p, *r = Q[j]; Q[j] = ([(x, v + y, z) for x, v, z in p], *r)
def phale(x, z, h, r, col, y=0, n=6, e=.55, seed=0):  # cụm pha lê mọc xoè, sáng nhẹ từ trong
    for q in range(n):
        t = q * 2.4 + seed; k = 1 if q == 0 else .45 + .35 * ((q * 7 + seed) % 5) / 5; d = 0 if q == 0 else r * .62; hh = h * k; w = r * (.5 if q == 0 else .34); tx, tz = math.cos(t) * .28 * (q > 0), math.sin(t) * .28 * (q > 0); cc = PL[(PL.index(col) + (q == 3)) % 4]
        p0 = Vector((x + math.cos(t) * d, y, z + math.sin(t) * d)); ax = Vector((tx, 1, tz)).normalized(); m = p0 + ax * hh * .72; o = beam(tuple(p0), tuple(m), w, cc, 6); lit(o, cc, e); q_ = Vector((ax.x, -ax.z, ax.y)).to_track_quat('Z', 'Y').to_euler(); o = cone(w, .01, hh * .28, (m.x + ax.x * hh * .14, -(m.z + ax.z * hh * .14), m.y + ax.y * hh * .14), mat(cc, .4), v=6, rot=q_); lit(o, cc, e + .25)
def thong(x, z, i, k=1):  # thông phủ tuyết
    rod(.2 * k, 1.5 * k, x, .7 * k, z, '#8a5a44', 10)
    for q in range(4): r = (1.25 - q * .27) * k; y = (1.55 + q * .85) * k; cone(r, r * .25, .95 * k, (x, -z, y), mat(('#3f9a78', '#4aa884')[q % 2], .8), v=12); cone(r * .8, r * .2, .5 * k, (x, -z, y + .28 * k), mat('#f6fbff', .9), v=12)
    ball(.16 * k, x, 4.75 * k, z, '#ffd34d', seg=8)
def cay4(x, z, i):
    if SID == 'deo': return thong(x, z, i)
    if SID == 'mo':
        if i % 2:  # xương rồng tròn trịa, có hoa
            rod(.34, 2.7, x, 1.35, z, '#5fae6a', 12, bev=.15); ball(.34, x, 2.7, z, '#5fae6a', seg=12); [(beam((x, y, z), (x + s * .75, y, z), .19, '#6fbe78', 8), ball(.2, x + s * .75, y, z, '#6fbe78', seg=8), beam((x + s * .75, y, z), (x + s * .75, y + .8, z), .19, '#6fbe78', 8), ball(.19, x + s * .75, y + .8, z, '#6fbe78', seg=8), ball(.12, x + s * .75, y + 1.0, z, '#ff7fb0', seg=6)) for s, y in ((-1, 1.2), (1, 1.6))]; ball(.17, x, 3.05, z, '#ffd34d', seg=8); return
        rod(.2, 3.2, x, 1.6, z, '#9a5f48', 10); [beam((x, 2.7, z), (x + dx, 3.7, z + dz), .09, '#9a5f48') for dx, dz in ((-.9, .3), (.9, -.2), (.1, .9))]; [blob(r, (x + dx, -(z + dz), y), c, .15, 12, seed=i + q) for q, (dx, dz, y, r, c) in enumerate(((0, 0, 4.4, 1.2, '#ffb04a'), (-1.1, .4, 4.0, .9, '#ff8f4a'), (1.1, -.3, 4.1, .95, '#ffc86a'), (.1, 1.1, 4, .8, '#f27a4a')))]; return
    if i % 3 == 0: rod(.2, 4.2, x, 2.1, z, '#b9845a', 10); [beam((x, 4.2, z), (x + math.cos(t) * 1.9, 3.7 + .25 * (q % 2), z + math.sin(t) * 1.9), .13, ('#4fae5b', '#6fc46a')[q % 2], 6) for q in range(8) for t in [q * math.tau / 8]]; return
    rod(.22, 2.4, x, 1.2, z, '#a8806a', 10); [blob(r, (x + dx, -(z + dz), y), c, .15, 12, seed=i + q) for q, (dx, dz, y, r, c) in enumerate(((0, 0, 3.6, 1.2, '#8fb878'), (-.8, .3, 3.1, .85, '#a4c88c'), (.85, -.2, 3.2, .85, '#7fac6c')))]; [ball(.11, x + math.cos(q * 1.9), 2.9 + .3 * (q % 3), z + math.sin(q * 1.9), '#ff7fb8', seg=6) for q in range(6)]
def thuyen_(a, c, i):  # thuyền nhỏ kéo lên bờ
    cx, cz = mid(a, c); W, D, H = c[0] - a[0], c[2] - a[2], c[1]; col = ('#5b9bf0', '#ff7a7a', '#ffc43d', '#4fc0a0')[i % 4]; box(a[0] + .5, .25, a[2] + .15, c[0] - .5, H * .6, c[2] - .15, col, .14); [ball(1, x, H * .42, cz, col, (.75, H * .22, D * .42), 14) for x in (a[0] + .7, c[0] - .7)]; box(a[0] + .3, H * .56, a[2] + .1, c[0] - .3, H * .68, c[2] - .1, '#fff8ef', .05); box(cx - .45, H * .6, a[2] + .3, cx + .55, H, c[2] - .3, '#fff8ef', .06); box(cx - .5, H - .08, a[2] + .22, cx + .6, H + .02, c[2] - .22, col, .03); [box(x - .1, 0, a[2], x + .1, .3, c[2], '#9a6a48', .02) for x in (a[0] + .9, c[0] - .9)]
def dovat4(k, a, c, i):
    cx, cz = mid(a, c); W, D, H = c[0] - a[0], c[2] - a[2], c[1]; al = W > D; RZ = (math.pi / 2, 0, 0); RX = (0, math.pi / 2, 0)
    if k == 'phale': box(a[0] + .1, 0, a[2] + .1, c[0] - .1, .35, c[2] - .1, '#a98fa8', .15); phale(cx, cz, H * 1.25, min(W, D) * .5, PL[i % 4], .1, 7, .55, i)
    elif k == 'goong':  # xe goòng chở pha lê
        b0 = .42; [box(a[0] + .08, y0, a[2] + .1, c[0] - .08, y1, c[2] - .1, col, .05) for y0, y1, col in ((b0, H - .12, ('#b9764a', '#7f8cb8')[i % 2]), (H - .22, H - .06, '#ffd34d'))]; [rod(.27, .14, x, .27, z, '#4a4264', 16, RZ, .03) for x in (a[0] + .5, c[0] - .5) for z in (a[2] + .1, c[2] - .1)]; [lit(ball(.25, a[0] + .35 + q * (W - .7) / 5, H - .08, cz + (-.3, .2, .05)[q % 3], PL[q % 4], (1, .8, 1), 6), PL[q % 4], .5) for q in range(6)]; [box(x - .06, b0, a[2] + .06, x + .06, H - .1, c[2] - .06, '#5a4a6a', 0) for x in (a[0] + .4, c[0] - .4)]
    elif k == 'noi':  # máy sàng quặng
        box(a[0] + .1, 0, a[2] + .1, c[0] - .1, .5, c[2] - .1, '#7f8cb8', .06); r = min(W, D) * .42; rod(r, W * .8, cx, 1.35, cz, '#ffc43d', 24, RX, .08); [rod(r + .04, .14, cx + q * W * .25, 1.35, cz, '#5a4a6a', 24, RX) for q in (-1, 0, 1)]; [box(x - .12, .4, cz - .7, x + .12, 1.5, cz + .7, '#5a6288', .03) for x in (a[0] + .25, c[0] - .25)]; cone(.5, .9, .6, (cx, -cz, H - .1), mat('#ff7a5c', .6), v=16)
    elif k == 'sap':  # sạp cá mái sọc
        [rod(.06, H - .25, x, (H - .25) / 2, z, '#ffffff', 6) for x in (a[0] + .12, c[0] - .12) for z in (a[2] + .12, c[2] - .12)]; box(a[0] + .1, 0, a[2] + .2, c[0] - .1, .95, c[2] - .2, '#8fc4ea', .05); box(a[0] + .02, .92, a[2] + .1, c[0] - .02, 1.05, c[2] - .1, '#fff8ef', .03); n = max(3, int((W if al else D) / .5)); L = W if al else D; cs = (('#4fa8e0', '#ffffff'), ('#ff7a7a', '#ffffff'))[i % 2]
        for q in range(n): u0, u1 = q * L / n, (q + 1) * L / n; box(*((a[0] + u0, H - .28, a[2] - .12, a[0] + u1, H - .1, c[2] + .12) if al else (a[0] - .12, H - .28, a[2] + u0, c[0] + .12, H - .1, a[2] + u1)), cs[q % 2], .03)
        box(a[0] + .2, 1.05, a[2] + .25, c[0] - .2, 1.75, c[2] - .25, '#dff0fa', .08); [ball(.13, a[0] + .4 + q * (W - .8) / 6, 1.8, cz + .2 * (q % 2 * 2 - 1), ('#ff9f7a', '#9fd8ff', '#ffd34d')[q % 3], (1.7, .6, .8), 8) for q in range(7)]
    elif k == 'thapchuong':  # nhà thờ trắng, vòm xanh, chuông vàng
        Y = [(0, 3.0, 0), (3.0, 4.9, .25)]; [grid(box(a[0] + e, y0, a[2] + e, c[0] - e, y1, c[2] - e, '#ffffff', .05), 4) for y0, y1, e in Y]; box(a[0] - .08, 2.95, a[2] - .08, c[0] + .08, 3.12, c[2] + .08, '#6fb4e8', .03); [box(x - .28, 4.9, z - .28, x + .28, 6.3, z + .28, '#ffffff', .04) for x in (a[0] + .6, c[0] - .6) for z in (a[2] + .6, c[2] - .6)]; box(a[0] + .2, 6.3, a[2] + .2, c[0] - .2, 6.6, c[2] - .2, '#ffffff', .05); ball(1.65, cx, 6.6, cz, '#4f9fe0', (1, .95, 1), 24); ball(.22, cx, 8.35, cz, '#ffd34d', seg=10); cone(.55, .3, .7, (cx, -cz, 5.6), mat('#ffd34d', .35), v=16); ball(.14, cx, 5.2, cz, '#d9a020', seg=8)
        for ax, s, C_, u in (('x', -1, a[0], cz), ('x', 1, c[0], cz), ('z', 1, c[2], cx), ('z', -1, a[2], cx)): bx(ax, s, C_, u - .6, u + .6, 0, 2.1, .06, '#4f9fe0', .05); rod(.6, .1, *at(ax, C_, s, u, 2.1, .03), '#4f9fe0', 18, RX if ax == 'x' else RZ); lit(rod(.42, .1, *at(ax, C_ - s * .25, s, u, 4.0, .02), '#ffffff', 18, RX if ax == 'x' else RZ), '#ffe08a', .8)
    elif k == 'thuyennho': thuyen_(a, c, i)
    elif k == 'chuoi':  # lều bãi biển: sọc, phao, dù
        box(a[0] + .1, 0, a[2] + .1, c[0] - .1, 2.2, c[2] - .1, '#fff8ef', .06); n = 9; [box(a[0] + .1 + q * (W - .2) / n, .05, a[2] + .07, a[0] + .1 + (q + 1) * (W - .2) / n, 2.15, c[2] - .07, '#ff8fa8', 0) for q in range(0, n, 2)]; hip(a[0], a[2], c[0], c[2], 2.2, .8, '#ffd34d', .25, False); [(rod(.42, .12, x, 1.3, z, '#ffffff', 20, RZ), rod(.2, .15, x, 1.3, z, '#5fb0ea', 16, RZ)) for x, z in ((a[0] + 1.3, c[2] + .0), (c[0] - 1.3, a[2] - .0))]
    elif k == 'van': [box(a[0] + .1 + q * (W - .2) / 5, .1, a[2] + .15, a[0] + .02 + (q + 1) * (W - .2) / 5, H, c[2] - .15, ('#ff7fa8', '#ffd34d', '#5fb0ea', '#8fd880', '#b58cff')[q], .1) for q in range(5)]; box(a[0], 0, a[2], c[0], .25, c[2], '#b9764a', .03)
    elif k == 'nguoituyet':
        r = min(W, D) * .5; ball(r, cx, r * .72, cz, '#ffffff', (1, .85, 1), 20); ball(r * .68, cx, H * .68, cz, '#ffffff', seg=18); ball(.1, cx, H * .7, cz + r * .7, '#ff8a2b', (1, 1, 3), 8); [ball(.075, cx + s * .22, H * .78, cz + r * .6, '#3a2a3c', seg=8) for s in (-1, 1)]; [ball(.07, cx, H * y, cz + r * 1.0 * k_, '#ff5f7e', seg=8) for y, k_ in ((.42, .97), (.3, 1.0))]; rod(r * .62, .16, cx, H * .5, cz, '#ff5f7e', 18, bev=.04); rod(.42, .08, cx, H * .68 + r * .6, cz, '#4f7fc0', 16); rod(.3, .45, cx, H * .68 + r * .6 + .25, cz, '#4f7fc0', 16); [beam((cx + s * r * .55, H * .55, cz), (cx + s * r * .98, H * .8, cz + .2), .05, '#8a5a3c') for s in (-1, 1)]
    elif k == 'cui':
        n = max(3, int(D / .36)); rr = D / n / 2
        for q in range(4):
            for p in range(n - q % 2): z = a[2] + rr * (1 + q % 2) + p * rr * 2; y = rr + q * rr * 1.8; y + rr < H + .05 and (rod(rr * .97, W - .1, cx, y, z, ('#b9764a', '#a8683a')[(p + q) % 2], 10, RX), rod(rr * .72, W - .04, cx, y, z, '#f0cf9c', 10, RX))
        box(a[0], H - .1, a[2], c[0], H + .04, c[2], '#ffffff', .06); [box(x - .08, 0, a[2], x + .08, H, c[2], '#8a5a3c', .02) for x in (a[0] + .1, c[0] - .1)]
    elif k == 'xetruot':  # xe trượt tuyết có động cơ
        col = ('#ff6f7f', '#4fa8e0', '#ffc43d')[i % 3]; box(a[0] + .2, .35, a[2] + .35, c[0] - .5, .8, c[2] - .35, col, .15); box(a[0] + .9, .8, a[2] + .45, c[0] - .7, 1.05, c[2] - .45, '#4a4264', .1); ball(.55, a[0] + .6, .78, cz, col, (1.1, .6, .9), 14); box(a[0] + .5, 1.0, a[2] + .4, a[0] + .6, H, c[2] - .4, '#bfe6ff', .03); [(box(a[0], .05, z - .08, c[0] - .2, .15, z + .08, '#5a6288', .03), beam((a[0] + .1, .1, z), (a[0] - .0, .35, z), .06, '#5a6288'), rod(.04, .4, a[0] + .7, .25, z, '#5a6288', 6)) for z in (a[2] + .15, c[2] - .15)]; box(c[0] - 1.1, .05, cz - .3, c[0] - .1, .45, cz + .3, '#3a2a3c', .1)
    elif k == 'da' and SID == 'deo': _vat4(k, a, c, i); [ball(.5, a[0] + W * u, H * .9, a[2] + D * v, '#ffffff', (1.5, .35, 1.4), 12) for u, v in ((.35, .4), (.65, .6), (.5, .25))]
    else: return _vat4(k, a, c, i)
    return True
def nuixa(X, Z, n, r, cols, h, snow=None, w=12):
    for i in range(n): t = i * math.tau / n + .15; k = 1 / max(abs(math.cos(t)) / (X + r), abs(math.sin(t)) / (Z + r)); x, z = math.cos(t) * k, math.sin(t) * k; H = h * (.7 + .5 * ((i * 5) % 4) / 3); cone(w, w * .12, H, (x, -z, H / 2 - 2), mat(cols[i % len(cols)], .9), v=7, rot=(0, 0, i)); snow and cone(w * .55, w * .15, H * .43, (x, -z, H * .8 - 2), mat(snow, .9), v=7, rot=(0, 0, i))
def xa_mo(X, Z):
    for z in (6.4, 7.6): box(-X, .0, z - .05, X, .13, z + .05, '#8f9ac0', 0)
    n = int(X * 2 / .9); [box(-X + .2 + q * .9, 0, 5.9, -X + .55 + q * .9, .07, 8.1, ('#a8683a', '#945a34')[q % 2], 0) for q in range(n)]
    for s in (-1, 1):  # miệng hầm tàu hai đầu sân
        x = s * X; box(min(x, x - s * .05), 0, 5.7, max(x, x - s * .05), 3, 8.3, '#2a1c38', 0); rod(1.3, .1, x, 3, 7, '#2a1c38', 24, (0, math.pi / 2, 0)); [box(x - .25, 0, z - .22, x + .25, 3.1, z + .22, '#b9764a', .04) for z in (5.45, 8.55)]
        for q in range(9): t = math.pi * q / 8; box(x - .3, 3.0 + math.sin(t) * 1.5 - .25, 7 + math.cos(t) * 1.55 - .25, x + .3, 3.0 + math.sin(t) * 1.5 + .25, 7 + math.cos(t) * 1.55 + .25, ('#e0b08a', '#cf9a78')[q % 2], .06)
        lit(ball(.16, x - s * .4, 4.9, 7, '#ffffff', seg=10), '#ff7a5a', 2); phale(x + s * 1.5, 10.6, 3.4, 1.1, PL[s > 0], 2.6, 5, .6, 2)
    for i in range(54):  # vách hẻm núi quanh sân
        t = i * math.tau / 54; h = 5 + (i * 7 % 5) * 1.1; w = 3.0 + (i % 3) * .5; ra = max(4, w * (abs(math.cos(i * .7)) + abs(math.sin(i * .7))) + .2); k = 1 / max(abs(math.cos(t)) / (X + ra), abs(math.sin(t)) / (Z + ra)); x, z = math.cos(t) * k, math.sin(t) * k; [box(x - w * e, y0 * h, z - w * e, x + w * e, y1 * h, z + w * e, c, .3, rot=i * .7) for y0, y1, e, c in ((-.1, .42, 1, '#d98f6a'), (.42, .74, .88, '#eeb088'), (.74, 1, .72, '#cf7f62'))]
        i % 4 == 0 and phale(x * .965, z * .965, 2.4, .8, PL[i // 4 % 4], h * .55, 4, .7, i)
    nuixa(X, Z, 15, 32, ('#e59a72', '#d9855f', '#f0b48a'), 24, None, 14)
    for i, (x, z, h, r) in enumerate(((-52, -40, 16, 4), (50, -42, 20, 4.6), (54, 34, 14, 3.8), (-50, 40, 18, 4.2))): phale(x, z, h, r, PL[i], 0, 7, .8, i)
    [lit(box(x - .09, 2.5, z - .09, x + .09, 2.8, z + .09, '#ffffff', .02), '#ffd98a', 2) for x, z in ((-5.6, -3.0), (-.6, -3.0), (4.6, -3.0), (-5.6, 2.6), (.2, 2.6), (4.9, 2.6))]
    [phale(x, z, h, r, PL[q % 4], y, 5, .7, q) for q, (x, z, h, r, y) in enumerate(((12.3, -25, 2, .5, 0), (27.8, -24.8, 2.2, .5, 0), (11.3, -19, 1.4, .4, 4.6), (20, -11.3, 1.5, .4, 4.6), (28.7, -17, 1.4, .4, 4.6), (15.4, -25.7, 1.8, .5, 4.6), (-9.3, -18.2, 1.3, .35, 1.76), (4.3, -18, 1.1, .35, 1.76)))]
    sign('SAN', 'z', -1, 9, 20, 2.35 + .5, 2.2, .6) if 0 else None; bunting((-7, 6.4, 3.2), (-2.6, 5.8, 13), 14, .8); bunting((6, 5.2, -3.4), (11.2, 5.4, -11), 12, .8)
def xa_bien(X, Z):
    for x0, z0, x1, z1 in ((-150, -140, -X - .5, 140), (-X - .5, Z + .5, 150, 140)): grid(box(x0, -.8, z0, x1, -.4, z1, '#4fb8e4', 0), 6)
    box(X + .5, -.5, -140, 150, -.1, Z + .5, '#cfe0b0', 0); box(-X - .5, -.5, -140, X + .5, -.1, -Z - .5, '#cfe0b0', 0); doi(X, Z, ('#bcd89a', '#a8cc8a', '#d0e0a8')) if 0 else None
    for i in range(26):  # làng trắng trên đồi phía đông và bắc
        q = i % 13; u = q * 7.2; x, z = (X + 8 + (i // 13) * 9, -Z + 2 + q * 4.6) if i < 13 or i % 2 else (-X + 20 + u * .9, -Z - 9); y = (2 + (i // 13) * 5 + (i * 3 % 4)); w = 2.6 + (i % 3) * .4; h = 4 + (i * 5 % 3); box(x - w, 0, z - w, x + w, y + h, z + w, ('#ffffff', '#fff6ea', '#eef6ff')[i % 3], .1); i % 3 == 0 and ball(w * .8, x, y + h, z, '#4f9fe0', (1, .8, 1), 16); [box(x + p * 1.3 - .4, y + h - 2.6, z - w - .05, x + p * 1.3 + .4, y + h - 1.4, z + w + .05, '#5fa8e0', 0) for p in (-1, 1)]; [box(x - w - .05, y + h - 2.6, z + p * 1.3 - .4, x + w + .05, y + h - 1.4, z + p * 1.3 + .4, '#5fa8e0', 0) for p in (-1, 1)]
    vanh(X, Z, 46, 3.4, lambda i, x, z: blob(1.5 + .6 * R.random(), (x, -z, 2.6), ('#8fc078', '#a8d08c', '#ff8fc0')[i % 5 % 3], .15, 12, seed=i) if x > X or z < -Z else None)
    for i, (x, z, k) in enumerate(((-70, -20, 1.3), (-64, 30, 1.1), (-20, 62, 1.3), (22, 70, 1.6), (-90, 60, 1.6), (54, 58, 1.2))):
        if i % 3 == 2: ball(8 * k, x, -2.4, z, '#f0dca0', (1, .4, 1), 16); blob(4.4 * k, (x, -z, 2), '#8fc078', .2, 12, seed=i); continue
        box(x - 4 * k, -.6, z - 1.5 * k, x + 4 * k, 1.4 * k, z + 1.5 * k, ('#ff7a7a', '#5b9bf0', '#ffc43d')[i % 3], .3); rod(.15, 8 * k, x, 5 * k, z, '#b9764a', 8); [beam((x + .3, y * k, z), (x + (9 - y) * .5 * k, y * k, z), .5 * k, '#ffffff', 6) for y in (2.5, 3.5, 4.5, 5.5, 6.5, 7.5)]
    for s in (-8.0, -3.0): [box(s - .14, 0, -Z + q * 2.0 + .03, s + .14, .12, -Z + (q + 1) * 2.0 - .03, ('#e8d8c8', '#f6eadc')[q % 2], .04) for q in range(int(Z))]  # bờ lạch
    [box(-7.4 + .9 * (i * 7 % 5), .005, -27 + i * 1.9, -6.6 + .9 * (i * 7 % 5), .012, -26.94 + i * 1.9, '#d8f4ff', 0) for i in range(28)]
    k = 0
    for i, b, kk in TB:  # nhà đặc: viền mái, cửa sổ xanh, cửa ra vào, giàn hoa giấy
        if kk[:2] != ['plaster', '#ffffff'] or len(kk) < 4 or kk[2] != 'plaster': continue
        a, c = b['a'], b['b']; k += 1; col = kk[3]; [box(*q, '#ffffff', .04) for q in ((a[0] - .06, c[1] - .02, a[2] - .06, c[0] + .06, c[1] + .22, a[2] + .16), (a[0] - .06, c[1] - .02, c[2] - .16, c[0] + .06, c[1] + .22, c[2] + .06), (a[0] - .06, c[1] - .02, a[2] + .16, a[0] + .16, c[1] + .22, c[2] - .16), (c[0] - .16, c[1] - .02, a[2] + .16, c[0] + .06, c[1] + .22, c[2] - .16))]
        for j, (ax, s, C_, u0, u1) in enumerate(faces(b, a[1] + 1.4)):
            if u1 - u0 < 2 or (ax == 'x' and abs(C_ + s * .3) > XM) or (ax == 'z' and abs(C_ + s * .3) > ZM): continue
            n = max(1, int((u1 - u0) / 2.4))
            for q in range(n):
                u = u0 + (q + .5) * (u1 - u0) / n
                if q == (j + k) % n: bx(ax, s, C_, u - .55, u + .55, a[1], a[1] + 2.1, .07, col if col != '#ffffff' else '#6fb4e8', .03); [ball(.2 + .06 * (e % 3), *at(ax, C_, s, u - .8 + e * .32, a[1] + 2.25 + .12 * (e % 2), .08), ('#ff6fb0', '#ff94c8')[e % 2], seg=8) for e in range(6)]
                else: window(ax, s, C_, u, a[1] + 1.6, .9, 1.05, '#ffffff', '#4f9fe0', j % 2 == 0, False)
    ball(1.5, 27, 5.8, -23.5, '#4f9fe0', (1, .9, 1), 22); ball(.18, 27, 7.25, -23.5, '#ffd34d', seg=8)
    sign('KEM', 'x', -1, 28, 8.4, 3.6, 2.4, .7); sign('CAPHE', 'z', 1, -2, 9.6, 4.0, 2.2, .6) if 0 else None
    bunting((9.5, 2.9, 14), (28, 2.9, 17.6), 22, .3); bunting((9.5, 2.9, 28.6), (28, 2.9, 25), 22, .3); bunting((17, 4.4, -18), (28.6, 6.5, -13), 16, .7); bunting((-22.2, 2.6, 4), (-8, 4.2, 4.8), 16, .5)
def xa_deo(X, Z):
    vanh(X, Z, 58, 2.4, lambda i, x, z: thong(x, z, i, 1.0 + .35 * R.random())); vanh(X, Z, 34, 9, lambda i, x, z: thong(x, z, i, 1.7 + .5 * R.random()))
    nuixa(X, Z, 15, 34, ('#8fa8dc', '#a3b8e6', '#7f9ad4'), 40, '#ffffff', 19); box(-150, -.6, -140, 150, -.12, 140, '#f0f6ff', 0)
    for j, (x0, x1, z) in enumerate(((-40.6, 40.6, -8), (-21.4, 43.4, 9))):  # dây cáp và đèn nhỏ dọc dây
        y = 5.25 + 4.13; beam((x0, y, z), (x1, y, z), .05, '#5a6288', 6)
        for x in (x0, x1): rod(.95, .14, x, y, z, '#ffd34d', 24, bev=.03); rod(.35, .24, x, y, z, '#ff6f91', 16); rod(.12, .5, x, y + .2, z, '#5a6288', 8)
    for v, c in enumerate(THU):
        if not c.get('ben'): continue
        x0, z0, x1, z1, h = c['t']; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; giua = z1 - z0 < 4.2; col = ('#ff6f91', '#5fb0ea')[v // 3]; zc = (-8, 9)[v // 3]
        if giua:  # trụ giữa: cột cao ở mép ngoài, tay với ra đỡ dây
            z = z1 - .2 if zc < cz else z0 + .2; [rod(.13, 4.9, x, h + 2.45, z, col, 10) for x in (cx - .5, cx + .5)]; box(cx - .75, h + 4.7, min(z, zc) - .2, cx + .75, h + 4.95, max(z, zc) + .2, col, .05); [rod(.16, .5, cx + q * .5, h + 4.3, zc, '#ffd34d', 12, (math.pi / 2, 0, 0)) for q in (-1, 0, 1)]; box(cx - .3, h + 4.4, zc - .08, cx + .3, h + 4.72, zc + .08, '#5a6288', 0)
        else:  # nhà ga: mái vòm màu, bánh đà lộ ra phía ngoài
            [rod(.09, 4.9, x, h + 2.45, z, '#ffffff', 8) for x in (x0 + .12, x1 - .12) for z in (z0 + .12, z1 - .12)]; box(x0 - .2, h + 4.85, z0 - .2, x1 + .2, h + 5.0, z1 + .2, '#ffffff', .04); q = [(x0 - .3, h + 5, z0 - .3), (x1 + .3, h + 5, z0 - .3), (x1 + .3, h + 6.1, cz), (x0 - .3, h + 6.1, cz)]; w = [(x0 - .3, h + 5, z1 + .3), (x1 + .3, h + 5, z1 + .3), (x1 + .3, h + 6.1, cz), (x0 - .3, h + 6.1, cz)]; slope(q, 'tile', col); slope(w, 'tile', col); [ball(.3, x0 + .2 + e * (x1 - x0 - .4) / 4, h + 6.12, cz, '#ffffff', (1.6, .5, 1.2), 10) for e in range(5)]
        [lit(ball(.1, x, h + 2.9, z, '#ffffff', seg=8), '#ffd98a', 2) for x in (x0 + .3, x1 - .3) for z in (z0 + .2, z1 - .2)] if not giua else None
    for i, b, k in TB:  # tuyết trên mái và nóc tường
        a, c = b['a'], b['b']
        if len(k) > 3 and k[2] == 'tile': s = min(c[0] - a[0], c[2] - a[2]); hh = min(2.6, s * .27); cx, cz = mid(a, c); ball(1, cx, c[1] + hh * .72, cz, '#ffffff', ((c[0] - a[0]) * .2, hh * .4, (c[2] - a[2]) * .13), 18)
    [ball(1, x, .02, z, '#ffffff', (r, .16, r * .8), 14) for x, z, r in ((-30, -12, 1.6), (-8, 6, 1.3), (18, -20, 1.8), (30, 8, 1.4), (-36, 14, 1.7), (8, 29, 1.6), (40, -20, 1.5), (-16, 25, 1.3), (-2, -27, 1.8), (-31, -2, 1.2), (24, 16, 1.5))]
    bunting((-31, 4.4, 24), (-3.6, 7.6, 27), 24, 1.2); bunting((22, 5, -15.5), (34, 8.2, -10), 16, .9); sign('CAPHE', 'x', -1, 22, -18.3, 3.9, 2.6, .7)
DEN4 = {'mo': [(3.6, 190, '#cfa8ff', (17, -20), (24.6, -17)), (3.6, 120, '#a8e8ff', (21, -23)), (2.8, 90, '#ffd8a0', (-4, 0), (3, 0), (-5, 17.6), (4.6, 18.6)), (3.8, 170, '#ffe0b0', (-27.6, -16), (-20.4, -19.6)), (2.5, 50, '#ffe0b0', (-23.4, 18), (-14.4, 13))], 'bien': [(2.8, 120, '#fff0dc', (4, -6), (9, -9)), (3.8, 180, '#f4faff', (-33, -18), (-26, -19)), (2.1, 40, '#fff0dc', (13, 16.6), (22.6, 17.3), (24, 25.4))], 'deo': [(4.5, 220, '#ffdcae', (26, -23.5), (26, -18), (33.6, -21.5)), (3.8, 180, '#ffe6c4', (-28, 19), (-22.4, 18.6))]}.get(SID)
def den4(): return [(x, y, z, e, col) for y, e, col, *L in DEN4 for x, z in L]
TROI4 = {'mo': ('#ffd8c0', .82, 50, 8, 62, 4.5, '#ffd6a0', '#c8a8ff'), 'bien': ('#d0e6ff', .9, 42, 8, 24, 4.3, '#fff0cc', '#ffd0d8'), 'deo': ('#cfe0ff', .92, 52, 8, -36, 3.9, '#ffe2c4', '#b8ccff')}.get(SID)
