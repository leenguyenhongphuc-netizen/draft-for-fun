# Phông phòng chờ Đấu Trường Pum: python lobby.py lob <out.png> <scale%> <samples>
# Máy quay trùng với LOB trong public/ui/moba3d.js (y lên, z về phía người xem) để tướng 3D đứng khớp trên bục.
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../noel3d/noel.py')).read()
exec(src[:src.index("BOX = [")].replace("what != 'room'", "False"))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fast.py')).read())
S.render.resolution_x, S.render.resolution_y = 2160, 720
c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(26); o = bpy.data.objects.new('c', c); C.objects.link(o); S.camera = o
o.location = (0, -13.5, 3.1); o.rotation_euler = (Vector((0, 0, 1.5))-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
world('#8f7cf0', .75)
BL, RD, GO = '#3f8cff', '#ff5a6e', '#ffd34d'; wht = mat('#fff3e2', .5); st = mat('#cdbfe8', .7); st2 = mat('#a695d2', .75); gold = mat('#ffc83d', .25, metal=.35, coat=.6)
# trời hoàng hôn: tấm phông phát sáng chuyển màu
m = bpy.data.materials.new('sky'); m.use_nodes = True; N = m.node_tree; L = N.links; em = N.nodes.new('ShaderNodeEmission'); g = N.nodes.new('ShaderNodeTexGradient'); r = N.nodes.new('ShaderNodeValToRGB'); t = N.nodes.new('ShaderNodeTexCoord'); mp = N.nodes.new('ShaderNodeMapping')
mp.inputs['Rotation'].default_value = (0, 0, math.pi/2); mp.inputs['Location'].default_value = (0, 0, 0)
L.new(t.outputs['UV'], mp.inputs['Vector']); sep = N.nodes.new('ShaderNodeSeparateXYZ'); L.new(t.outputs['UV'], sep.inputs[0]); L.new(sep.outputs['Y'], r.inputs[0]); L.new(r.outputs[0], em.inputs[0]); L.new(em.outputs[0], N.nodes['Material Output'].inputs['Surface'])
for p, col in ((.0, '#ffd9a0'), (.3, '#ffa6b8'), (.5, '#a98af0'), (1, '#4b3a9e')):
    e = r.color_ramp.elements[0 if p == 0 else 1] if p in (0, 1) else r.color_ramp.elements.new(p); e.position = p; e.color = lin(col)
P.primitive_plane_add(size=1, location=(0, 40, 9), rotation=(math.pi/2, 0, 0)); q = bpy.context.object; q.scale = (90, 26, 1); q.data.materials.append(m)
random.seed(5)
for i in range(46): sph(.07+random.random()*.08, (random.uniform(-34, 34), 39, random.uniform(9, 20)), mat('#fff6d8', .3, emit=3))
# mây, đồi, lâu đài kẹo phía xa
for x, z, k in ((-20, 11, 1.6), (-8, 13.5, 1.1), (9, 12.5, 1.4), (22, 10.5, 1.7), (1, 9.6, .9)):
    for dx, dz, rr in ((0, 0, 1.3), (1.4, -.2, 1), (-1.4, -.25, 1), (.6, .7, .9), (2.4, -.5, .6), (-2.3, -.5, .6)): sph(rr*k, (x+dx*k, 34, z+dz*k), mat('#ffe3ea', .9, emit=.25), sc=(1, .6, .75))
for x, y, k, col in ((-18, 26, 9, '#7fbf8f'), (17, 27, 10, '#8fc58a'), (0, 30, 9, '#9ccf9a'), (-31, 24, 8, '#6fb08a'), (31, 24, 8, '#74b486')): sph(k, (x, y, -3.6), mat(col, .9, emit=.38), sc=(1.5, .7, .75))
def spire(x, y, z, r_, h, body, roof):
    cyl(r_, h, (x, y, z+h/2), body, .08); cone(r_*1.35, .02, r_*2.6, (x, y, z+h+r_*1.25), roof); sph(r_*.22, (x, y, z+h+r_*2.65), gold); cube((r_*.5, .1, r_*.8), (x, y-r_*.98, z+h*.62), mat('#ffe39a', .4, emit=2.2), .06)
for x, h, k in ((0, 6.6, 1.25), (-2.6, 4.8, .95), (2.6, 4.8, .95), (-4.6, 3.4, .75), (4.6, 3.4, .75)): spire(x, 25, -.3, k, h*.78, mat('#fff3e2', .5, emit=.22), mat('#8a6fe0' if x == 0 else (BL if x < 0 else RD), .35, coat=.6))
cube((9, 1, 2.6), (0, 25.4, 1), mat('#fff3e2', .5, emit=.22), .2)
# sân tròn lát đá, viền vàng, vòng sáng hai màu đội
cyl(60, .4, (0, 14, -.75), mat('#7cc67e', .9), 0, v=64)
cyl(8.2, .7, (0, 0, -.38), st2, .12, v=96); cyl(7.7, .1, (0, 0, .0), st, .03, v=96)
for R_, n, off in ((3.2, 14, 0), (5.1, 22, .1), (6.8, 30, 0)):
    for i in range(n):
        a = (i+off)*2*math.pi/n; cube((1.25, 1.25, .1), (math.cos(a)*R_, math.sin(a)*R_, .03), mat(('#d9ccf0', '#cdbde9', '#e3d8f6')[i*7 % 3], .7), .06, rot=(0, 0, a))
tor(7.9, .13, (0, 0, .02), gold)
def arc(R_, a0, a1, col, r_=.07): curve([(math.cos(a0+(a1-a0)*i/10)*R_, math.sin(a0+(a1-a0)*i/10)*R_, .09) for i in range(11)], r_, mat(col, .3, emit=3))
arc(6, math.pi*.56, math.pi*1.44, '#5fb0ff'); arc(6, -math.pi*.44, math.pi*.44, '#ff7a8c')
# bục giữa cho tướng của mình
cyl(1.75, .26, (0, -1.9, .12), wht, .08, v=64); cyl(1.5, .1, (0, -1.9, .27), mat('#ffe9b0', .4, coat=.5), .03, v=64); tor(1.62, .07, (0, -1.9, .27), gold); tor(1.2, .035, (0, -1.9, .325), mat('#fff0b8', .3, emit=4))
# hai bên: cột cờ, pha lê đội, bụi, đèn lồng
def crystal(x, y, col, k):
    cyl(1*k, .5*k, (x, y, .25*k), wht, .08); cyl(.75*k, .35*k, (x, y, .62*k), gold, .06); mm = mat(col, .1, coat=1, emit=.7)
    for s_, h in ((1, 2.2), (-1, 1.0)): P.primitive_cone_add(radius1=.72*k, radius2=0, depth=h*k, vertices=6, location=(x, y, (2.05+s_*h/2)*k), rotation=(0 if s_ > 0 else math.pi, 0, .3)); bpy.context.object.data.materials.append(mm)
    point((x, y-1.4*k, 2.2*k), 160, col, .5)
crystal(-6.4, 5.5, BL, 1.25); crystal(6.4, 5.5, RD, 1.25); crystal(11.5, 3.5, RD, 1); crystal(-11.5, 3.5, BL, 1)
def flag(x, y, col, col2, h=5):
    cyl(.1, h, (x, y, h/2), gold, .02); sph(.2, (x, y, h+.1), gold); cube((1.35, .08, 2.3), (x+.78, y, h-1.4), mat(col, .7, sheen=.4), .05); cube((1.0, .1, 1.0), (x+.78, y-.03, h-1.25), mat(col2, .6), .3); 
    for i in range(3): cone(.23, .01, .45, (x+.35+i*.43, y, h-2.75), mat(col, .7), rot=(math.pi, 0, 0))
for x, y, col, c2 in ((-4.2, 8, BL, '#dff1ff'), (-9, 7, BL, '#dff1ff'), (2.7, 8, RD, '#ffe6e6'), (8, 7, RD, '#ffe6e6'), (13, 5.5, RD, '#ffe6e6')): flag(x, y, col, c2)
for i in range(60):
    a = random.uniform(.12, math.pi-.12); R_ = random.uniform(9, 13); x, y = math.cos(a)*R_*1.25, math.sin(a)*R_*.9+.6; k = random.uniform(.5, 1.0); sph(k, (x, y, .1), mat(random.choice(('#5fb56c', '#79c878', '#4fa566')), .9, emit=.12), sc=(1.2, 1, .85))
    if i % 3 == 0: sph(.16, (x, y-k*.9, k*.7), mat(random.choice(('#ff8fb6', '#ffe27a', '#ffffff')), .6))
for s_ in (-1, 1):
    pts = [(s_*(.5+i*1.55), 9.5-.2*i, 6.6-.9*math.sin(i*math.pi/4)-.12*i) for i in range(9)]; curve(pts, .025, mat('#6a4a8a', .6))
    for i, (x, y, z) in enumerate(pts): sph(.27, (x, y, z-.35), mat(('#ff7a6a', '#ffd34d', '#8fe3ff', '#ff9cc4')[i % 4], .4, emit=1.8), sc=(1, 1, 1.15)); cyl(.12, .1, (x, y, z-.03), gold, .02)
area((-7, -10, 11), (0, 0, 1), 7, 900, '#fff0d8'); area((8, -4, 9), (0, 0, 0), 5, 420, '#ffc9d8'); area((0, 10, 12), (0, 0, 0), 8, 500, '#c9b8ff')
S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
