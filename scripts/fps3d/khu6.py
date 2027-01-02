# Đồ vật, cây, cảnh xa và đèn của sân 'me' (Lâu Đài Mê Cung, public/game/fps-san6.js). Nạp từ khu.py, sau khu5.py
LA = ('#6fbf58', '#82cc66', '#5fae50'); HO = ('#ff7fb0', '#ffffff', '#ffd34d', '#c58bff', '#ff9f6a'); CO_ = ('#ff6f91', '#5b8fe0', '#ffc43d', '#8f6fd8'); _vat6 = dovat4
def co(ax, s, C_, u, y, w, h, col):  # cờ treo tường, đuôi én, có dấu chân mèo
    bx(ax, s, C_, u - w / 2, u + w / 2, y - h, y, .05, col, 0); bx(ax, s, C_, u - w / 2 - .1, u + w / 2 + .1, y, y + .09, .12, '#ffd34d', .02); [bx(ax, s, C_, u + e * w / 4 - w * .2, u + e * w / 4 + w * .2, y - h - .18, y - h, .05, col, 0) for e in (-1, 1)]
    for du, dv, r in ((0, -.1, .2), (-.22, .1, .085), (-.08, .22, .09), (.08, .22, .09), (.22, .1, .085)): x, Y, z = at(ax, C_, s, u + du * w, y - h * .5 + dv * w, .06); ball(r * w, x, Y, z, '#fff6ea', (.15, .85, 1) if ax == 'x' else (1, .85, .15), 10)
def chop(x, z, y, r, h, col):  # chòi canh nóc nhọn
    cone(r * .35, r, .9, (x, -z, y - .45), mat('#d8b8d0', .9), v=18); rod(r, h, x, y + h / 2, z, '#f3e6ee', 18); rod(r + .12, .24, x, y + h, z, '#ffffff', 18, bev=.03); cone(r + .35, .02, r * 2, (x, -z, y + h + r), mat(col, .7), v=18); ball(.14, x, y + h + r * 2 + .05, z, '#ffd34d', seg=8); [bx('z', s, z + s * (r - .06), x - .22, x + .22, y + h * .35, y + h * .78, .1, '#5a4a7a', .04) for s in (-1, 1)]; [bx('x', s, x + s * (r - .06), z - .22, z + .22, y + h * .35, y + h * .78, .1, '#5a4a7a', .04) for s in (-1, 1)]
def cay4(x, z, i):
    rod(.2, 2.9, x, 1.45, z, '#9a6a50', 10); [blob(r, (x + dx, -(z + dz), y), c, .15, 12, seed=i + q) for q, (dx, dz, y, r, c) in enumerate(((0, 0, 4.1, 1.25, LA[1]), (-.85, .3, 3.5, .9, LA[0]), (.9, -.2, 3.6, .9, LA[2]), (.1, -.2, 5.0, .8, LA[1])))]; [ball(.13, x + math.cos(q * 1.9) * 1.1, 3.3 + .35 * (q % 3), z + math.sin(q * 1.9) * 1.1, HO[i % 5], seg=6) for q in range(7)]
