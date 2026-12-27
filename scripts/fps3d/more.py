# Hàm dùng chung cho các sân trong public/game/fps-san.js (station.py, school.py, park.py)
SOLID.update({k: 0 for k in 'fence tpost lrail none gen rack desk sofa ac van snow dish tower sand hoop mat stove shelf stage tank trunk busn ring crate2 merl srail mast bar loco car2x caro cpole wheel cart tur mir2x'.split()})
SG2 = 'DAI ONAIR THU MAY CHAO TRUONG LOP TN AN THE BANG XIEC GUONG LAU VE KEO'.split()
def sign(k, ax, s, c, u, v, w, h, fr='#fff6ea'):
    L, t = (SG, 'signs') if k in SG else (SG2, 'signs2'); i = L.index(k); x0, y0 = i % 4 / 4, 1 - (i // 4 + 1) / 4; e = .004; T = [(x0 + e, y0 + e), (x0 + .25 - e, y0 + e), (x0 + .25 - e, y0 + .25 - e), (x0 + e, y0 + .25 - e)]
    if (ax == 'x' and s > 0) or (ax == 'z' and s < 0): T = [T[1], T[0], T[3], T[2]]
    bx(ax, s, c, u - w / 2 - .06, u + w / 2 + .06, v - h / 2 - .06, v + h / 2 + .06, .09, fr); rect(ax, s, c + s * .1, u - w / 2, u + w / 2, v - h / 2, v + h / 2, t, '#ffffff', 1, T)
def within(p, x0, x1, z0, z1): return x0 < p[0] < x1 and z0 < p[2] < z1
def lit(o, col, e): o.material_slots[0].material = mat(col, .5, 0, e); return o
def beam(p, q, r, col, v=6):  # thanh tròn nối hai điểm (x, y, z)
    a, b = Vector((p[0], -p[2], p[1])), Vector((q[0], -q[2], q[1])); d = b - a; o = cyl(r, d.length, (a + b) / 2, mat(col, .6), 0, rot=tuple(d.to_track_quat('Z', 'Y').to_euler()), v=v); return o
def openings(kinds):  # mọi ô cửa của các tường loại này: (trục, mặt dưới, mặt trên, từ, đến, đáy, đỉnh)
    for b in BX:
        if b['k'] not in kinds or b['a'][1] < .5: continue
        a, c = b['a'], b['b']; ax = 'z' if c[2] - a[2] < c[0] - a[0] else 'x'; n, u = (2, 0) if ax == 'z' else (0, 2)
        if c[n] - a[n] > .45: continue
        s = [q['b'][1] for q in BX if q['k'] == b['k'] and q['a'][1] == 0 and all(abs(q[e][j] - b[e][j]) < .001 for e in 'ab' for j in (n, u))]; yield ax, a[n], c[n], a[u], c[u], (s[0] if s else 0), a[1]
def frames(kinds, col='#ffffff', w=.1, e=.06):
    for ax, c0, c1, u0, u1, y0, y1 in openings(kinds):
        c0 -= e; c1 += e; B = lambda a, b, v0, v1: box(a, v0, c0, b, v1, c1, col, .02) if ax == 'z' else box(c0, v0, a, c1, v1, b, col, .02)
        B(u0 - w, u0 + .015, max(0, y0), y1 - .015); B(u1 - .015, u1 + w, max(0, y0), y1 - .015); B(u0 - w, u1 + w, y1 - .015, y1 + w); y0 > .1 and B(u0 - w - .04, u1 + w + .04, y0 - w, y0 + .012)
def skirt(kinds, h, col, e=.025):  # nẹp màu chạy sát chân tường
    for i, b in enumerate(BX):
        if b['k'] in kinds and b['a'][1] == 0 and b['b'][1] >= h: a, c = b['a'], b['b']; q = c[0] - a[0] > c[2] - a[2]; x, z = (-.003, e) if q else (e, -.003); box(a[0] - x, 0, a[2] - z, c[0] + x, h + .003 * (i % 5), c[2] + z, col, 0)
def caps(kinds, col='#ffffff', e=.05, t=.09):  # nẹp trên lan can
    for i, b in enumerate(BX):
        if b['k'] in kinds: a, c = b['a'], b['b']; e_ = e + .002 * (i % 7); box(a[0] - e_, c[1] - .015, a[2] - e_, c[0] + e_, c[1] + t + .003 * (i % 7), c[2] + e_, col, .02)
def edges(h, tile, col):
    rect('x', 1, -32, -22, 22, 0, h, tile, col); rect('x', -1, 32, -22, 22, 0, h, tile, col); rect('z', 1, -22, -32, 32, 0, h, tile, col); rect('z', -1, 22, -32, 32, 0, h, tile, col)
def loops(o, n=4):  # chia dọc ống để giữa ống có đỉnh nhận sáng (hai đầu bị che thì cả ống khỏi đen)
    o.data = o.data.copy(); bm = bmesh.new(); bm.from_mesh(o.data); L = max(e.calc_length() for e in bm.edges); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > L * .9], cuts=n, use_grid_fill=True); bm.to_mesh(o.data); bm.free(); return o
