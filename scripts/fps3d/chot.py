# Hình các chốt cao (khối ct mặt bệ, cb bậc nhảy, cl chân trong public/game/fps-chot.js), mỗi sân một kiểu. Mép bậc và mép bệ luôn viền vàng để nhìn là biết leo được.
SOLID.update({'ct': 0, 'cb': 0, 'cl': 0})
VANG = '#ffcf1f'; SID = os.environ.get('SAN')
def glow(o, col, e): o.data.materials.clear(); o.data.materials.append(mat(col, .5, 0, e)); return o
def bm_(p, q, r, col, v=6):
    d = Vector((q[0] - p[0], -(q[2] - p[2]), q[1] - p[1])); o = cyl(r, d.length, ((p[0] + q[0]) / 2, -(p[2] + q[2]) / 2, (p[1] + q[1]) / 2), mat(col, .6), 0, rot=d.to_track_quat('Z', 'Y').to_euler(), v=v); return o
def vien(a, c, e=.35, w=.075):  # viền vàng quanh mép trên
    y0, y1 = c[1] - .085, c[1] + .006; o = .014
    for x0, z0, x1, z1 in ((a[0] - o, a[2] - o, c[0] + o, a[2] + w), (a[0] - o, c[2] - w, c[0] + o, c[2] + o), (a[0] - o, a[2] + w, a[0] + w, c[2] - w), (c[0] - w, a[2] + w, c[0] + o, c[2] - w)): glow(box(x0, y0, z0, x1, y1, z1, VANG, 0), VANG, e)
def mui(a, c, e=.5):  # mũi tên chỉ lên ở bốn mặt bậc dưới cùng
    cx, cz = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2; y = a[1] + (c[1] - a[1]) * .5
    for q in (0, .2):
        for n, s in ((0, -1), (0, 1), (2, -1), (2, 1)):
            C = (a if s < 0 else c)[n] + s * .02
            for d in (-1, 1): p1 = (C, y + q - .04, cz + d * .2) if n == 0 else (cx + d * .2, y + q - .04, C); p2 = (C, y + q + .12, cz) if n == 0 else (cx, y + q + .12, C); glow(bm_(p1, p2, .032, VANG, 5), VANG, e)
def co_(x, z, y, col):  # cờ nhỏ ở góc để thấy chốt từ xa
    bm_((x, y, z), (x, y + 1.75, z), .028, '#ffffff', 6); me = bpy.data.meshes.new('co'); V = [(x, -z, y + 1.72), (x, -z, y + 1.2), (x + .62, -z - .06, y + 1.46)]; me.from_pydata(V, [], [(0, 1, 2)]); me.materials.append(mat(col, .8)); o = bpy.data.objects.new('co', me); C.objects.link(o); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .02; ball(.055, x, y + 1.78, z, VANG, seg=8)
def star_(ax, s, c, u, v, r, col, d=.05):  # ngôi sao nổi trên mặt đứng
    me = bpy.data.meshes.new('sao'); P = []
    for q in range(10): t = q * math.pi / 5 + math.pi / 2; k = r if q % 2 == 0 else r * .46; X, Y, Z = (c + s * d, v + math.sin(t) * k, u + math.cos(t) * k) if ax == 'x' else (u + math.cos(t) * k, v + math.sin(t) * k, c + s * d); P.append((X, -Z, Y))
    X, Y, Z = (c + s * (d + .03), v, u) if ax == 'x' else (u, v, c + s * (d + .03)); P.append((X, -Z, Y)); me.from_pydata(P, [], [(q, (q + 1) % 10, 10) for q in range(10)] + [(10, (q + 1) % 10, q) for q in range(10)]); me.materials.append(mat(col, .5)); o = bpy.data.objects.new('sao', me); C.objects.link(o)
