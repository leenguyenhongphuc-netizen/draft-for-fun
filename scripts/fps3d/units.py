# Dựng súng và nhân vật cho game bắn súng: python units.py <ra.bin> [xem.png]
# Màu gốc + chỗ khuất (AO) + pháp tuyến, ánh sáng tính trong game. '@' = màu lông của tướng đang dùng, '@2' = màu đội.
import os, sys, json, struct, math
OUTF = sys.argv[1]; view = sys.argv[2] if len(sys.argv) > 2 else ''; HERE = os.path.dirname(os.path.abspath(__file__)); M3 = os.path.join(HERE, '../moba3d'); sys.argv = ['x', 'none', '/dev/null', '100', '24']; what = 'none'
_s = open(os.path.join(M3, 'moba.py')).read(); exec(_s[:_s.index("k, _, arg = what.partition(':')")].replace('__file__', repr(os.path.join(M3, 'moba.py')))); exec(open(os.path.join(M3, 'fast.py')).read())
import numpy as np, textwrap
_b = open(os.path.join(M3, 'bake.py')).read(); exec(textwrap.dedent(_b[_b.index('    def join(objs):'):_b.index("    blob_=bytearray()")])); arg = ''
# súng: nòng hướng +z, lên +y, bên phải người cầm là -x (nhìn theo +z)
O, OD, G, GD, CR, DK, GY, WD, GO = '#ff8a2b', '#e56d12', '#5fc054', '#3f9a42', '#fff1da', '#4a3f5c', '#8d86a3', '#b9764a', '#ffd34d'
def ar():
    b = [['b', CR, 0, 0, .02, .072, .1, .34], ['b', '#ffe0b8', 0, -.035, .02, .078, .035, .3], ['b', DK, 0, .058, .04, .036, .022, .42], ['b', OD, .038, .005, .06, .006, .05, .16], ['b', OD, -.038, .005, .06, .006, .05, .16], ['b', DK, -.037, .02, .02, .012, .026, .09]]
    b += [['b', DK, 0, .072, -.12 + i * .036, .04, .012, .018] for i in range(10)]
    # thân nòng hình củ cà rốt, có ngấn
    b += [['c', O, 0, 0, .33, .062, .034, .34, [90, 0, 0]], ['s', O, 0, 0, .17, .062, .062, .04], ['s', O, 0, 0, .5, .034, .034, .03]] + [['t', OD, 0, 0, z, r, .0045, 0, [90, 0, 0]] for z, r in ((.2, .0605), (.25, .056), (.3, .052), (.35, .047), (.4, .043), (.45, .039))]
    b += [['y', DK, 0, 0, .57, .017, 0, .16, [90, 0, 0]], ['y', GY, 0, 0, .635, .026, 0, .07, [90, 0, 0]], ['t', DK, 0, 0, .65, .026, .005, 0, [90, 0, 0]], ['t', DK, 0, 0, .625, .026, .005, 0, [90, 0, 0]]]
    # đầu ruồi, thước ngắm chấm đỏ
    b += [['b', DK, 0, .05, .5, .012, .05, .02], ['b', DK, 0, .088, .02, .03, .03, .09]] + [['b', DK, x, .128, .02, .008, .07, .07] for x in (-.034, .034)] + [['b', DK, 0, .164, .02, .076, .01, .07], ['b', DK, 0, .096, .02, .076, .01, .07]]
    # báng, tay cầm, lá cà rốt
    b += [['b', WD, 0, -.095, -.11, .05, .13, .065, [-18, 0, 0]], ['y', DK, 0, 0, -.2, .02, 0, .14, [90, 0, 0]], ['b', CR, 0, -.012, -.31, .058, .11, .15], ['b', O, 0, -.012, -.385, .062, .12, .03], ['b', DK, 0, -.06, -.02, .012, .012, .1], ['b', DK, 0, -.088, .03, .012, .06, .012]]
    b += [['s', G if i % 2 else GD, .012 * (i - 2), -.075 - .012 * (i % 2), -.31 + .012 * i, .012, .05, .016, [0, 0, 12 * (i - 2)]] for i in range(5)]
    mag = [['b', GD, 0, -.115, .075, .046, .13, .075, [12, 0, 0]], ['b', G, 0, -.18, .092, .052, .03, .084, [12, 0, 0]]] + [['b', G, 0, -.085 - i * .032, .068 + i * .007, .05, .008, .078, [12, 0, 0]] for i in range(3)]
    bolt = [['b', GY, -.046, .03, .04, .03, .016, .022], ['s', GO, -.064, .03, .04, .013, .013, .013]]
    return {'body': b, 'mag': mag, 'bolt': bolt}, {'muz': [0, 0, .69], 'grip': [0, -.09, -.1], 'fore': [0, -.05, .3], 'eject': [-.05, .03, .04]}
