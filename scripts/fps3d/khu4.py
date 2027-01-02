# Đồ vật, cây, cảnh xa và đèn của ba sân đấu rộng trong public/game/fps-san4.js (nạp từ khu.py)
KEOM = ('#ff7fa8', '#ffd34d', '#5fd0c0', '#b58cff', '#ff9f5a', '#6fb8f5')
def openings(kinds):  # chỉ tính là cửa khi hai bên đều có tường cùng loại chạm vào (lan can, sàn treo thì không)
    for b in BX:
        if b['k'] not in kinds or b['a'][1] < .5: continue
        a, c = b['a'], b['b']; ax = 'z' if c[2] - a[2] < c[0] - a[0] else 'x'; n, u = (2, 0) if ax == 'z' else (0, 2)
        if c[n] - a[n] > .45: continue
        same = [q for q in BX if q is not b and q['k'] == b['k'] and all(abs(q[e][n] - b[e][n]) < .001 for e in 'ab')]; L = [q for q in same if abs(q['b'][u] - a[u]) < .001 and q['a'][1] < a[1] < q['b'][1] + .01]; R_ = [q for q in same if abs(q['a'][u] - c[u]) < .001 and q['a'][1] < a[1] < q['b'][1] + .01]
        if not L or not R_: continue
        s = [q['b'][1] for q in same if abs(q['a'][u] - a[u]) < .001 and abs(q['b'][u] - c[u]) < .001 and q['b'][1] < a[1]]; yield ax, a[n], c[n], a[u], c[u], (max(s) if s else L[0]['a'][1]), a[1]
def frames(kinds, col='#ffffff', w=.1, e=.06):
    for ax, c0, c1, u0, u1, y0, y1 in openings(kinds):
        c0 -= e; c1 += e; B = lambda a, b, v0, v1: box(a, v0, c0, b, v1, c1, col, .02) if ax == 'z' else box(c0, v0, a, c1, v1, b, col, .02); sill = any(abs(q['b'][1] - y0) < .001 and q['a'][1] < y0 for q in BX if q['k'] in kinds) and y0 > .5 and not (SID == 'bay' and abs(y0 - 1.76) < .01)
        B(u0 - w, u0 + .015, y0, y1 - .015); B(u1 - .015, u1 + w, y0, y1 - .015); B(u0 - w, u1 + w, y1 - .015, y1 + w); sill and B(u0 - w - .04, u1 + w + .04, y0 - w, y0 + .012)
def coil(r, x, y, z, ax, cols, t=.1):  # kẹo mút xoáy
    rot = (math.pi / 2, 0, 0) if ax == 'z' else (0, math.pi / 2, 0)
    for q in range(4): rod(r * (1 - q * .24), t + q * .05, x, y, z, cols[q % 2], 24, rot, .02)
def cay4(x, z, i):
    if SID == 'keo':
        rod(.13, 3.6, x, 1.8, z, '#ffffff', 10); [rod(.14, .16, x, .3 + q * .55, z, '#ff7fa8', 10) for q in range(6)]; coil(1.15, x, 4.2, z, 'z', (KEOM[i % 6], '#ffffff'), .3); rod(.42, .24, x, .12, z, '#ffffff', 14); return
    if SID == 'ruong':
        if i % 2: return [(rod(.09, 5, x + dx, 2.5, z + dz, '#8fc25a', 8), [rod(.1, .05, x + dx, .6 + q * .7, z + dz, '#6fa048', 8) for q in range(6)], blob(.75, (x + dx * 1.6, -(z + dz * 1.6), 4.9), '#8fd060', .22, 10, seed=i)) for dx, dz in ((-.25, 0), (.22, .2), (.05, -.26))]
        rod(.24, 3.4, x, 1.7, z, '#9a6a48', 10); [blob(r, (x + dx, -(z + dz), y), c, .15, 12, seed=i + q) for q, (dx, dz, y, r, c) in enumerate(((0, 0, 4.4, 1.35, '#6fbf58'), (-.9, .3, 3.7, .95, '#8ad46a'), (.95, -.2, 3.8, .95, '#5fae50')))]; [ball(.13, x + math.cos(q * 1.9) * 1.1, 3.5 + .3 * (q % 3), z + math.sin(q * 1.9) * 1.1, '#ffb52e', seg=8) for q in range(7)]; return
    rod(.2, 3, x, 1.5, z, '#a8785a', 10); blob(1.3, (x, -z, 4), '#6fc46a', .1, 14, seed=i); blob(.9, (x + .2, -z, 5.1), '#8cd880', .1, 12, seed=i + 5); rod(.75, .3, x, .15, z, '#ffffff', 18, bev=.05)
