# Hình các chốt cao trong public/game/fps-thu.js (ct sàn, cb bậc đặc, cn bậc treo, cl cột, cc lõi tháp, cr lan can). Mép nào đứng được đều viền vàng để nhìn là biết đường nhảy.
_c = open(os.path.join(HERE, 'chot.py')).read(); exec(_c[:_c.index('def chot():')])
SOLID.update({'ct': 0, 'cb': 0, 'cl': 0, 'cn': 0, 'cr': 0, 'cc': 0}); THU = DB['thu']; EV = 1.1 if SID == 'vien' else .35
if 'khoi' not in globals():
    _k = open(os.path.join(HERE, 'khu.py')).read(); exec(_k[_k.index('def khoi('):_k.index('def dovat(')]); CON = ('#6fcfc0', '#ff9fb8', '#8fb4f0', '#ffc46b', '#c9a5ff', '#ff8fb4')
WOOD = {'trai': '#ffe2b4', 'hoc': '#fff0d0', 'vien': '#ffd6f2', 'gau': '#ffe6f0', 'cang': '#ffe9cf', 'deo': '#ffe8cc'}[SID]; COT = {'trai': '#a8683a', 'hoc': '#ff9f45', 'vien': '#ff5f7e', 'gau': '#6fcfc0', 'cang': '#4a5a8a', 'deo': '#8a5a44'}[SID]; MAU = {'trai': ('#e8604c', '#ffc43d', '#5fae55', '#4fa8e0'), 'hoc': ('#ff7f9f', '#5fb0ea', '#ffb347', '#6fcf97', '#a583e6', '#ff8a5c'), 'vien': ('#ff5f7e', '#5f8fe8', '#9a6fe0', '#2fb8a6', '#ffb04d'), 'gau': ('#ff9fb8', '#6fcfc0', '#8fb4f0', '#ffc46b'), 'cang': ('#ff7a5c', '#4fa8e0', '#ffc43d', '#4fc0a0', '#a583e6'), 'deo': ('#ff6f91', '#5fb0ea', '#ffc43d', '#6fcf97', '#a583e6')}[SID]
def glow(o, col, e): o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(mat(col, .5, 0, e)); return o  # khối dùng chung lưới: chép riêng trước khi đổi màu
def khuc(a, c, v, n):  # thân bậc đặc, chia từng khúc 1,05 m
    H = c[1] - a[1]; m = max(1, round(H / 1.05))
    for q in range(m):
        y0, y1 = a[1] + q * H / m, a[1] + (q + 1) * H / m; col = MAU[(v + n + q) % len(MAU)]; A, B = (a[0], y0, a[2]), (c[0], y1, c[2]); last = q == m - 1; sd = 'xXzZ' + ('Y' if last else '')
        if SID == 'trai' and v % 2 == 0: hay((a[0], y0, a[2]), (c[0], y1, c[2]), q + n); continue
        if SID == 'trai': khoi(A, B, 'wood', ('#ffe2ba', '#f5d0a0')[q % 2], sd); [box(x, y0, z, x + .12, y1, z + .12, '#a8683a', 0) for x in (a[0] - .01, c[0] - .11) for z in (a[2] - .01, c[2] - .11)]; [bx(ax, s, C_, u0 + .1, u1 - .1, y, y + .1, .02, '#a8683a', 0) for ax, s, C_, u0, u1 in mat4(A, B) for y in (y0, y1 - .1)]; [bm_(at(ax, C_, s, u0 + .1, y0 + .1, .0), at(ax, C_, s, u1 - .1, y1 - .1, .0), .05, '#b9764a', 4) for ax, s, C_, u0, u1 in mat4(A, B)]
        elif SID == 'hoc':  # chồng sách khổng lồ: bìa màu, ruột trắng, gáy quay mỗi cuốn một phía
            s = (q + v + n) % 4; khoi((a[0] + .06, y0, a[2] + .06), (c[0] - .06, y1, c[2] - .06), 'plaster', '#fff4dc', 'xXzZ'); box(a[0], y0, a[2], c[0], y0 + .1, c[2], col, 0); T = box(a[0], y1 - .1, a[2], c[0], y1 - .002, c[2], col, 0); last and grid(T, 3); sp = ((a[0], a[2], a[0] + .09, c[2]), (c[0] - .09, a[2], c[0], c[2]), (a[0], a[2], c[0], a[2] + .09), (a[0], c[2] - .09, c[0], c[2]))[s]; grid(box(sp[0], y0 + .01, sp[1], sp[2], y1 - .01, sp[3], col, 0), 2); ax, sg, C_ = (('x', -1, a[0]), ('x', 1, c[0]), ('z', -1, a[2]), ('z', 1, c[2]))[s]; u0, u1 = (a[2], c[2]) if s < 2 else (a[0], c[0]); [bx(ax, sg, C_, u0 + (u1 - u0) * t - .05, u0 + (u1 - u0) * t + .05, y0 + .1, y1 - .1, .014, '#fff3c4', 0) for t in (.2, .8)]; star_(ax, sg, C_, (u0 + u1) / 2, (y0 + y1) / 2, .22, '#fff3c4', .02)
            [bx(ax2, s2, C2, u0 + .07, u1 - .07, y0 + y, y0 + y + .02, -.05, '#e3d2b0', 0, 0) for ax2, s2, C2, u0, u1 in mat4(A, B) for y in (.35, .6, .8)] if last else None
        elif SID == 'vien': khoi(A, B, 'plaster', col, sd); [bx(ax, s, C_, (u0 + u1) / 2 - .11, (u0 + u1) / 2 + .11, y0, y1, .02, '#fff3c4', 0) for ax, s, C_, u0, u1 in mat4(A, B)]; [bx(ax, s, C_, u0, u1, y1 - .14, y1 - .02, .03, '#fff3c4', 0) for ax, s, C_, u0, u1 in mat4(A, B)]; [star_(ax, s, C_, (u0 + u1) / 2, (y0 + y1) / 2, .27, '#ffd34d', .03) for ax, s, C_, u0, u1 in mat4(A, B)]
        elif SID == 'deo': khoi(A, B, 'wood', ('#e8b080', '#f5cf9c')[q % 2], 'xXzZ' + ('Y' if last else ''), ('plaster', '#f6fbff')); [box(x, y0, z, x + .14, y1, z + .14, '#9a6248', 0) for x in (a[0] - .01, c[0] - .13) for z in (a[2] - .01, c[2] - .13)]; [bx(ax, s, C_, u0 + .12, u1 - .12, y1 - .2, y1 - .05, .025, col, 0) for ax, s, C_, u0, u1 in mat4(A, B)]
        elif SID == 'cang': khoi(A, B, 'siding', col, sd); corners(A, B, '#fff6ea', .08)
        else: khoi(A, B, 'plaster', '#fffaf2', sd); box(a[0] - .01, y1 - .24, a[2] - .01, c[0] + .01, y1 - .001, c[2] + .01, col, 0); [(bx(ax, s, C_, (u0 + u1) / 2 - .22, (u0 + u1) / 2 + .22, (y0 + y1) / 2 - .17, (y0 + y1) / 2 - .02, .02, '#ff5f7e', 0), bx(ax, s, C_, (u0 + u1) / 2 - .075, (u0 + u1) / 2 + .075, (y0 + y1) / 2 - .31, (y0 + y1) / 2 + .12, .022, '#ff5f7e', 0)) for ax, s, C_, u0, u1 in mat4(A, B)]