def pt():
    sl = [['b', GD, 0, .0, -.02, .056, .03, .24], ['y', '#f0b429', 0, .028, .02, .033, 0, .25, [90, 0, 0]], ['s', '#f0b429', 0, .028, .145, .033, .033, .03]]
    for i in range(10):  # hạt bắp
        z = -.09 + i * .025; r = .034 if i < 9 else .029
        for j in range(9): a = math.radians(-18 + j * 27 + (i % 2) * 13); sl.append(['s', ('#ffd84a', '#ffcb2e', '#ffe27a')[(i * 2 + j) % 3], math.cos(a) * r, .028 + math.sin(a) * r, z, .0125, .0125, .0135])
    sl += [['b', DK, 0, .068, -.085, .03, .016, .012], ['b', DK, 0, .072, .12, .009, .016, .014], ['y', DK, 0, .024, .17, .014, 0, .03, [90, 0, 0]]] + [['s', G, x, .012, -.1, .012, .045, .06, [0, 0, r]] for x, r in ((-.034, 14), (.034, -14))]
    b = [['b', G, 0, -.022, .0, .05, .03, .2], ['b', GD, 0, -.095, -.075, .048, .14, .07, [-14, 0, 0]], ['t', DK, 0, -.052, .015, .026, .006, 0, [0, 0, 90]], ['b', DK, 0, -.048, .005, .009, .03, .008]] + [['s', G if i % 2 else '#7dd66c', .026 * q, -.09, -.095 + i * .018, .008, .06, .013, [-14, 0, 0]] for q in (-1, 1) for i in range(3)]
    return {'body': b, 'bolt': sl, 'mag': [['b', '#ffd84a', 0, -.168, -.095, .044, .022, .062, [-14, 0, 0]]]}, {'muz': [0, .024, .19], 'grip': [0, -.09, -.08], 'eject': [-.04, .05, 0]}
def kn():
    W, WS = '#fff8ea', '#efe2d0'; b = [['y', WD, 0, 0, 0, .021, 0, .15, [90, 0, 0]], ['s', '#ff8fa8', 0, 0, -.08, .027, .027, .02], ['b', GO, 0, 0, .085, .03, .09, .022]] + [['t', '#8a5230', 0, 0, z, .0205, .003, 0, [90, 0, 0]] for z in (-.05, -.025, 0, .025, .05)]
    b += [['c', W, 0, 0, .24, .013, .009, .3, [90, 0, 0]]] + [['s', W if i % 2 else WS, 0, 0, .12 + i * .035, .015, .015, .012] for i in range(7)]
    for i in range(6): z = .125 + i * .036; l = .06 - abs(i - 1.6) * .008; b += [['s', W, 0, q * l * .55, z - .012, .0065, l * .62, .0085, [q * 24, 0, 0]] for q in (-1, 1)]
    b += [['s', W, 0, .004, .4, .022, .05, .066], ['c', W, 0, 0, .455, .02, .002, .07, [90, 0, 0]], ['s', '#ff6f91', .018, .016, .4, .009, .014, .014], ['s', '#ff6f91', -.018, .016, .4, .009, .014, .014], ['s', DK, .024, .018, .403, .005, .008, .008], ['s', DK, -.024, .018, .403, .005, .008, .008]]
    return {'body': b}, {'grip': [0, 0, 0]}