def dovat4(k, a, c, i):
    cx, cz = mid(a, c); W, D, H = c[0] - a[0], c[2] - a[2], c[1]; al = W > D; y0 = a[1]; RX, RZ = (0, math.pi / 2, 0), (math.pi / 2, 0, 0)
    if k == 'noi':  # nồi nấu kẹo lớn
        r = min(W, D) / 2; rod(r, H - .5, cx, .25 + (H - .5) / 2, cz, '#dfe6f5', 28, bev=.12); [rod(r + .03, .12, cx, y, cz, '#ff7fa8', 28) for y in (.5, H - .55)]; rod(r * .9, .1, cx, H - .18, cz, '#ff9fc4', 28); [lit(ball(.2 + .09 * (q % 3), cx + math.cos(q * 2.3) * r * .55, H - .12, cz + math.sin(q * 2.3) * r * .55, '#ffc4dc', seg=10), '#ff9fc4', .5) for q in range(6)]; rod(.07, 1.5, cx, H + .5, cz, '#8a93b8', 8); box(cx - .8, H + 1.15, cz - .18, cx + .8, H + 1.4, cz + .18, '#ffd34d', .05)
        for ax, s, C_ in (('x', -1, a[0]), ('x', 1, c[0]), ('z', -1, a[2]), ('z', 1, c[2])): u = cz if ax == 'x' else cx; x, y, z = at(ax, C_ - s * .04, s, u, 1.35, .02); rod(.3, .08, x, y, z, '#ffffff', 18, RX if ax == 'x' else RZ); rod(.2, .1, x, y, z, '#ffd34d', 14, RX if ax == 'x' else RZ)
        [box(x - .14, 0, z - .14, x + .14, .5, z + .14, '#8a93b8', .02) for x in (a[0] + .35, c[0] - .35) for z in (a[2] + .35, c[2] - .35)]
    elif k == 'noinho': rod(.34, H, cx, H / 2, cz, '#ffffff', 16); [rod(.35, .22, cx, .3 + q * .5, cz, '#ff5f7e', 16) for q in range(6)]; box(a[0], 0, a[2], c[0], .3, c[2], '#ffd34d', .06)
    elif k == 'bang':  # băng chuyền: kẹo hoặc va li
        box(a[0], .55, a[2], c[0], .82, c[2], '#5f6a9a', .05); e = .1
        if al: box(a[0] + .05, .82, a[2] + e, c[0] - .05, .88, c[2] - e, '#3f4670', 0); n = int(W / .9)
        else: box(a[0] + e, .82, a[2] + .05, c[0] - e, .88, c[2] - .05, '#3f4670', 0); n = int(D / .9)
        [box(x - .1, 0, z - .1, x + .1, .56, z + .1, '#ffd34d', 0) for x in (a[0] + .2, c[0] - .2) for z in (a[2] + .2, c[2] - .2)]
        for q in range(n):
            x, z = (a[0] + .45 + q * .9, cz) if al else (cx, a[2] + .45 + q * .9); col = KEOM[(q + i) % 6]
            if SID == 'bay': box(x - .28, .88, z - .2, x + .28, 1.06, z + .2, col, .04)
            else: ball(.15, x, .97, z, col, (1.25, .75, 1), 12); [cone(.13, .02, .16, (x + s * .24, -z, .95), mat(col, .5), v=8, rot=(0, -s * math.pi / 2, 0)) for s in (-1, 1)]
    elif k == 'ongkeo':
        n = 3; box(a[0], 0, a[2], c[0], .35, c[2], '#fff3da', .05)
        for q in range(n): x = a[0] + (q + .5) * W / n; col = KEOM[(q * 2) % 6]; rod(W / n / 2 - .06, H - .35, x, .35 + (H - .35) / 2, cz, col, 20, bev=.05); [rod(W / n / 2 - .04, .1, x, y, cz, '#ffffff', 20) for y in (.8, 1.6, 2.4)]
        [box(a[0] + .1, y, a[2] + .15, c[0] - .1, y + .2, c[2] - .15, '#dfe6f5', .03) for y in (1.05, 2.05)]
    elif k == 'chum': jars(a, c, i)
    elif k == 'da':
        q = R.random(); box(a[0] + .12, 0, a[2] + .12, c[0] - .12, H * .9, c[2] - .12, '#a9a0b4', .35); [ball(1, a[0] + W * u, H * h * .5, a[2] + D * v, col, (W * .3, H * h * .5, D * .32), 14) for u, v, h, col in ((.32, .35, 1, '#b8afc2'), (.68, .6, .9, '#a298ae'), (.35, .7, .75, '#c4bccb'), (.7, .3, .7, '#b0a6bb'))]; [ball(.3, a[0] + W * u, H * .93, a[2] + D * v, '#7cc26a', (1.5, .4, 1.3), 10) for u, v in ((.35, .4), (.65, .6))]
    elif k == 'connuoc':
        r = min(D / 2, H / 2); y = H / 2 + .05; [rod(r, .07, x, y, cz, '#b9764a', 28, RX) and rod(r - .16, .09, x, y, cz, '#f0d0a0', 28, RX) for x in (cx - .32, cx + .32)] if 0 else None
        for q in range(12):
            t = q * math.tau / 12; u = (q + 1) * math.tau / 12; P = lambda t, x, rr: (x, y + math.sin(t) * rr, cz + math.cos(t) * rr)
            for x in (cx - .36, cx + .36): beam(P(t, x, r - .1), P(u, x, r - .1), .07, '#a8683a'); beam(P(t, x, .1), P(t, x, r - .1), .045, '#c98a5a')
            v = P(t, cx, r - .12); box(v[0] - .42, v[1] - .14, v[2] - .14, v[0] + .42, v[1] + .14, v[2] + .14, '#e0b070', .03, rot=0)
        rod(.13, 1.0, cx, y, cz, '#8a5236', 12, RX); [beam((x, 0, cz + s * .7), (x, y, cz), .08, '#8a5236') for x in (cx - .46, cx + .46) for s in (-1, 1)]
    elif k == 'gieng':
        n = 16; r = W / 2 - .18; [box(cx + math.cos(t) * r - .2, 0, cz + math.sin(t) * r - .2, cx + math.cos(t) * r + .2, H - .08 * (q % 2), cz + math.sin(t) * r + .2, ('#cfc2c8', '#bdb0ba')[q % 2], .06, rot=-t) for q in range(n) for t in [q * math.tau / n]]; rod(r - .1, .06, cx, H - .35, cz, '#5fc0ea', 20); [rod(.07, 2.4, cx + s * r, 1.2, cz, '#8a5236', 8) for s in (-1, 1)]; slope([(cx - 1.2, 2.35, cz - .8), (cx + 1.2, 2.35, cz - .8), (cx + 1.2, 2.9, cz), (cx - 1.2, 2.9, cz)], 'tile', '#d9803c'); slope([(cx - 1.2, 2.35, cz + .8), (cx + 1.2, 2.35, cz + .8), (cx + 1.2, 2.9, cz), (cx - 1.2, 2.9, cz)], 'tile', '#d9803c'); beam((cx - r, 2.2, cz), (cx + r, 2.2, cz), .06, '#b9764a'); rod(.16, .28, cx, 1.7, cz, '#c98a5a', 12)
    elif k == 'trau':  # trâu đất nằm nghỉ
        ball(1, cx, .62, cz, '#8a7f96', (W * .46, .62, D * .4), 18); x = a[0] + .35; ball(.4, x + .05, 1.0, cz, '#978ca4', (1.05, .9, .95), 16); ball(.25, x - .22, .9, cz, '#c9b8c8', (.8, .75, 1), 12); [ball(.05, x - .2, 1.13, cz + s * .24, '#3a2438', seg=8) for s in (-1, 1)]; [beam((x + .1, 1.25, cz + s * .25), (x + .2, 1.42, cz + s * .62), .07, '#fff3da') or beam((x + .2, 1.42, cz + s * .62), (x - .02, 1.52, cz + s * .8), .05, '#fff3da') for s in (-1, 1)]; [ball(.16, x + .2, 1.05, cz + s * .44, '#8a7f96', (.5, .5, 1.3), 8) for s in (-1, 1)]; [ball(.24, x_, .2, cz + s * D * .32, '#756a82', (1.5, .8, .9), 10) for x_ in (cx - .5, cx + .6) for s in (-1, 1)]; ball(.18, x + .3, 1.42, cz, '#ff7fa8', seg=8)
    elif k == 'tre':
        n = max(4, int(W * D * .9)); [(rod(.085, 4.6 + .5 * (q % 3), x, 2.3 + .25 * (q % 3), z, ('#8fc25a', '#a3d06a')[q % 2], 8), [rod(.095, .05, x, .5 + e * .75, z, '#6fa048', 8) for e in range(6)]) for q in range(n) for x, z in [(a[0] + .15 + (W - .3) * ((q * .618) % 1), a[2] + .15 + (D - .3) * (q + .5) / n)]]; [blob(.8, (cx + R.uniform(-.5, .5), -(a[2] + D * (q + .5) / 4), 4.4 + .5 * (q % 2)), ('#8fd060', '#a8dd72')[q % 2], .22, 10, seed=i + q) for q in range(4)]; box(a[0], 0, a[2], c[0], .3, c[2], '#8fc25a', .1); box(a[0] + .1, .3, cz - D / 2 + .05, c[0] - .1, 1.5, c[2] - .05, '#9ccc68', .08)
    elif k == 'dongco': rod(W * .5 - .06 if al else .62, D, cx, .76, cz, '#ff9fbd', 24, RZ, .1); [rod(.55, .1, cx, .76, cz + s * D / 2, '#5f6a9a', 22, RZ) and rod(.16, .2, cx, .76, cz + s * D / 2, '#ffffff', 12, RZ) for s in (-1, 1)]; box(a[0], .5, a[2] + .1, c[0], H, c[2] - .1, '#ff9fbd', .2); box(a[0] + .2, 0, a[2] + .2, c[0] - .2, .55, c[2] - .2, '#8a93b8', .05)
    elif k == 'ghe':
        m = max(1, round((W if al else D) / .8)); top = '#5b8fe0' if SID == 'bay' and y0 < 1 else '#ff7fa8'
        for q in range(m): x, z = (a[0] + (q + .5) * W / m, cz) if al else (cx, a[2] + (q + .5) * D / m); s = min(W / m, D) / 2 - .05 if al else min(W, D / m) / 2 - .05; box(x - s, y0 + .1, z - s, x + s, y0 + .5, z + s, top, .08); box(x - s, y0 + .45, z + s - .2, x + s, H, z + s, top, .08); box(x - s * .7, H - .28, z + s - .24, x + s * .7, H - .06, z + s - .16, '#ffffff', .03)
    elif k == 'banh': rod(.45, .3, cx, .45, cz - .4, '#4a3f55', 20, RX, .06); rod(.45, .3, cx, .45, cz + .4, '#4a3f55', 20, RX, .06); rod(.2, .34, cx, .45, cz - .4, '#ffffff', 12, RX); rod(.2, .34, cx, .45, cz + .4, '#ffffff', 12, RX); rod(.12, H - .4, cx, .4 + (H - .4) / 2, cz, '#8a93b8', 10); box(a[0] + .2, .85, a[2] + .1, c[0] - .2, H, c[2] - .1, '#c9d4ee', .05)
    elif k == 'vali': stack(a, c, i)
    elif k == 'quay': box(*a, c[0], 1.1, c[2], '#ffffff', .06); box(a[0] - .04, .35, a[2] - .04, c[0] + .04, .6, c[2] + .04, '#5b8fe0', .02); box(a[0] + .2, 1.1, a[2] + .1, c[0] - .2, H, c[2] - .1, '#5b8fe0', .06); [lit(bx('x', s, a[0] + .2 if s < 0 else c[0] - .2, a[2] + .35, c[2] - .35, 1.3, H - .2, .03, '#ffffff', .01), '#9fe8ff', .9) for s in (-1, 1)]
    elif k == 'xeday':
        box(a[0], .3, a[2] + .1, c[0], .5, c[2] - .1, '#8a93b8', .04); [rod(.24, .14, x, .24, z, '#4a3f55', 14, RZ) for x in (a[0] + .4, c[0] - .4) for z in (a[2] + .1, c[2] - .1)]
        n = max(1, round((W if al else D) / 1.5)); [stack((a[0] + .06 + q * W / n if al else a[0] + .1, .5, a[2] + .15 if al else a[2] + .06 + q * D / n), (a[0] - .06 + (q + 1) * W / n if al else c[0] - .1, H - .12 * ((q + i) % 2), c[2] - .15 if al else a[2] - .06 + (q + 1) * D / n), i + q) for q in range(n)]
    elif k == 'xebon':
        box(a[0] + 1.5, .45, a[2] + .15, c[0], .7, c[2] - .15, '#8a93b8', .05); r = D / 2 - .1; rod(r, W - 1.8, a[0] + 1.7 + (W - 1.8) / 2, H - r, cz, '#ffffff', 24, RX, .15); [rod(r + .03, .3, x, H - r, cz, '#ff7fa8', 24, RX) for x in (a[0] + 2.3, c[0] - .6)]; box(a[0], .4, a[2] + .1, a[0] + 1.5, 2.1, c[2] - .1, '#ffc43d', .18); box(a[0] - .02, 1.25, a[2] + .3, a[0] + .4, 1.9, c[2] - .3, '#8cc6ee', .05); box(a[0] + .4, 1.25, a[2] + .06, a[0] + 1.2, 1.9, c[2] - .06, '#8cc6ee', .04); box(a[0] + 1.5, .7, a[2] + .3, c[0], 1.2, c[2] - .3, '#dfe6f5', .05); [rod(.42, .26, x, .42, z, '#4a3f55', 18, RZ, .05) and rod(.2, .28, x, .42, z, '#ffffff', 12, RZ) for x in (a[0] + .8, c[0] - 2.2, c[0] - .9) for z in (a[2] + .15, c[2] - .15)]
    elif k == 'daibay':
        khoi(a, (c[0], 6.2, c[2]), 'siding', '#a9c8ff', 'xXzZ'); [box(a[0] - .1, y, a[2] - .1, c[0] + .1, y + .35, c[2] + .1, '#ffffff', .04) for y in (2.7, 5.9)]; cone(2.2, 3.3, 1.0, (cx, -cz, 6.75), mat('#ff7fa8', .6), v=20); rod(3.1, 1.3, cx, 7.9, cz, '#9fdcff', 20); [box(cx + math.cos(t) * 3.1 - .08, 7.2, cz + math.sin(t) * 3.1 - .08, cx + math.cos(t) * 3.1 + .08, 8.6, cz + math.sin(t) * 3.1 + .08, '#ffffff', 0, rot=-t) for q in range(10) for t in [q * math.tau / 10]]; cone(3.6, .5, 1.1, (cx, -cz, 9.1), mat('#5b8fe0', .6), v=20); rod(.07, 2, cx, 10.5, cz, '#ffffff', 8); lit(ball(.25, cx, 11.5, cz, '#ffffff', seg=12), '#ff6a5a', 2)
        for ax, s, C_ in (('x', -1, a[0]), ('x', 1, c[0]), ('z', -1, a[2]), ('z', 1, c[2])): window(ax, s, C_, 0, 4.4, 1.6, 1.3, '#ffffff', None, False, True); bx(ax, s, C_, -.55, .55, 0, 2.2, .06, '#5b8fe0', .02); bx(ax, s, C_, -.3, .3, 1.35, 1.85, .09, '#cfeaff', .02)
    else: return False
    return True