def mai4(t, col, hm=2.9, k=1.7, v=4, r=None):  # mái che trên bốn cột mảnh, cao quá đầu người nhảy
    x0, z0, x1, z1, h = t; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; [rod(.06, hm, x, h + hm / 2, z, '#ffffff', 6) for x in (x0 + .12, x1 - .12) for z in (z0 + .12, z1 - .12)]; w = max(x1 - x0, z1 - z0) / 2 + .35; cone(w * (1.42 if v == 4 else 1.15), .08, k, (cx, -cz, h + hm + k / 2), mat(col, .7), v=v, rot=(0, 0, math.pi / 4 if v == 4 else 0)); ball(.18, cx, h + hm + k + .08, cz, VANG, seg=10); return cx, h + hm + k, cz
def tuong_tron(x, y, z, r, col, e=2): return glow(ball(r, x, y, z, '#ffffff', seg=16), col, e)
def rieng(v, t):  # điểm nhấn riêng của từng chốt để nhớ đường
    x0, z0, x1, z1, h = t; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; key = SID + str(v); S4 = [(x, z) for x in (x0 + .12, x1 - .12) for z in (z0 + .12, z1 - .12)]
    def co2(): co_(x0 + .25, z0 + .25, h, MAU[v % len(MAU)]); co_(x1 - .25, z1 - .25, h, MAU[(v + 1) % len(MAU)])
    if key in ('trai3', 'vien5', 'gau0', 'cang0', 'cang8'): box(x0, h + 2.86, z0, x1, h + 2.98, z1, '#ffffff', .03)
    if key == 'trai2':  # cối xay gió: mái nón đỏ, bốn cánh
        X, Y, Z = mai4(t, '#e8604c', 2.9, 2.2, 12); fz = z0 - .55; rod(.24, 1, cx, h + 3.5, z0 - .2, '#8a5a3c', 12, (math.pi / 2, 0, 0))
        for q in range(4):
            g_ = q * math.pi / 2 + .4; d = (math.cos(g_), math.sin(g_)); n = (-d[1], d[0]); bm_((cx, h + 3.5, fz), (cx + d[0] * 3.3, h + 3.5 + d[1] * 3.3, fz), .07, '#8a5a3c')
            for w in range(6): r = .8 + w * .46; p = (cx + d[0] * r, h + 3.5 + d[1] * r, fz); bm_(p, (p[0] + n[0] * .85, p[1] + n[1] * .85, fz), .05, '#fff3dc', 4)
            p = (cx + d[0] * .7 + n[0] * .85, h + 3.5 + d[1] * .7 + n[1] * .85, fz); bm_(p, (p[0] + d[0] * 2.6, p[1] + d[1] * 2.6, fz), .05, '#fff3dc', 4)
    elif key == 'trai3': [rod(.06, 3, x, h + 1.5, z, '#a8683a', 6) for x, z in S4]; rod(1.9, 2, cx, h + 4, cz, '#d99a58', 24, bev=.04); [rod(1.94, .1, cx, h + y, cz, '#8a5a3c', 24) for y in (3.3, 4.0, 4.7)]; cone(2.2, .1, 1.1, (cx, -cz, h + 5.5), mat('#e8604c', .7), v=24)
    elif SID == 'deo' and THU[v].get('ben'): pass
    elif key == 'deo7': mai4(t, '#ff6f91', 2.9, 2.0, 12)
    elif key == 'trai6': mai4(t, '#8fb4d0', 2.9, 1.9, 20)
    elif key in ('trai7', 'hoc4'): [blob(r, (cx + dx, -(cz + dz), h + y), ('#5fb85f', '#79cc6a', '#93dc7c')[q % 3], .13, 14, seed=q + v) for q, (dx, y, dz, r) in enumerate(((0, 4.6, 0, 1.9), (-1.7, 4.2, .6, 1.3), (1.7, 4.3, -.5, 1.35), (.3, 4.1, 1.7, 1.2), (-.3, 4.2, -1.7, 1.2)))]; [rod(.09, 3.6, x, h + 1.8, z, '#8a5a3c', 8) for x, z in S4]; key == 'trai7' and cone(.62, .45, h - .4, (cx, -cz, (h - .4) / 2), mat('#8a5a3c', .9), v=12)
    elif key == 'hoc1':  # tháp đồng hồ
        mai4(t, '#e0665a', 3.0, 2.6); box(x0 + .1, h + 2.75, z0 + .1, x1 - .1, h + 3.0, z1 - .1, '#ffffff', .04)
        for ax, s, C_, u in (('x', -1, x0, cz), ('x', 1, x1, cz), ('z', -1, z0, cx), ('z', 1, z1, cx)): X, Y, Z = at(ax, C_, s, u, h - 1.5 + 4.6, .1); rr = (0, math.pi / 2, 0) if ax == 'x' else (math.pi / 2, 0, 0); rod(.95, .14, X, Y, Z, '#ffcf1f', 24, rr); rod(.82, .18, X, Y, Z, '#ffffff', 24, rr); p = at(ax, C_, s, u, h + 3.1, .22); bm_(p, at(ax, C_, s, u, h + 3.7, .22), .04, '#4a3f55'); bm_(p, at(ax, C_, s, u + .42, h + 3.25, .22), .04, '#ff5f7e')
    elif key == 'hoc5':  # khối xếp hình chữ nổi ở góc
        for q, (x, z) in enumerate(S4): box(x - .25, h, z - .25, x + .25, h + .5, z + .25, MAU[q], .05) if q != 2 else None
        co2()
    elif key == 'hoc6': hoop(cx, z1 + .1, 1) if 0 else None; rod(.08, 3, cx, h + 1.5, z0 + .1, '#5a6288', 8); box(cx - 1, h + 2.4, z0 + .02, cx + 1, h + 3.8, z0 + .12, '#ffffff', .03); box(cx - .35, h + 2.7, z0 + .1, cx + .35, h + 3.2, z0 + .15, '#ff7a5c', 0); T = [(cx + math.cos(q * math.tau / 14) * .36, h + 2.6, z0 + .55 + math.sin(q * math.tau / 14) * .36) for q in range(14)]; [bm_(T[q], T[(q + 1) % 14], .035, '#ff7a5c', 5) for q in range(14)]
    elif key == 'vien1':  # đu quay lớn: vành đèn và các khoang treo, sàn là ga trên cao
        y = h + 4.6; z = z0 - .9; rr = 4.0; Tq = [(cx + math.cos(q * math.tau / 20) * rr, y + math.sin(q * math.tau / 20) * rr, z) for q in range(20)]
        for q in range(20): glow(bm_(Tq[q], Tq[(q + 1) % 20], .08, '#ffffff'), ('#ff7fb0', '#5fe0ff')[q % 2], 2.2)
        for q in range(10): bm_((cx, y, z), Tq[q * 2], .045, '#ffffff', 5); X, Y, Z = Tq[q * 2]; box(X - .5, Y - 1.05, z - .5, X + .5, Y - .35, z + .5, MAU[q % 5], .1); box(X - .55, Y - .1, z - .55, X + .55, Y + .05, z + .55, '#ffffff', .05); [bm_((X + e, Y - .35, z), (X + e, Y - .08, z), .03, '#ffffff', 4) for e in (-.45, .45)]
        tuong_tron(cx, y, z, .5, '#ffd34d', 2.4); [bm_((cx + s * 2, 0, z), (cx, y, z), .16, '#8f6fe0', 8) for s in (-1, 1)]
    elif key == 'vien2':  # cột buồm: buồm sọc, cờ
        cx, cz = -6.2, 15.1; rod(.13, 4.4, cx, h + 2.2, cz, '#b9764a', 10); rod(.07, 4.6, cx, h + 4.0, cz, '#b9764a', 8, (math.pi / 2, 0, 0)); [box(cx - .03, h + 2.75, cz - 2.1 + q * .6, cx + .03, h + 3.95, cz - 1.5 + q * .6, ('#ffffff', RE)[q % 2], 0) for q in range(7)]; co_(cx, cz, h + 3.3, RE)
    elif key == 'vien4': [rod(.06, 2.9, x, h + 1.45, z, '#ffffff', 6) for x, z in S4]; ball(3.3, cx, h + 2.9, cz, '#ff5f7e', (1, .58, 1), 24); [ball(.42, cx + math.cos(q * 1.26) * 2.3, h + 4.2 - .25 * (q % 2), cz + math.sin(q * 1.26) * 2.3, '#fff6ea', (1, .5, 1), 10) for q in range(5)]; ball(.5, cx, h + 4.75, cz, '#fff6ea', (1, .4, 1), 10); rod(3.1, .12, cx, h + 2.85, cz, '#ffe0c8', 24)
    elif key == 'vien5': [rod(.06, 2.9, x, h + 1.45, z, '#ffffff', 6) for x, z in S4]; rod(1.6, .2, cx, h + 2.95, cz, '#ffd34d', 20, bev=.04); tuong_tron(cx, h + 4.2, cz, 1.2, '#ffe08a', 2.6); cone(1.4, .1, .9, (cx, -cz, h + 5.7), mat('#6a4fd0', .6), v=16)
    elif key == 'vien6':  # đường ray tàu lượn
        for z in (cz - .55, cz + .55): box(x0 - .1, h, z - .05, x1 + .1, h + .1, z + .05, '#ffffff', 0)
        [box(x0 + .3 + q * .8, h - .0, cz - .8, x0 + .45 + q * .8, h + .05, cz + .8, '#8f6fe0', 0) for q in range(int((x1 - x0 - .4) / .8))]; [glow(ball(.09, x0 + .4 + q * 1.2, h - .18, z, '#ffffff', seg=6), ('#ff7fb0', '#5fe0ff', '#ffd34d')[q % 3], 2.4) for q in range(11) for z in (z0 - .04, z1 + .04)]
    elif key == 'vien7':  # bánh kem: nến ở mép
        [(rod(.09, .5, x, h + .25, z, MAU[q], 8), glow(ball(.1, x, h + .6, z, '#ffffff', (1, 1.5, 1), 8), '#ffb45a', 2.6)) for q, (x, z) in enumerate(S4)]
    elif key == 'vien3': [bm_((x, h, z), (x, 7.5, z), .03, '#ffffff', 5) for x, z in S4]; co2()
    elif key == 'gau0': [rod(.06, 2.9, x, h + 1.45, z, '#ffffff', 6) for x, z in S4]; rod(2.2, .16, cx, h + 2.95, cz, '#ffd34d', 24, bev=.03); gau_(cx, h + 3.0, cz, 1.3, math.pi / 2)
    elif key == 'gau1': mai4(t, '#ff8fb4', 2.9, 1.6, 12)
    elif key == 'cang0':  # hải đăng: buồng đèn sáng
        [rod(.07, 2.9, x, h + 1.45, z, '#ffffff', 6) for x, z in S4]; rod(1.9, .2, cx, h + 2.95, cz, '#4a5a8a', 24, bev=.03); rod(1.1, 1.5, cx, h + 3.8, cz, '#bfe6ff', 16); tuong_tron(cx, h + 3.8, cz, .75, '#ffe08a', 2.2); cone(1.8, .1, 1.5, (cx, -cz, h + 5.3), mat('#ff5f5f', .6), v=20); ball(.2, cx, h + 6.1, cz, VANG, seg=10)
    elif key == 'cang3':  # cần cẩu
        [rod(.09, 3.1, x, h + 1.55, z, '#ffc43d', 6) for x, z in S4]; box(cx - .9, h + 3.1, cz - .9, cx + .9, h + 4.6, cz + .9, '#ffc43d', .08); box(cx - .95, h + 3.5, cz - .5, cx + .95, h + 4.2, cz + .5, '#8cc6ee', .03); Y = h + 4.8
        for y, dz in ((Y, -.4), (Y, .4), (Y + .8, 0)): bm_((cx - 4, y if y == Y else Y + .3, cz + dz), (cx + 10, y if y == Y else Y + .2, cz + dz), .07, '#ffc43d')
        for q in range(14): X = cx - 4 + q; bm_((X, Y, cz - .4), (X + .5, Y + .6, cz), .035, '#ffc43d', 4); bm_((X + .5, Y + .6, cz), (X + 1, Y, cz + .4), .035, '#ffc43d', 4)
        box(cx - 4.6, Y - .9, cz - .7, cx - 3.2, Y + .3, cz + .7, '#8a93b8', .06); bm_((cx + 8.5, Y, cz), (cx + 8.5, Y - 2.2, cz), .03, '#4a3f55', 4); box(cx + 7.4, Y - 4.0, cz - .8, cx + 9.6, Y - 2.4, cz + .8, '#4fa8e0', .05)
    elif key == 'cang7':  # phao tiêu: đèn nháy trên đỉnh
        [bm_((x, h, z), (cx, h + 3.6, cz), .07, '#ff7a5c', 6) for x, z in S4]; tuong_tron(cx, h + 3.8, cz, .35, '#ff9a7a', 2.2)
    elif key == 'cang8': [rod(.07, 3, x, h + 1.5, z, '#4a5a8a', 6) for x, z in S4]; rod(2.1, 2.2, cx, h + 4.1, cz, '#7fd0e8', 24, bev=.05); rod(2.13, .5, cx, h + 4.1, cz, '#ffffff', 24); cone(2.3, .1, 1, (cx, -cz, h + 5.7), mat('#4f7fc0', .6), v=24)
    else: co2()