def mat4(a, c): return (('x', -1, a[0], a[2], c[2]), ('x', 1, c[0], a[2], c[2]), ('z', -1, a[2], a[0], c[0]), ('z', 1, c[2], a[0], c[0]))
def bo(o, dirs):  # bỏ các mặt khuất, dirs: hướng (x, y, z) của mặt cần bỏ
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if any(f.normal.x * x + f.normal.z * y - f.normal.y * z > .9 for x, y, z in dirs)], context='FACES'); o.data = o.data.copy(); bm.to_mesh(o.data); bm.free(); return o
UD = [(0, 1, 0), (0, -1, 0)]
def sach(a, c, n, v):  # chồng sách khổng lồ
    H = (c[1] - a[1]) / n; K = ('#ff7f9f', '#5fb0ea', '#ffb347', '#6fcf97', '#a583e6', '#ff8a5c')
    for q in range(n):
        col = K[(v * 2 + q) % 6]; y = a[1] + q * H; j = .0 if q == n - 1 else .05 * ((q * 3 + v) % 3); s = (q + v) % 4; A = [a[0] + j, a[2] + j * .5]; B = [c[0] - j * .5, c[2] - j]
        box(A[0], y, A[1], B[0], y + .07, B[1], col, 0); T = box(A[0], y + H - .07, A[1], B[0], y + H - .002, B[1], col, 0); q == n - 1 and grid(T, 4); e = [.07] * 4; e[s] = .05
        grid(bo(box(A[0] + e[0], y + .06, A[1] + e[2], B[0] - e[1], y + H - .06, B[1] - e[3], '#fff8e6', 0), UD), 4); sp = ((A[0], A[1], A[0] + .08, B[1]), (B[0] - .08, A[1], B[0], B[1]), (A[0], A[1], B[0], A[1] + .08), (A[0], B[1] - .08, B[0], B[1]))[s]
        grid(bo(box(sp[0] - .003, y + .01, sp[1] - .003, sp[2] + .003, y + H - .01, sp[3] + .003, col, 0), UD + [((1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1))[s]]), 3)
        for t in (.2, .8): X0, Z0, X1, Z1 = sp; o = .012; L = (X1 - X0) if s > 1 else (Z1 - Z0); bo(box(*((X0 + L * t - .05, y + .02, Z0 - o, X0 + L * t + .05, y + H - .02, Z1 + o) if s > 1 else (X0 - o, y + .02, Z0 + L * t - .05, X1 + o, y + H - .02, Z0 + L * t + .05)), '#fff3c4', 0), UD)
def buc(a, c, v, big):  # bục xiếc: sọc đứng, sao vàng
    c1, c2 = (('#ff5f7e', '#fff4e6'), ('#5f8fe8', '#fff4e6'), ('#9a6fe0', '#ffe9b0'), ('#2fb8a6', '#fff4e6'))[v % 4]; grid(box(a[0] + .03, a[1], a[2] + .03, c[0] - .03, c[1] - .01, c[2] - .03, c2, .02), 3); W = c[0] - a[0]; D = c[2] - a[2]; n = 5 if big else 3
    for ax, s, C_, u0, u1 in mat4(a, c):
        for q in range(n): k = (u1 - u0) / (2 * n + 1); u = u0 + k * (2 * q + 1); grid(bo(bx(ax, s, C_ - s * .04, u, u + k, a[1] + .02, c[1] - .06, .06, c1, 0), UD + [(-s, 0, 0) if ax == 'x' else (0, 0, -s)]), 2)
        star_(ax, s, C_, (u0 + u1) / 2, (a[1] + c[1]) / 2 + .05, .52 if big else .3, '#ffd34d')
        if big:
            for q in range(4): u = u0 + (u1 - u0) * (q + .5) / 4; X, Y, Z = at(ax, C_, s, u, c[1] - .2, .06); glow(ball(.075, X, Y, Z, '#fff3c0', seg=6), ('#ffe9a0', '#ffb0d0', '#a8f0ff')[q % 3], 2.4)
    grid(box(a[0], c[1] - .03, a[2], c[0], c[1], c[2], c1, 0), 2)
def thuoc(a, c, v, big):  # thùng thuốc: nắp màu, chữ thập
    col = ('#6fcfc0', '#ff9fb8', '#8fb4f0', '#ffc46b')[v % 4]; grid(box(a[0] + .02, a[1], a[2] + .02, c[0] - .02, c[1], c[2] - .02, '#fffaf2', .05), 5); h = .42 if big else .26; grid(box(a[0], c[1] - h, a[2], c[0], c[1] + .001, c[2], col, .03), 4); box(a[0], a[1], a[2], c[0], a[1] + .12, c[2], col, .02)
    for ax, s, C_, u0, u1 in mat4(a, c): r = .34 if big else .2; u, y = (u0 + u1) / 2, a[1] + (c[1] - a[1] - h) * .56; bx(ax, s, C_ - s * .02, u - r, u + r, y - r * .34, y + r * .34, .05, '#ff5f7e', .01); bx(ax, s, C_ - s * .02, u - r * .34, u + r * .34, y - r, y + r, .052, '#ff5f7e', .01)