def ngoi(x, z, h, w, col, mai):  # nhà xa
    box(x - w, 0, z - w, x + w, h, z + w, col, .1); cone(w * 1.5, .2, w * .8, (x, -z, h + w * .4), mat(mai, .8), v=4, rot=(0, 0, math.pi / 4)); [box(x + q * w * .55 - .4, y, z - w - .06, x + q * w * .55 + .4, y + 1.2, z + w + .06, '#8cc6ee', 0) for q in (-1, 0, 1) for y in range(3, int(h) - 1, 3)]
def xa_keo(X, Z):
    vanh(X, Z, 64, 1.8, tan(('#ffb3d0', '#ffd0e0', '#9fe0c8', '#ffe08a'), 1.1)); doi(X, Z, ('#ffc4da', '#ffdbe6', '#bfe8d8'))
    vanh(X, Z, 20, 11, lambda i, x, z: ngoi(x, z, 7 + (i * 5 % 4) * 2, 3.2, ('#ffe3b8', '#ffc2d4', '#cfe3ff', '#d8f0d8')[i % 4], ('#ff7fa8', '#b58cff', '#5fc8c0')[i % 3]))
    for i, (x, z) in enumerate(((-47, -36), (47, 36), (-50, 30), (50, -30), (0, -42), (0, 42))): rod(.5, 15, x, 7.5, z, '#ffffff', 14); [rod(.53, .7, x, 1 + q * 1.9, z, '#ff7fa8', 14) for q in range(8)]; coil(4.4, x, 17, z, 'z', (KEOM[i], '#ffffff'), .8)
    for s in (-1, 1):  # ống khói xưởng, dây cờ, kẹo gắn trên tường
        for q in range(3): x, z = s * (-10 + q * 3.2), s * -13.15; coil(.62, x, 4.1, z + s * -.2, 'z', (KEOM[q + 1], '#ffffff'), .08)
        bunting((s * -13, 5.2, s * -13), (s * 7, 5.2, s * -13), 24, .5); bunting((s * -13.2, 5.2, s * 13), (s * -26, 4.9, s * -9), 22, 1.2); bunting((s * -7, 5.2, s * -13), (s * -4, 5.2, s * 13), 26, 1.4)