def lamp_in(x, z, y, col, r=.26): rod(.012, .5, x, y - .15, z, '#5a4a6a', 6); cone(r, .06, .2, (x, -z, y - .44), mat(col, .5), v=16); ball(.09, x, y - .54, z, '#fff6d0', seg=8)
def fencing(a, b, col='#fffaf0', step=.34):
    ax = 0 if b[0] - a[0] > b[2] - a[2] else 2; L = b[ax] - a[ax]; c = (a[2 - ax] + b[2 - ax]) / 2; n = max(3, round(L / step)); B = lambda u0, u1, y0, y1, t: box(u0, y0, c - t, u1, y1, c + t, col, .012) if ax == 0 else box(c - t, y0, u0, c + t, y1, u1, col, .012)
    for y in (.3, .68): B(a[ax], b[ax], y, y + .09, .03)
    for q in range(n): u = a[ax] + (q + .5) * L / n; B(u - .07, u + .07, 0, b[1] - .02, .055)
def slats(a, c, col, n=.3):  # lan can thanh gỗ
    ax = 0 if c[0] - a[0] > c[2] - a[2] else 2; L = c[ax] - a[ax]; m = (a[2 - ax] + c[2 - ax]) / 2; BB = lambda u0, u1, y0, y1, t: box(u0, y0, m - t, u1, y1, m + t, col, .012) if ax == 0 else box(m - t, y0, u0, m + t, y1, u1, col, .012)
    BB(a[ax], c[ax], c[1] - .1, c[1], .07); BB(a[ax], c[ax], a[1], a[1] + .1, .05); k = max(2, round(L / n)); [BB(a[ax] + (q + .5) * L / k - .08, a[ax] + (q + .5) * L / k + .08, a[1] + .06, c[1] - .06, .03) for q in range(k)]
def corners(a, c, col, w=.12):  # khung thép bốn góc của thùng hàng
    for x in (a[0], c[0] - w):
        for z in (a[2], c[2] - w): box(x - .02, a[1], z - .02, x + w + .02, c[1] + .01, z + w + .02, col, .02)
    for y in (a[1], c[1] - w):
        for z in (a[2], c[2] - w): box(a[0], y, z - .015, c[0], y + w + .01, z + w + .015, col, .015)
        for x in (a[0], c[0] - w): box(x - .015, y, a[2], x + w + .015, y + w + .01, c[2], col, .015)
def table(a, c, top, leg='#b9764a'): box(a[0], c[1] - .09, a[2], c[0], c[1], c[2], top, .03); [box(x, 0, z, x + .1, c[1] - .08, z + .1, leg, 0) for x in (a[0] + .06, c[0] - .16) for z in (a[2] + .06, c[2] - .16)]; box(a[0] + .06, .3, a[2] + .1, c[0] - .06, c[1] - .1, c[2] - .1, leg, 0)