def thung(a, c, v): grid(box(a[0] + .04, a[1], a[2] + .04, c[0] - .04, c[1] - .02, c[2] - .04, ('#e3a765', '#d99a58')[v % 2], .02), 5); [bx(ax, s, C_ - s * .04, u0 + .04, u1 - .04, y, y + .13, .05, '#a8683a', .01) for ax, s, C_, u0, u1 in mat4(a, c) for y in (a[1] + .03, (a[1] + c[1]) / 2 - .06, c[1] - .24)]; [box(x, a[1], z, x + .14, c[1] - .02, z + .14, '#a8683a', .015) for x in (a[0], c[0] - .14) for z in (a[2], c[2] - .14)]; grid(box(a[0], c[1] - .06, a[2], c[0], c[1], c[2], '#f0c078', .01), 4)
def chot():
    E = 1.1 if SID == 'vien' else .35; low = {}
    for b in CHOT:
        if b['k'] == 'cb': low.setdefault(b['v'], []).append(b)
    for b in CHOT:
        a, c, v, k = b['a'], b['b'], b['v'], b['k']; big = k == 'ct'
        if k == 'cl':
            col = {'trai': '#b9764a', 'hoc': '#ffb347', 'vien': '#ff5f7e', 'gau': '#6fcfc0'}[SID]; grid(box(*a, *c, col, .03), 4); continue
        if big and c[1] - a[1] < .5:  # sàn có chân: ván gỗ, nẹp màu quanh
            n = 5; L = (c[0] - a[0]) / n
            for q in range(n): grid(box(a[0] + q * L + .008, a[1] + .1, a[2], a[0] + (q + 1) * L - .008, c[1], c[2], ('#f3c98f', '#e8b878')[q % 2] if SID == 'trai' else (('#8fd0ff', '#ffd98a') if SID == 'hoc' else ('#c9a5ff', '#ffb7d8'))[q % 2], .012), 4)
            box(a[0] - .01, a[1], a[2] - .01, c[0] + .01, a[1] + .16, c[2] + .01, {'trai': '#a8683a', 'hoc': '#ff7f9f', 'vien': '#5f8fe8', 'gau': '#6fcfc0'}[SID], .02)
            for ax, s, C_, u0, u1 in mat4(a, c): X0, Y0, Z0 = at(ax, C_, s, u0 + .15, a[1] - .75, -.1); X1, Y1, Z1 = at(ax, C_, s, u0 + .75, a[1], -.1); bm_((X0, Y0, Z0), (X1, Y1, Z1), .045, '#8a5a3c' if SID == 'trai' else '#ffffff'); X0, Y0, Z0 = at(ax, C_, s, u1 - .15, a[1] - .75, -.1); X1, Y1, Z1 = at(ax, C_, s, u1 - .75, a[1], -.1); bm_((X0, Y0, Z0), (X1, Y1, Z1), .045, '#8a5a3c' if SID == 'trai' else '#ffffff')
        elif SID == 'trai': hay(a, c, v) if (v % 2 == 0) == big else thung(a, c, v)
        elif SID == 'hoc': sach(a, c, max(2, round((c[1] - a[1]) / .5)), v)
        elif SID == 'vien': buc(a, c, v if big else v + 1, big)
        else: thuoc(a, c, v if big else v + 1, big)
        vien(a, c, E)
        if big: co_(a[0] + .1 if v % 2 else c[0] - .1, a[2] + .1 if v % 4 < 2 else c[2] - .1, c[1], ('#ff5f7e', '#5fb0ea', '#ff9f45', '#8c6fe0')[v % 4])
    for L in low.values(): b = min(L, key=lambda q: q['b'][1]); mui(b['a'], b['b'], E + .2)