def xa_ruong(X, Z):
    vanh(X, Z, 70, 2, tan(('#7cc258', '#93d468', '#68b04e', '#c8dc62'), 1.2)); doi(X, Z, ('#a8d468', '#c4de74', '#8cc65c'))
    for i in range(14):  # núi bậc thang phía xa
        t = i * math.tau / 14 + .2; k = 1 / max(abs(math.cos(t)) / (X + 20), abs(math.sin(t)) / (Z + 20)); [rod(11 - q * 1.9, 1.5, math.cos(t) * k, q * 1.5, math.sin(t) * k, ('#b9e07c', '#e8dc70', '#9fd468')[(q + i) % 3], 22) for q in range(5)]
    vanh(X, Z, 9, 9, lambda i, x, z: (box(x - 2.2, 1.4, z - 1.8, x + 2.2, 4, z + 1.8, '#d99a68', .05), cone(3.9, .3, 2.4, (x, -z, 5.2), mat('#c9803c', .9), v=4, rot=(0, 0, math.pi / 4)), [rod(.12, 1.6, x + p, .8, z + q, '#8a5236', 8) for p in (-1.9, 1.9) for q in (-1.5, 1.5)]))
    Q_ = [(b['a'], b['b']) for _, b, k in TB if len(k) > 3 and k[2] == 'grass']; n = 0
    for a, c in Q_:  # lúa non ở mép ruộng, đứng cao tới gối nên không che người
        inner = [q for q in Q_ if q[0][0] > a[0] and q[1][0] < c[0] and q[0][2] > a[2] and q[1][2] < c[2] and q[1][1] > c[1]]; d = .55; u = a[0] + .5
        while u < c[0] - .4:
            for z in (a[2] + .55, a[2] + 1.15, c[2] - .55, c[2] - 1.1):
                if not any(b['a'][0] - .2 < u < b['b'][0] + .2 and b['a'][2] - .2 < z < b['b'][2] + .2 and b['b'][1] > c[1] + .05 for b in BX) and n < 900: n += 1; cone(.13, .015, .42, (u + R.uniform(-.1, .1), -(z + R.uniform(-.1, .1)), c[1] + .2), mat(('#7cc24a', '#9ad457', '#e8cf4e')[n % 3], .9), v=5)
            u += d
    for i in range(26): x = -X + 2 + i * 3.4; z = (2.55, -2.6)[i % 2]; any(b['a'][0] - .6 < x < b['b'][0] + .6 and b['a'][2] - .6 < z < b['b'][2] + .6 and b['a'][1] < 1 for b in BX) or abs(x) > 35 or ball(.3, x, .08, z, ('#b8afc2', '#c9c0d0')[i % 2], (1.3, .5, 1), 10)
    for i in range(18): x, z = R.uniform(-33, 33), R.uniform(-1.9, 1.9); rod(.3, .02, x, .02, z, '#6fbf58', 14); i % 3 or ball(.12, x, .09, z, '#ff9fc4', (1, .8, 1), 8)
    for s in (-1, 1): bunting((s * -22.2, 2.9, s * -9.2), (s * -12.6, 6, s * -14), 14, .7)
