# Hàm dùng chung cho ba sân kiểu ngõ (pho.py, ga.py, gau.py), nạp sau more.py
SOLID.update({k: 0 for k in 'brail drum jar stall ring2 seat bench bagg kiosk stop hut bpost loco2 clock sheet bed trol vend xray wash ballp bear2 ambu recep sky shelfb copter mach kinh bigbear fort stepb'.split()})
SG3 = 'TRONG TRA LUA LONG BAO PHOCO GA VE2 CHO LY GAU MO XQ THUOC KHOG CHOI'.split(); _sign2 = sign
def sign(k, ax, s, c, u, v, w, h, fr='#fff6ea'):
    if k not in SG3: return _sign2(k, ax, s, c, u, v, w, h, fr)
    i = SG3.index(k); x0, y0 = i % 4 / 4, 1 - (i // 4 + 1) / 4; e = .004; T = [(x0 + e, y0 + e), (x0 + .25 - e, y0 + e), (x0 + .25 - e, y0 + .25 - e), (x0 + e, y0 + .25 - e)]
    if (ax == 'x' and s > 0) or (ax == 'z' and s < 0): T = [T[1], T[0], T[3], T[2]]
    bx(ax, s, c, u - w / 2 - .06, u + w / 2 + .06, v - h / 2 - .06, v + h / 2 + .06, .09, fr); rect(ax, s, c + s * .1, u - w / 2, u + w / 2, v - h / 2, v + h / 2, 'signs3', '#ffffff', 1, T)
def slope(L, tile, col, k=.42, under='wood', ucol='#c98f5a'):  # mái dốc bốn điểm, tự quay mặt lên trời; mặt dưới lót gỗ
    p = [Vector(q) for q in L]; n = (p[1] - p[0]).cross(p[2] - p[0])
    if n.length < 1e-4: n = (p[2] - p[0]).cross(p[3] - p[0])
    if n.y < 0: L = L[::-1]; p = p[::-1]
    o = p[0]; e = (p[1] - p[0]) if (p[1] - p[0]).length > .01 else (p[2] - p[1]); f = min((p[(i + 1) % 4] - p[i] for i in range(4) if (p[(i + 1) % 4] - p[i]).length > .01), key=lambda v: abs(v.y) / v.length); u = f.normalized(); w = Vector((abs(n.x), abs(n.y), abs(n.z))) and n.cross(f).normalized()
    if n.y < 0: w = -w
    T = [((q - o).dot(u), (q - o).dot(w)) for q in p]; T = [(a, -b) for a, b in T] if max(b for a, b in T) <= .01 else T; quad(L, T, tile, col, k)
    if under: quad([(x, y - .1, z) for x, y, z in L][::-1], T[::-1], under, ucol, .16)
def hip(x0, z0, x1, z1, y, h, col, o=.5, tip=True):  # mái ngói bốn mái, bờ nóc và đầu đao cong
    x0 -= o; z0 -= o; x1 += o; z1 += o; W, D = x1 - x0, z1 - z0
    if W >= D: r = D / 2 * .8; A, B = (x0 + r, y + h, (z0 + z1) / 2), (x1 - r, y + h, (z0 + z1) / 2); F = [[(x0, y, z1), (x1, y, z1), B, A], [(x1, y, z0), (x0, y, z0), A, B], [(x1, y, z1), (x1, y, z0), B, B], [(x0, y, z0), (x0, y, z1), A, A]]
    else: r = W / 2 * .8; A, B = ((x0 + x1) / 2, y + h, z0 + r), ((x0 + x1) / 2, y + h, z1 - r); F = [[(x1, y, z1), (x1, y, z0), A, B], [(x0, y, z0), (x0, y, z1), B, A], [(x0, y, z1), (x1, y, z1), B, B], [(x1, y, z0), (x0, y, z0), A, A]]
    for L in F: slope(L, 'tile', col)
    dk = '#5a6288' if col in ('#5f8fd0', '#6f9ad8') else '#a8452f'; beam(A, B, .13, dk, 8); near = lambda q: min((A, B), key=lambda e: (e[0] - q[0]) ** 2 + (e[2] - q[2]) ** 2)
    for q in ((x0, y, z0), (x1, y, z0), (x0, y, z1), (x1, y, z1)):
        beam(q, near(q), .1, dk, 6)
        if tip: sx, sz = (1 if q[0] > x0 + .1 else -1), (1 if q[2] > z0 + .1 else -1); m = (q[0] + sx * .3, y + .16, q[2] + sz * .3); beam(q, m, .09, dk, 6); beam(m, (m[0] + sx * .14, y + .5, m[2] + sz * .14), .07, dk, 6)
    for a, b in (((x0, z0), (x1, z0)), ((x0, z1), (x1, z1)), ((x0, z0), (x0, z1)), ((x1, z0), (x1, z1))): beam((a[0], y - .03, a[1]), (b[0], y - .03, b[1]), .07, '#8a4a2a', 6)
LC = ('#ff5a4a', '#ffb52e', '#ff7fb0', '#5fd0c0', '#b58cff', '#ffe066')
def silk(x, y, z, col, r=.2, e=1.5):  # đèn lồng lụa phát sáng
    lit(ball(r, x, y, z, '#ffffff', (1, .84, 1), 10), col, e); rod(r * .5, r * .22, x, y + r * .82, z, '#6a3a20', 8); rod(r * .5, r * .22, x, y - r * .82, z, '#6a3a20', 8); beam((x, y - r * .9, z), (x, y - r * 2.1, z), r * .1, '#ffcf5a', 4)
def garland(p, q, n, sag=.6, r=.2, e=1.5, k=0):  # dây đèn lồng bắc ngang phố
    T = [(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n - sag * 4 * (t / n) * (1 - t / n), p[2] + (q[2] - p[2]) * t / n) for t in range(n + 1)]
    for t in range(n): beam(T[t], T[t + 1], .014, '#6a3a20', 4)
    for t in range(1, n): x, y, z = T[t]; silk(x, y - r - .05, z, LC[(t + k) % 6], r * (1 + .25 * ((t * 7 + k) % 3 - 1)), e)
def faces(b, y=1.0):  # các đoạn tường lộ ra ngoài của một khối nhà: (trục, phía, mặt, từ, đến)
    i = BX.index(b); a, c = b['a'], b['b']
    for ax, s in (('x', -1), ('x', 1), ('z', -1), ('z', 1)):
        n, u = (0, 2) if ax == 'x' else (2, 0); C = (a if s < 0 else c)[n]; lo = None; q = a[u] + .05
        while q < c[u] + .1:
            P = [0, y, 0]; P[n] = C + s * .15; P[u] = q; ok = q < c[u] and not inside(P, i)
            if ok and lo is None: lo = q
            if not ok and lo is not None: q - lo > 1.3 and (yield ax, s, C, lo - .05, min(q, c[u])); lo = None
            q += .1
def pot(x, z, h, col, y=0):  # chum vại
    r = h * .34; cone(r * .62, r, h * .5, (x, -z, y + h * .25), mat(col, .4), v=14); cone(r, r * .6, h * .38, (x, -z, y + h * .69), mat(col, .4), v=14); rod(r * .68, h * .1, x, y + h * .93, z, '#6a4a3a', 14); [rod(r * 1.01, .03, x, y + h * .48, z, '#fff0d0', 14)]
def jars(a, c, i):
    ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; L = c[ax] - a[ax]; D = c[2 - ax] - a[2 - ax]; n = max(1, round(L / min(D, .85))); h = c[1] - a[1]
    for q in range(n): u = a[ax] + (q + .5) * L / n; v = (a[2 - ax] + c[2 - ax]) / 2; k = h * (1, .86, .94)[(q + i) % 3]; pot(*((u, v) if ax == 0 else (v, u)), k, ('#b5643c', '#4f8f9a', '#c98a4a', '#7a5fa8')[(q + i) % 4], a[1])
def gau_(x, y, z, k, yaw=0, fur='#d99a62', belly='#ffe6c9', bow='#ff5a6e', seg=14, plaster=True):  # gấu bông ngồi, cao khoảng 2.3k
    f = lambda a, b, h: (x + math.cos(yaw) * a * k - math.sin(yaw) * b * k, y + h * k, z + math.sin(yaw) * a * k + math.cos(yaw) * b * k); B = lambda r, a, b, h, col, sc=(1, 1, 1), sg=seg: ball(r * k, *f(a, b, h), col, sc, sg)
    B(.62, 0, 0, .62, fur, (1, .98, 1), seg + 6); B(.42, .32, 0, .6, belly, (.8, 1, .9)); B(.52, .05, 0, 1.52, fur, (1, .92, 1.04), seg + 6)
    for s in (-1, 1): B(.19, 0, s * .4, 1.96, fur); B(.11, .1, s * .4, 1.97, '#ffc4c4', sg=8); B(.24, .56, s * .42, .22, fur, (1.35, .9, .9)); B(.15, .84, s * .42, .24, belly, (.5, 1, 1), 8); B(.2, .28, s * .56, .82, fur, (1.2, 1, .9)); B(.065, .5, s * .2, 1.62, '#3a2438', sg=8); B(.09, .46, s * .33, 1.44, '#ff9fae', (.6, .7, 1), 8); B(.13, .4, s * .13, 1.1, bow, (.7, .8, 1.2), 8)
    B(.22, .42, 0, 1.44, belly, (.9, .8, 1.1)); B(.075, .62, 0, 1.52, '#5a3038', (.8, .8, 1.2), 8); B(.07, .46, 0, 1.1, '#ffd34d', sg=6)
    if plaster: B(.13, .36, .3, 1.8, '#fff6ea', (.6, .5, 1.1), 8)
def stack(a, c, i):  # chồng va li, rương
    cs = ('#e8604c', '#38a9a8', '#ffc24d', '#6a5fb8', '#5b9bf0', '#c9794a'); y = a[1]; q = 0; top = c[1]
    while y < top - .05:
        h = min(.46, top - y) if top - y < .75 else .4 + .08 * ((i + q) % 2); e = .04 * (q % 2); col = cs[(i * 2 + q) % 6]; box(a[0] + e, y, a[2] + e, c[0] - e, y + h, c[2] - e, col, .06)
        for t in (.25, .75): u = a[0] + (c[0] - a[0]) * t; box(u - .05, y - .003, a[2] + e - .02, u + .05, y + h + .012, c[2] - e + .02, '#8a5236', .01)
        box((a[0] + c[0]) / 2 - .14, y + h * .55, a[2] + e - .05, (a[0] + c[0]) / 2 + .14, y + h * .72, c[2] - e + .05, '#ffe08a', .01); y += h; q += 1
def benchy(a, c, col='#c98f5a', leg='#5a6288'):
    ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; y0 = a[1]; sy = min(.5, (c[1] - y0) * .6) + y0; box(a[0], sy - .1, a[2], c[0], sy, c[2], col, .02); M = (a[2 - ax] + c[2 - ax]) / 2
    box(*((a[0], sy + .08, M - .05, c[0], c[1], M + .05) if ax == 0 else (M - .05, sy + .08, a[2], M + .05, c[1], c[2])), col, .02)
    for t in (.08, .5, .92): u = a[ax] + (c[ax] - a[ax]) * t; box(*((u - .05, y0, a[2] + .06, u + .05, c[1] - .08, c[2] - .06) if ax == 0 else (a[0] + .06, y0, u - .05, c[0] - .06, c[1] - .08, u + .05)), leg, .01)