def nade():
    b = [['s', '#58b84f', 0, 0, 0, .062, .062, .062]] + [['s', '#2f8a43', math.sin(i * math.pi / 4) * .008, 0, math.cos(i * math.pi / 4) * .008, .0135 if i % 2 else .011, .0605, .0595, [0, i * 45, 0]] for i in range(4)] + [['y', DK, 0, .066, 0, .02, 0, .03], ['b', GY, .024, .058, 0, .04, .008, .018, [0, 0, -30]], ['b', GY, .05, .02, 0, .008, .07, .018, [0, 0, 8]], ['t', GO, -.034, .076, 0, .018, .0035, 0, [90, 0, 0]]]
    return {'body': b}, {'grip': [0, -.02, 0]}
def paw(side):  # tay áo + bàn chân có đệm, cổ tay ở gốc, chìa về +z
    b = [['s', '@', 0, 0, -.02 - i * .04, .042 + i * .0025, .042 + i * .0025, .045] for i in range(4)] + [['c', '@2', 0, 0, -.27, .066, .053, .2, [90, 0, 0]], ['t', '#ffffff', 0, 0, -.17, .054, .011, 0, [90, 0, 0]], ['s', '@', 0, 0, .028, .05, .042, .052]]
    b += [['s', '@', x, .004, .068, .0165, .019, .026] for x in (-.032, -.011, .011, .032)] + [['s', '@', side * .046, .012, .03, .019, .019, .032, [0, side * 30, 0]]]
    return {'body': b}, {}
MD = open(os.path.join(HERE, '../../public/ui/moba-models.js')).read(); MD = json.loads(MD[MD.index('export default') + 14:].strip().rstrip(';'))
CH = 'heo meo tho gau cao soc vit coc nhim cut'.split(); units = {'g_ar': ar(), 'g_pt': pt(), 'g_kn': kn(), 'g_nade': nade(), 'pawL': paw(1), 'pawR': paw(-1)}; FUR = {}
def chain(p, q, r0, r1, col, n=7): return [['s', col, *[p[k] + (q[k] - p[k]) * i / (n - 1) for k in range(3)], *[r0 + (r1 - r0) * i / (n - 1)] * 3] for i in range(n)]
for k in CH:
    PA = {p["n"]: p for p in MD[k]['parts']}; L, R_ = PA['armL'], PA['armR']; f1, f2 = L['p'][0][1], (L['p'][1][1] if k not in ('heo', 'gau', 'soc', 'nhim') else L['p'][0][1]); f2 = f1 if f2[0] == '@' else f2; FUR[k] = f1
    # vai -> tay cầm súng: tay phải ở cò, tay trái đỡ nòng
    sR, sL = R_['at'], L['at']; w = max(.36, abs(sR[0]) * .72); hy = sR[1] - .2; r = .125 if k not in ('heo', 'gau') else .15
    gx = .16; e1 = [w + .12, hy - .02, .3]; h1 = [gx + .02, hy - .02, .62]; e2 = [-w - .08, hy, .42]; h2 = [gx - .1, hy + .02, 1.02]
    arms = chain([sR[0] * .92, sR[1] - .04, .05], e1, r, r * .95, f1) + chain(e1, h1, r * .95, r * .88, f1) + [['s', f2, *h1, r * 1.12, r * 1.05, r * 1.12]] + chain([sL[0] * .92, sL[1] - .04, .05], e2, r, r * .95, f1) + chain(e2, h2, r * .95, r * .86, f1) + [['s', f2, *h2, r * 1.1, r, r * 1.1]]
    up = [p for n in ('body', 'tail') if n in PA for p in [[*q[:2], *[q[2 + j] + PA[n].get('at', [0, 0, 0])[j] for j in range(3)], *q[5:]] for q in PA[n]['p']]]
    units[k] = {'up': up + arms, 'head': PA['head']['p'], 'legL': PA['legL']['p'], 'legR': PA['legR']['p']}, {'at': {'head': PA['head']['at'], 'legL': PA['legL']['at'], 'legR': PA['legR']['at']}, 'gun': [gx, hy + .07, .72]}