def gon(o, lo, hi):  # ép phần tròn lấn vào khoang về sát vách
    o.data = o.data.copy(); M, N = o.matrix_basis.copy(), o.matrix_basis.inverted()
    for v in o.data.vertices: w = M @ v.co; w.x = min(max(w.x, lo), hi); v.co = N @ w
def xa_bay(X, Z):
    vanh(X, Z, 40, 5, tan(('#8fd080', '#a5dc92', '#7cc274'), .9)); doi(X, Z, ('#a9dc98', '#bfe6a8', '#98d08c')); box(-130, -.3, -Z - 26, 130, -.1, -Z - 10, '#9aa2c4', 0); [box(x, -.1, -Z - 18.4, x + 5, -.06, -Z - 17.6, '#ffffff', 0) for x in range(-120, 120, 12)]
    vanh(X, Z, 12, 24, lambda i, x, z: ngoi(x, z, 8 + (i * 5 % 4) * 2.4, 3.6, ('#d8e6ff', '#ffe3ee', '#fff0c9')[i % 3], ('#5b8fe0', '#ff8fb0')[i % 2]) if z > -20 else None)
    def mb(x, y, z, s, col, d=1, r=1):  # máy bay xa
        ball(1, x, y, z, '#ffffff', (6 * s, 1.15 * s, 1.15 * s), 18); box(x - 1.2 * s, y - .3 * s, z - 6 * s, x + 1.2 * s, y - .1 * s, z + 6 * s, col, .1); box(x - d * 5.6 * s, y + .5 * s, z - .12 * s, x - d * 4 * s, y + 2.6 * s, z + .12 * s, col, .1); box(x - d * 5.6 * s, y + .5 * s, z - 2 * s, x - d * 4.5 * s, y + .7 * s, z + 2 * s, col, .1)
    mb(-62, 2.4, -48, 1.6, '#ffc43d'); mb(58, 3, -50, 1.8, '#5fc8c0', -1); mb(-40, 30, 60, 1.3, '#ff8fb0'); mb(56, 36, 10, 1.2, '#8f7ae0', -1)
    for s in (-1, 1):  # hai máy bay trong sân: mũi, đuôi, hàng cửa sổ tròn, sọc màu
        col = '#ff7fa8' if s < 0 else '#5b8fe0'; cz = s * 12.2; nx, tx = s * 21.3, s * -1.3
        gon(ball(1, nx + s * .1, 2.88, cz, '#ffffff', (2.3, 1.4, 1.95), 22), *((-99, -21.15) if s < 0 else (21.15, 99))); ball(.2, nx + s * 2.35, 2.7, cz, col, seg=12); [box(nx + s * 1.1 - .35, 3.15, cz + q * 1.0 - .4, nx + s * 1.1 + .45, 3.75, cz + q * 1.0 + .4, '#5f9fd8', .08) for q in (-1, 0, 1)]
        gon(ball(1, tx, 3.15, cz, '#ffffff', (3.4, 1.15, 1.8), 20), *((1.15, 99) if s < 0 else (-99, -1.15))); box(min(tx - s * .2, tx - s * 2.6), 4, cz - .14, max(tx - s * .2, tx - s * 2.6), 7.4, cz + .14, col, .12); box(min(tx - s * .6, tx - s * 2.4), 3.8, cz - 3, max(tx - s * .6, tx - s * 2.4), 4.0, cz + 3, col, .08); ball(.45, tx - s * 1.5, 6.2, cz, '#fff6ea', (1, 1, .5), 12)
        L = [b for _, b, k in TB if k[1] == '#ffffff' and len(k) == 2 and abs(b['a'][1] - 1.76) < .01 and b['b'][2] - b['a'][2] < .4 and abs((b['a'][2] + b['b'][2]) / 2 - cz) < 2.2]
        for b in L:
            a, c = b['a'], b['b']; out = -1 if (a[2] + c[2]) / 2 < cz else 1; zz = c[2] if out > 0 else a[2]; bx('z', out, zz, a[0], c[0], 2.15, 2.4, .02, col, 0); n = int((c[0] - a[0]) / 1.1)
            for q in range(n): x = a[0] + (q + .5) * (c[0] - a[0]) / n; [(rod(.24, .08, x, 3.0, z_, '#ffffff', 14, (math.pi / 2, 0, 0)), rod(.17, .1, x, 3.0, z_, '#8cd0ff', 12, (math.pi / 2, 0, 0))) for z_ in (a[2], c[2])]
    for s in (-1, 1): [lit(ball(.12, x, .1, s * 7.1, '#ffffff', seg=8), '#7fe0ff', 1.6) for x in range(-36, 38, 6) if not any(b['a'][0] - .3 < x < b['b'][0] + .3 and b['a'][2] - .3 < s * 7.1 < b['b'][2] + .3 and b['a'][1] < 1 for b in BX)]
DEN4 = {'keo': [(3.9, 170, '#ffe6d0', (-29.5, -12), (-23.5, -12), (-29.5, -18), (-23.5, -18))], 'ruong': [(2.9, 120, '#ffe0b0', (-13, 11), (-9, 15)), (3.5, 70, '#ffe0b0', (-33, -26))], 'bay': [(4.1, 200, '#f0f4ff', (-30, 12.6), (-23, 11.6), (-30, 20.6), (-22.4, 21), (-13.4, 12), (-13.4, 21)), (3.7, 60, '#fff0dc', (-17, -12.2), (-10, -12.2), (-3, -12.2))]}.get(SID)
def den4(): return [(x * s, y, z * s, e, col) for y, e, col, *L in DEN4 for x, z in L for s in (1, -1)]
TROI4 = {'keo': ('#e6d8ff', .85, 44, 8, -40, 4.1, '#ffe6c4', '#ffb8d4'), 'ruong': ('#d4e6ff', .82, 54, 8, 52, 4.4, '#ffd898', '#b8d4ff'), 'bay': ('#c8dcff', .88, 48, 8, -130, 4.2, '#ffeaca', '#bcd0ff')}.get(SID)