def dovat4(k, a, c, i):
    cx, cz = mid(a, c); W, D, H = c[0] - a[0], c[2] - a[2], c[1]; al = W > D; r = min(W, D) / 2
    if k == 'phun':  # đài phun nước ba tầng
        rod(r, .6, cx, .3, cz, '#f3e6ee', 28, bev=.08); rod(r - .22, .1, cx, .58, cz, '#7fd4ee', 28); rod(.75, H - 1.1, cx, H / 2, cz, '#f3e6ee', 16); [(cone(.5, rr, .35, (cx, -cz, y - .17), mat('#f3e6ee', .9), v=24), rod(rr, .16, cx, y, cz, '#ffffff', 24, bev=.03), rod(rr - .12, .05, cx, y + .08, cz, '#7fd4ee', 24)) for y, rr in ((1.5, r * .72), (H - .45, r * .48))]; lit(ball(.3, cx, H, cz, '#bff0ff', (1, .9, 1), 14), '#bff0ff', .5); [ball(.09, cx + math.cos(t * .9) * r * .74, 1.1 - .2 * (t % 3), cz + math.sin(t * .9) * r * .74, '#dff8ff', (1, 2.2, 1), 6) for t in range(7)]
    elif k == 'tuong':  # tượng mèo hiệp sĩ
        box(a[0], 0, a[2], c[0], 1.0, c[2], '#f3e6ee', .1); box(a[0] - .06, .9, a[2] - .06, c[0] + .06, 1.12, c[2] + .06, '#ffffff', .04); m = '#c8b6e0'; ball(.78, cx, 1.85, cz, m, (.95, 1.05, .85), 18); ball(.62, cx, 2.95, cz, m, (1.08, .92, .95), 18); [cone(.24, .03, .45, (cx + s * .36, -cz, 3.5), mat(m, .8), v=8) for s in (-1, 1)]; [ball(.2, cx + s * .6, 1.9, cz + .35, m, (1, 1.5, 1), 10) for s in (-1, 1)]; beam((cx + .7, 1.1, cz + .6), (cx + .7, 3.5, cz + .6), .07, '#ffd34d', 8); rod(.42, .12, cx - .62, 1.8, cz + .55, '#ffd34d', 20, (math.pi / 2, 0, 0), .03); rod(.64, .14, cx, 3.18, cz, '#ffd34d', 18); [ball(.07, cx + s * .22, 2.98, cz + .55, '#5a4a7a', seg=8) for s in (-1, 1)]
        box(cx - .5, .3, c[2] - .02, cx + .5, .75, c[2] + .05, '#ffd34d', .03)
    elif k == 'vonghoa':  # chòi hoa giấy
        for x in (a[0] + .15, c[0] - .15):
            for z in (a[2] + .15, c[2] - .15): box(x - .14, 0, z - .14, x + .14, H - .3, z + .14, '#ffffff', .03)
        box(a[0] + .3, 0, a[2] + .3, c[0] - .3, H - .3, c[2] - .3, '#8a6fae', .05); box(a[0] - .05, H - .35, a[2] - .05, c[0] + .05, H - .1, c[2] + .05, '#ffffff', .04)
        for s in range(4):
            for q in range(7): u = -1.45 + q * .48; v = .35 + 2.3 * ((q * 5 + s * 3) % 7) / 7; p = {0: (cx + u, c[2] - .2), 1: (cx + u, a[2] + .2), 2: (c[0] - .2, cz + u), 3: (a[0] + .2, cz + u)}[s]; blob(.33, (p[0], -p[1], v + .2), LA[q % 3], .2, 8, seed=q + s * 9); ball(.13, p[0], v + .35, p[1], HO[(q + s) % 5], seg=6); ball(.1, p[0] + .15, v, p[1], HO[(q + s) % 5], seg=6)
        [blob(.75, (cx + dx, -(cz + dz), H + .05), LA[q % 3], .18, 10, (1, 1, .6), seed=q) for q, (dx, dz) in enumerate(((-.9, -.9), (.9, -.8), (-.8, .9), (.9, .9), (0, 0)))]; [ball(.16, cx + math.cos(q * 2.4) * 1.3, H + .42, cz + math.sin(q * 2.4) * 1.3, HO[q % 5], seg=6) for q in range(10)]
    elif k == 'tusach':
        box(*a, c[0], H, c[2], '#a86a48', .04); n = 4
        for s in (-1, 1):
            ax, C_, u0, L = ('z', c[2] if s > 0 else a[2], a[0], W) if al else ('x', c[0] if s > 0 else a[0], a[2], D)
            for q in range(n): y = .2 + q * (H - .35) / n; bx(ax, s, C_, u0 + .1, u0 + L - .1, y, y + (H - .35) / n - .1, .012, '#5a3a3c', 0); m = int((L - .3) / .3); [bx(ax, s, C_, u0 + .15 + e * .3, u0 + .15 + e * .3 + .22, y, y + .36 + .07 * ((e * 3 + q) % 3), .05, CO_[(e + q * 2) % 4] if (e * 7 + q) % 9 else '#fff6ea', 0) for e in range(m) if (e * 5 + q * 3) % 11]
    elif k == 'bep':
        box(a[0], 0, a[2], c[0], 1.0, c[2], '#e88f6a', .05); box(a[0] + .15, 1.0, a[2] + .15, c[0], H, c[2] - .15, '#f3e6ee', .08); bx('x', -1, a[0], cz - .5, cz + .5, .15, .75, .03, '#4a2a3c', .05); lit(bx('x', -1, a[0], cz - .35, cz + .35, .2, .5, .05, '#ffb04a', .08), '#ff9a3a', 2); rod(.3, .3, a[0] + .35, 1.16, cz - .3, '#5f6a9a', 16); rod(.22, .24, a[0] + .35, 1.13, cz + .4, '#ff7f8f', 16)
    elif k == 'ngai':  # ngai vàng lưng cao, quay mặt về phía tây
        box(a[0], 0, a[2], c[0], .5, c[2], '#c86a86', .05); box(a[0] + .45, .5, a[2] + .35, c[0] - .1, 1.2, c[2] - .35, '#ffd34d', .1); box(a[0] + .35, 1.15, a[2] + .5, c[0] - .4, 1.35, c[2] - .5, '#ff7f9f', .08); box(c[0] - .45, .5, a[2] + .25, c[0], H, c[2] - .25, '#ffd34d', .12); box(c[0] - .52, 1.3, a[2] + .55, c[0] - .1, H - .25, c[2] - .55, '#ff7f9f', .08); [ball(.17, c[0] - .22, H + .05, cz + e * .7, '#ffd34d', seg=10) for e in (-1, 0, 1)]
    elif k == 'giagiap':  # giá treo khiên và giáo
        box(*a, c[0], H, c[2], '#b9764a', .04); n = int(D / 1.0)
        for s in (-1, 1):
            C_ = c[0] if s > 0 else a[0]
            for q in range(n): z = a[2] + (q + .5) * D / n; col = CO_[q % 4]; x = C_ + s * .03; rod(.38, .1, x, 1.75, z, col, 20, (0, math.pi / 2, 0), .03); rod(.15, .16, x, 1.75, z, '#ffd34d', 14, (0, math.pi / 2, 0)); [beam((C_ + s * .05, .2, z + e * .22), (C_ + s * .05, 1.2, z - e * .22), .035, '#cfd8ee', 6) for e in (-1, 1)]
        [beam((cx, H, a[2] + .3 + q * .7), (cx, H + .55, a[2] + .3 + q * .7), .04, '#ffd34d', 6) for q in range(int(D / .7))]
    elif k == 'gieng2':
        n = 16; [box(cx + math.cos(t) * r * .84 - .22, 0, cz + math.sin(t) * r * .84 - .22, cx + math.cos(t) * r * .84 + .22, 1.05, cz + math.sin(t) * r * .84 + .22, ('#e8d4e2', '#d3bccf')[q % 2], .05, rot=-t) for q in range(n) for t in [q * math.tau / n]]; rod(r * .75, .1, cx, .8, cz, '#5fb8e0', 20); [box(cx + s * r * .8 - .1, .9, cz - .1, cx + s * r * .8 + .1, H - .6, cz + .1, '#a86a48', .02) for s in (-1, 1)]; cone(r * 1.15, .05, .95, (cx, -cz, H - .2), mat('#7f8fe8', .7), v=4, rot=(0, 0, math.pi / 4)); rod(.13, W * .8, cx, 1.9, cz, '#c98a5a', 10, (0, math.pi / 2, 0)); rod(.28, .4, cx, 1.35, cz, '#ffc43d', 14); box(a[0] + .25, 1.05, a[2] + .25, c[0] - .25, 1.15, a[2] + .6, '#a86a48', .02)
    elif k == 'xerom':  # xe rơm hai bánh
        box(a[0] + .1, .5, a[2] + .15, c[0] - .1, .95, c[2] - .15, '#b9764a', .05); [(rod(.46, .12, x, .46, z, '#8a5236', 18, (math.pi / 2, 0, 0)), rod(.14, .16, x, .46, z, '#ffd34d', 10, (math.pi / 2, 0, 0))) for x in (a[0] + .6, c[0] - .6) for z in (a[2] + .05, c[2] - .05)]; [ball(.45, a[0] + .5 + q * (W - 1) / 3, 1.0, cz, ('#ffd978', '#f4c860')[q % 2], (1.1, .7, r / .5), 10) for q in range(4)]; box(a[0], .9, a[2] + .1, c[0], 1.0, c[2] - .1, '#c98a5a', .02)
    elif k == 'leu':  # lều chợ tròn sọc
        col = ('#ff7f9f', '#5fb0ea', '#ffc43d', '#5fc0a0')[i % 4]; n = 12; R0 = r - .03
        for q in range(n): t = (q + .5) * math.tau / n; box(cx + math.cos(t) * R0 * .93 - .06, 0, cz + math.sin(t) * R0 * .93 - .42, cx + math.cos(t) * R0 * .93 + .06, 2.0, cz + math.sin(t) * R0 * .93 + .42, (col, '#fff8ef')[q % 2], .02, rot=-t)
        rod(R0 * .9, 1.9, cx, .95, cz, '#e8c8b0', 16); cone(R0 + .28, .05, H - 1.55, (cx, -cz, 1.95 + (H - 1.55) / 2), mat(col, .8), v=12); rod(R0 + .24, .2, cx, 1.95, cz, '#ffffff', 12); [ball(.1, cx + math.cos(t) * (R0 + .25), 1.83, cz + math.sin(t) * (R0 + .25), '#ffd34d', seg=6) for q in range(12) for t in [q * math.tau / 12]]; rod(.04, .6, cx, H + .5, cz, '#ffffff', 6); box(cx, H + .55, cz - .02, cx + .5, H + .8, cz + .02, CO_[i % 4], 0)
    elif k == 'luongcay':  # luống cây cao trong nhà kính
        box(a[0], 0, a[2], c[0], .75, c[2], '#c98a5a', .05); box(a[0] - .03, .68, a[2] - .03, c[0] + .03, .82, c[2] + .03, '#ffffff', .02); L = W if al else D; n = int(L / .55)
        for q in range(n):
            u = (q + .5) * L / n; x, z = (a[0] + u, cz) if al else (cx, a[2] + u); [blob(.5, (x, -z, y), LA[(q + e) % 3], .2, 9, (1, 1, 1.1), seed=q + e * 5) for e, y in enumerate((1.2, 1.9, H - .38))]
            [ball(.13, x + dx, y, z + dz, ('#ff5f5f', '#ffb52e', '#ff7fb0')[(i + q // 3) % 3], seg=6) for dx, dz, y in ((.42, .3, 1.5), (-.42, -.25, 1.9), (.3, -.45, 2.2), (-.25, .46, 1.3))]
    elif k == 'chaucay': cone(r * .7, r, .9, (cx, -cz, .45), mat('#ff9f7a', .7), v=18); rod(r + .04, .16, cx, .9, cz, '#ffffff', 18); rod(.12, 1, cx, 1.3, cz, '#9a6a50', 8); [blob(.62, (cx + dx, -(cz + dz), y), LA[q % 3], .18, 10, seed=q) for q, (dx, dz, y) in enumerate(((0, 0, 2.2), (-.25, .2, 1.7), (.25, -.2, 1.75)))]; [ball(.12, cx + math.cos(q * 1.7) * .55, 1.6 + .2 * (q % 5), cz + math.sin(q * 1.7) * .55, '#ffb52e', seg=6) for q in range(8)]
    elif k == 'dongrom':
        n = 3
        for q in range(n): y0, y1 = q * H / n, (q + 1) * H / n; e = .06 * q; box(a[0] + e, y0, a[2] + e, c[0] - e, y1 - .02, c[2] - e, ('#f4cf6a', '#ffdc80', '#f0c558')[q], .12); [box(x - .04, y0, a[2] + e - .02, x + .04, y1, c[2] - e + .02, '#d9643f', 0) for x in (cx - W * .25, cx + W * .25)]
    elif k == 'chumto':  # chum gốm cỡ lớn
        for q, (u, v, h) in enumerate(((.3, .3, H), (.72, .34, H * .82), (.34, .74, H * .8), (.72, .74, H * .94))): pot(a[0] + W * u, a[2] + D * v, h, ('#e07a5a', '#5fa8d8', '#f0b04a', '#7fbf8a')[(q + i) % 4])
        box(a[0] + .25, 0, a[2] + .25, c[0] - .25, H * .7, c[2] - .25, '#b9764a', .1)
    elif k == 'lo':  # lò gốm vòm gạch
        box(a[0], 0, a[2], c[0], 1.5, c[2], '#d9785a', .1); ball(r, cx, 1.5, cz, '#e08a68', (1, .9, 1), 22); [rod(r + .03, .14, cx, y, cz, '#ffd8b8', 24) for y in (1.5,)]; rod(.5, 1.5, cx, H + .1, cz, '#c9664a', 16, bev=.04); rod(.6, .2, cx, H + .85, cz, '#ffffff', 16)
        for ax, s, C_ in (('x', -1, a[0]), ('x', 1, c[0]), ('z', -1, a[2]), ('z', 1, c[2])): u = cz if ax == 'x' else cx; bx(ax, s, C_, u - .6, u + .6, 0, 1.15, .04, '#4a2a3c', .1); lit(bx(ax, s, C_, u - .42, u + .42, .08, .6, .06, '#ffb04a', .1), '#ff8a3a', 2.2); [box(x - .06, 1.0, z - .06, x + .06, 1.3, z + .06, '#ffe0c0', .02) for x, z in ((a[0] + .1, a[2] + .1),)]
    elif k == 'thaptron':  # tháp tròn nóc nhọn
        box(a[0], 0, a[2], c[0], .8, c[2], '#d8b8d0', .1); [rod(r - .05, y1 - y0, cx, (y0 + y1) / 2, cz, '#f3e6ee', 26) for y0, y1 in ((.82, 2.78), (3.02, H - .22))]; [rod(r, .2, cx, y, cz, '#d8b8d0', 26) for y in (2.9, H - .1)]; cone(r + .5, .03, 3.6, (cx, -cz, H + 1.8), mat('#7f8fe8', .7), v=26); ball(.2, cx, H + 3.65, cz, '#ffd34d', seg=10)
        for ax, s, C_ in (('x', -1, a[0]), ('x', 1, c[0]), ('z', -1, a[2]), ('z', 1, c[2])): u = cz if ax == 'x' else cx; C2 = C_ - s * .05; bx(ax, s, C2, u - .62, u + .62, .7, 2.2, .1, '#a86a48', .06); window(ax, s, C2, u, 4.3, .9, 1.2, '#ffffff', '#7f8fe8', True, True); co(ax, s, C2, u + 1.25, 5.6, .6, 1.5, CO_[(s + 1) // 2 + (ax == 'x') * 2])
    else: return _vat6(k, a, c, i)
    return True
def xa_me(X, Z):
    kinds = {}
    for i, b, k in TB:
        a, c = b['a'], b['b']; W, D = c[0] - a[0], c[2] - a[2]
        if k[0] == 'grass':  # ngọn rào cây mềm, lá và hoa bám mặt bên
            L = max(W, D); al = W > D; n = max(2, round(L / .95)); w = min(W, D)
            for q in range(n): u = (q + .5) * L / n; x, z = (a[0] + u, (a[2] + c[2]) / 2) if al else ((a[0] + c[0]) / 2, a[2] + u); blob(.64, (x, -z, c[1] - .1), LA[(q + i) % 3], .13, 8, (1, 1, .62) if w > .9 else (.8, .8, .5), seed=q + i)
            for q in range(int(L / 1.3)):
                s = 1 if (q + i) % 2 else -1; u = .5 + (L - 1) * R.random(); y = .5 + (c[1] - 1) * R.random(); x, z = (a[0] + u, c[2] if s > 0 else a[2]) if al else (c[0] if s > 0 else a[0], a[2] + u)
                blob(.34, (x, -z, y), LA[q % 3], .2, 7, (1, .28, .9) if al else (.28, 1, .9), seed=q); col = HO[(i + q // 4) % 5]; [ball(.075, x + (e * .17 if al else s * .1), y + .1 * ((e * 2) % 3 - 1), z + (s * .1 if al else e * .17), col, seg=5) for e in (-1, 0, 1)]
        elif k[:2] == ['stone', '#f0dfe6'] and a[1] == 0 and c[1] > 4.5 and len(k) < 3 and max(W, D) > 1.5:  # răng cưa trên tường thành
            L = max(W, D); al = W > D; n = max(1, int(L / 1.1)); [box(*((a[0] + (q + .2) * L / n, c[1], a[2] - .04, a[0] + (q + .75) * L / n, c[1] + .42, c[2] + .04) if al else (a[0] - .04, c[1], a[2] + (q + .2) * L / n, c[0] + .04, c[1] + .42, a[2] + (q + .75) * L / n)), '#ffffff', .03) for q in range(n)]
        elif k[:2] == ['siding', '#bfeee0'] and a[1] == 0 and max(W, D) > 1.3 and c[1] > 3:  # khung kính
            al = W > D; L = max(W, D); n = max(1, int(L / 1.15)); u0 = a[0] if al else a[2]
            for s in (-1, 1): ax, C_ = ('z', c[2] if s > 0 else a[2]) if al else ('x', c[0] if s > 0 else a[0]); [lit(bx(ax, s, C_, u0 + q * L / n + .09, u0 + (q + 1) * L / n - .09, y0, y1, .025, '#d8f6ff', 0), '#c8f0ff', .22) for q in range(n) for y0, y1 in ((.95, 2.1), (2.25, 3.35))]
    for i, b, k in TB:  # tường thành đỡ trơn: đá lộ ra, dây leo có hoa
        a, c = b['a'], b['b']; W, D = c[0] - a[0], c[2] - a[2]; L = max(W, D); al = W > D
        if k[:2] != ['stone', '#f0dfe6'] or a[1] > .1 or c[1] < 3 or L < 1.5: continue
        for s in (-1, 1):
            ax, C_, u0 = ('z', c[2] if s > 0 else a[2], a[0]) if al else ('x', c[0] if s > 0 else a[0], a[2])
            for q in range(int(L * 1.1)): u = u0 + .4 + (L - .8) * R.random(); y = .5 + .3 * R.randrange(0, int((c[1] - 1.1) / .3)); w = .2 + .1 * R.random(); bx(ax, s, C_, u - w, u + w, y, y + .24, .035, ('#e2c8d8', '#fbf0f6', '#d3b9d6')[R.randrange(3)], 0)
            if L > 2.4 and (i + (s > 0)) % 2:
                u = u0 + .7 + (L - 1.4) * R.random(); h = min(c[1] - .7, 3.2)
                for q in range(8): x, Y, z = at(ax, C_, s, u + .28 * math.sin(q * 1.9), .2 + q * h / 8, .02); r = .42 - .025 * q; blob(r, (x, -z, Y), LA[q % 3], .2, 8, (1, .3, .85) if al else (.3, 1, .85), seed=q + i); x, Y, z = at(ax, C_, s, u + .28 * math.sin(q * 1.9) + (.15 if q % 2 else -.15), .3 + q * h / 8, .15); q % 2 and ball(.07, x, Y, z, HO[(i + q // 3) % 5], seg=5)
    for z in (12.6, 15.6, 18.6, 21.6, 24.6):  # vòm nhà kính
        P = [(19 + math.cos(t) * 6.9, 3.6 + math.sin(t) * 2.7, z) for t in [math.pi * q / 10 for q in range(11)]]; [beam(P[q], P[q + 1], .07, '#ffffff', 6) for q in range(10)]
    [beam((19 + math.cos(t) * 6.9, 3.6 + math.sin(t) * 2.7, 11.2), (19 + math.cos(t) * 6.9, 3.6 + math.sin(t) * 2.7, 25.8), .05, '#ffffff', 6) for t in (.6, 1.1, math.pi / 2, 2.04, 2.54)]
    for x, z, c in ((-4.8, -26.8, '#ff7f9f'), (21.8, -26.8, '#7f8fe8'), (21.8, 3.3, '#ff7f9f'), (-4.8, 3.3, '#7f8fe8'), (5.2, -8.4, '#ffc43d')): chop(x, z, 5.1 if x > -4 or z < 0 else 5.8, 1.05, 2.3, c)
    for ax, s, C_, u, y, col in (('x', -1, -5, -19.5, 4.3, 0), ('x', -1, -5, -14.4, 4.3, 1), ('x', -1, -5, -6.9, 4.1, 2), ('z', 1, 3.5, 6.8, 4.3, 0), ('z', 1, 3.5, 13.4, 4.3, 3), ('x', 1, 22, -19, 4.3, 1), ('x', 1, 22, -5, 4.3, 0), ('z', -1, -27, 6.6, 4.3, 3), ('z', 1, -26.6, 9.9, 4.2, 0), ('z', 1, -26.6, 16.8, 4.2, 1), ('x', -1, 21.6, -24.9, 4.2, 2), ('x', 1, 5.4, -14.4, 4.2, 3), ('z', -1, -12, 10.7, 4.2, 0), ('z', 1, -8.2, 9, 4.2, 1), ('z', 1, -8.2, 16.4, 4.2, 2)): co(ax, s, C_, u, y, .95, 1.9, CO_[col])
    for x, z, s, ax in ((-5, -8, -1, 'x'), (22, -12.4, 1, 'x'), (8.4, 3.5, 1, 'z'), (12, 3.5, 1, 'z'), (6.2, -12, 1, 'z'), (16.6, -12, -1, 'z'), (21.6, -14.4, -1, 'x'), (5.4, -22.4, 1, 'x')):  # đuốc
        q = (x + s * .16, z) if ax == 'x' else (x, z + s * .16); cone(.05, .13, .4, (q[0], -q[1], 2.3), mat('#a86a48', .8), v=8); lit(ball(.14, q[0], 2.6, q[1], '#ffd98a', (1, 1.5, 1), 8), '#ffb04a', 3)
    sign('CHO', 'x', -1, 9.2, 14.2, 2.88, 1.9, .5); sign('CAPHE', 'z', -1, 9.4, .8, 2.45, 2.4, .6)
    bunting((9.2, 3.3, 9), (-3.9, 3.5, 9.5), 20, .6); bunting((9.2, 3.3, 19.5), (2.8, 3.4, 19.2), 10, .4); bunting((3, 3.5, 15.3), (9.2, 3.3, 20), 12, .5); bunting((-8.8, 3.2, 25.6), (-3.4, 3.4, 24.9), 10, .4); bunting((5.4, 4.9, -7.9), (13.6, 4.9, 2.8), 16, .9); bunting((26, 3.3, 11.6), (33.8, 3.3, 19), 14, .6)
    doi(X, Z, ('#a8d890', '#94cc82', '#c0e4a0')); vanh(X, Z, 56, 3, lambda i, x, z: blob(1.9 + .7 * R.random(), (x, -z, 3), LA[i % 3], .15, 10, seed=i)); nuixa(X, Z, 13, 36, ('#a8b8ec', '#bcc8f4', '#94a8e2'), 30, '#ffffff', 18)
    for x, z, h, r, c in ((-18, -62, 26, 5, '#ff7f9f'), (-6, -66, 34, 6, '#7f8fe8'), (8, -64, 24, 5, '#ffc43d'), (62, 10, 22, 4.4, '#ff7f9f'), (66, 22, 28, 5, '#7f8fe8'), (-66, 20, 22, 4.6, '#ffc43d')): [rod(r, h * .25 - .2, x, h * (q + .5) / 4, z, '#f6eaf2', 18) for q in range(4)]; [rod(r + .25, .5, x, h * q / 4, z, '#ffffff', 18) for q in (1, 2, 3)]; rod(r + .5, 1.2, x, h, z, '#ffffff', 18); cone(r + 1, .1, r * 2.3, (x, -z, h + .6 + r * 1.15), mat(c, .7), v=18); [box(x - .8, y, z - r - .1, x + .8, y + 2.4, z + r + .1, '#8a7ab8', .2) for y in (h * .45, h * .72)]
DEN4 = [(3.4, 170, '#ffe0b0', (-1.5, -23.5), (1.5, -18.8)), (2.7, 120, '#ffe0b0', (-2.6, -1.4), (3, -5.6)), (2.4, 80, '#ffe2bc', (-.6, 14), (-.4, 20.4)), (2.8, 120, '#ffe0b0', (29, -21.4), (33.6, -23.4), (34, -17.6)), (3.0, 60, '#ffd8a0', (8.5, -10.4), (18.6, -10.4))]
TROI4 = ('#d4e2ff', 1.08, 33, 8, -38, 4.2, '#fff0cc', '#d8c8ff')