blob_ = bytearray(); head = {'m': {}, 'fur': FUR}
def raw(a):
    while len(blob_) % 4: blob_.append(0)
    o = len(blob_); blob_.extend(a.tobytes()); return o
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
S.render.engine = 'CYCLES'; S.cycles.samples = 24; ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
for k, (parts, meta) in units.items():
    if ONLY and k not in ONLY: continue
    clear(); world('#ffffff', 1); gun = k[:2] == 'g_' or k[:3] == 'paw'; objs = []; sc = 10 if gun else 1  # súng dựng to gấp 10 cho cạnh bo mịn
    for n, PP in parts.items():
        a0 = meta.get('at', {}).get(n, [0, 0, 0]); ob = []
        for p in PP:
            c = p[1]; q = list(p); q[2:8] = [v * sc for v in q[2:8]] + [0] * (6 - len(q[2:8])); n0 = set(bpy.data.objects); prims({'parts': [{'at': a0, 'p': [q]}]}); j = join([x for x in bpy.data.objects if x not in n0]); fl = 1 if c == '@' else 2 if c == '@2' else 0; m = len(j.data.vertices)
            if fl and not gun: fl = 2  # nhân vật: mọi chỗ '@' là màu đội
            j.data.attributes.new('tf', 'FLOAT', 'POINT').data.foreach_set('value', np.full(m, fl + (.4 if c == '@2' and not gun else 0), 'f')); j.data.attributes.new('bc', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.tile(np.array(lin(c if not fl else '#ffffff')[:3], 'f'), m)); ob.append(j)
        o = join(ob); T0 = sum(len(f.vertices) - 2 for f in o.data.polygons); want = {'g_ar': 9000, 'g_pt': 9000, 'g_kn': 5000, 'g_nade': 3500, 'pawL': 3200, 'pawR': 3200}.get(k, {'up': 3600, 'head': 3200, 'legL': 420, 'legR': 420}.get(n)); want = min(want, 2500) if gun and n != 'body' and not (k == 'g_pt' and n == 'bolt') else want; o = slim(o, min(1, want / T0)); o.name = n; objs.append((n, a0, o))
    for n, a0, o in objs:
        for q in objs: q[2].hide_render = not (q[2] == o or (not gun and q[0] != 'legL' and q[0] != 'legR'))
        ao = bake(o, 'AO')[:, 0]; v, nr, t = tris(o); m = len(v); tf = np.empty(m, 'f'); o.data.attributes['tf'].data.foreach_get('value', tf); bc = np.empty(m * 3, 'f'); o.data.attributes['bc'].data.foreach_get('vector', bc); v = (v - np.array(a0, 'f')) / sc; s = float(np.abs(v).max())
        q = np.concatenate([enc(bc.reshape(-1, 3)), np.where(tf > 2.2, 3, (tf + .3).astype('i4')).astype('u1')[:, None], (np.clip(ao * 1.08, 0, 1) * 255).astype('u1')[:, None], np.zeros((m, 3), 'u1')], 1)
        head['m'].setdefault(k, {'meta': meta, 'parts': []})['parts'].append({'name': n, 'at': a0, 'n': m, 't': len(t), 's': s, 'p': raw((v / s * 32767).astype('<i2')), 'nr': raw((nr * 127).astype('i1')), 'q': raw(q), 'i': raw(t.astype('<u2'))}); print(k, n, m, len(t) // 3, flush=True)
h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(OUTF, 'wb').write(struct.pack('<I', len(h)) + h + bytes(blob_)); print('XONG', len(h) + len(blob_))