def chot():
    low = {}; seq = {}; IX = {id(b): i for i, b in enumerate(BX)}
    for b in CHOT:
        a, c, v, k = b['a'], b['b'], b['v'], b['k']; n = seq[v] = seq.get(v, -1) + 1; T_ = THU[v]
        if k == 'cb': khuc(a, c, v, n); vien(a, c, EV); low.setdefault(v, []).append(b)
        elif k == 'cn':  # bậc treo: ván có nẹp, thanh chống vào lõi hoặc cột
            khoi(a, c, 'wood', WOOD); rect('y', -1, a[1], a[0], c[0], a[2], c[2], 'wood', '#d9a878', .5); vien(a, c, EV); cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
            if T_.get('loi'): L = T_['loi']; px, pz = min(max(cx, L[0]), L[2]), min(max(cz, L[1]), L[3])
            else: px, pz = T_['cot'][0]
            [bm_((cx + (px - cx) * f, a[1], cz + (pz - cz) * f), (px, a[1] - .75, pz), .07, COT) for f in (.0, .35)]; glow(ball(.1, cx, a[1] - .12, cz, '#fff3c0', seg=8), '#ffe08a', EV + .6)
        elif k == 'cl': o = grid(box(*a, *c, COT, 0), 3)
        elif k == 'cc':
            t, c1, c2 = {'trai': ('siding', '#fff0d6', '#e8604c'), 'hoc': ('brick', '#ffcf9a', '#e0665a'), 'vien': ('plaster', '#ffe3f4', '#ff7fb0'), 'gau': ('plaster', '#fff4ea', '#6fcfc0'), 'cang': ('plaster', '#ffffff', '#ff5f5f'), 'deo': ('siding', '#e0a878', '#c9805a')}[SID]; y = a[1]; q = 0
            while y < c[1] - .05: y2 = min(c[1], y + 1.25); khoi((a[0], y, a[2]), (c[0], y2, c[2]), t, (c1, c2)[q % 2] if SID in ('cang', 'vien') else c1 if y > a[1] else c2, 'xXzZ'); y = y2; q += 1
            for ax, s, C_, u0, u1 in mat4(a, c): window(ax, s, C_, (u0 + u1) / 2, a[1] + 2.0, .8, 1.0, '#ffffff', None, False, True) if (ax, s) not in (('z', -1),) else door(ax, s, C_, (u0 + u1) / 2, c2) if a[1] == 0 else None
        elif k == 'cr': khoi(a, c, 'plaster', MAU[v % len(MAU)], 'xXzZ'); box(a[0] - .04, c[1] - .01, a[2] - .04, c[0] + .04, c[1] + .07, c[2] + .04, '#ffffff', 0)
        elif k == 'ct':
            if c[1] - a[1] > 1:
                if SID == 'cang':  # núi thùng hàng
                    H = c[1] - a[1]; m = round(H / 2.1); W = c[0] - a[0]; D = c[2] - a[2]
                    for q in range(m): [cont((a[0], a[1] + q * H / m, a[2] + p * D / 2 + .01), (c[0], a[1] + (q + 1) * H / m, a[2] + (p + 1) * D / 2 - .01), v + q * 2 + p) for p in (0, 1)]
                elif SID == 'trai': hay(a, c, v)
                elif SID == 'deo':  # núi băng xếp tảng
                    H = c[1] - a[1]; [khoi((a[0], a[1] + q * H / 3, a[2]), (c[0], a[1] + (q + 1) * H / 3, c[2]), 'stone', ('#a8d8f8', '#c4e8ff', '#dff4ff')[q], 'xXzZ' + ('Y' if q == 2 else ''), ('plaster', '#f6fbff')) for q in range(3)]; [ball(.5, *at(ax, C_, s, u0 + (p + .5) * (u1 - u0) / 5, c[1] - .12, .0), '#ffffff', (.4, .5 + .3 * (p % 2), 1) if ax == 'x' else (1, .5 + .3 * (p % 2), .4), 10) for ax, s, C_, u0, u1 in mat4(a, c) for p in range(5)]
                elif SID == 'vien':  # bánh kem ba tầng
                    H = c[1] - a[1]
                    for q in range(3): khoi((a[0], a[1] + q * H / 3, a[2]), (c[0], a[1] + (q + 1) * H / 3, c[2]), 'plaster', ('#ffb7d8', '#fff0d0', '#c9a5ff')[q], 'xXzZ' + ('Y' if q == 2 else '')); [ball(.26, *at(ax, C_, s, u0 + (p + .5) * (u1 - u0) / 8, a[1] + (q + 1) * H / 3 - .2, .02), '#ffffff', (.6, 1, 1) if ax == 'x' else (1, 1, .6), 8) for ax, s, C_, u0, u1 in mat4(a, c) for p in range(8)]
                else:  # tủ đồ chơi, kệ
                    khoi(a, c, 'wood', '#ffd9a8'); H = c[1] - a[1]
                    for ax, s, C_, u0, u1 in mat4(a, c): [(bx(ax, s, C_, u0 + .15 + p * (u1 - u0) / 3, u0 - .15 + (p + 1) * (u1 - u0) / 3, a[1] + .25 + q * H / 4, a[1] + (q + 1) * H / 4 - .15, .05, MAU[(p + q + v) % len(MAU)], .03), ball(.08, *at(ax, C_, s, u0 + (p + .5) * (u1 - u0) / 3, a[1] + (q + .55) * H / 4, .08), '#fff3c4', seg=8)) for p in range(3) for q in range(4)]
            else:
                khoi(a, c, 'plaster', MAU[v % len(MAU)], 'xXzZ', None); rect('y', 1, c[1], a[0], c[0], a[2], c[2], 'wood', WOOD); rect('y', -1, a[1], a[0], c[0], a[2], c[2], 'wood', '#d9a878', .5)
            vien(a, c, EV)
    for v, c in enumerate(THU): rieng(v, c['t'])
    for L in low.values(): b = min(L, key=lambda q: q['b'][1]); mui(b['a'], b['b'], EV + .2)
