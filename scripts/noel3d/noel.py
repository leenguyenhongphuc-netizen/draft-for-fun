# Dựng hình 3D cho Đổi Quà Noel: python noel.py <tree|box:i:closed|box:i:body|box:i:lid|room> <out.png> <scale%> <samples>
import bpy, sys, math, random
from mathutils import Vector
what, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = bpy.context.collection
S.render.engine = 'CYCLES'; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.device = 'CPU'
S.cycles.max_bounces = 5; S.render.resolution_percentage = scale; S.view_settings.view_transform = 'Khronos PBR Neutral'
S.render.film_transparent = what != 'room'
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (1,3,5))+(1,)
def world(c, s): b = W.node_tree.nodes['Background']; b.inputs[0].default_value = lin(c); b.inputs[1].default_value = s
MC = {}
def mat(c, rough=.5, metal=0, emit=0, coat=0, sheen=0, sss=0):
    k = (c, rough, metal, emit, coat, sheen, sss)
    if k in MC: return MC[k]
    m = bpy.data.materials.new(c); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(c); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    if emit: I['Emission Color'].default_value = lin(c); I['Emission Strength'].default_value = emit
    I['Coat Weight'].default_value = coat; I['Sheen Weight'].default_value = sheen; I['Subsurface Weight'].default_value = sss
    MC[k] = m; return m
def add(me, m, loc=(0,0,0), rot=(0,0,0), sc=(1,1,1), name='o'):
    o = bpy.data.objects.new(name, me); C.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc if hasattr(sc,'__len__') else (sc,)*3
    if m and not o.data.materials: o.data.materials.append(m)
    elif m: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    return o
def from_op(op, m, smooth=True, **k):
    op(**k); o = bpy.context.object
    if m: o.data.materials.append(m)
    if smooth: o.data.shade_smooth()
    return o
P = bpy.ops.mesh
def sph(r, loc, m, sc=(1,1,1), seg=32): 
    o = from_op(P.primitive_uv_sphere_add, m, radius=r, location=loc, segments=seg, ring_count=seg//2); o.scale = sc; return o
def cube(size, loc, m, bev=.1, rot=(0,0,0), seg=5):
    o = from_op(P.primitive_cube_add, m, size=1, location=loc, rotation=rot); o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b','BEVEL'); b.width = bev; b.segments = seg; b.limit_method='ANGLE'; return o
def cyl(r, h, loc, m, bev=.03, rot=(0,0,0), v=48):
    o = from_op(P.primitive_cylinder_add, m, radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    if bev: b = o.modifiers.new('b','BEVEL'); b.width = bev; b.segments = 4; b.limit_method='ANGLE'
    return o
def tor(R, r, loc, m, rot=(0,0,0), sc=(1,1,1)):
    o = from_op(P.primitive_torus_add, m, major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=64, minor_segments=20); o.scale = sc; return o
def curve(pts, r, m, cyc=False, flat=None):
    c = bpy.data.curves.new('c','CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 16
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u = cyc
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('c', c); C.objects.link(o); c.materials.append(m); 
    if flat: o.scale = flat
    return o
def area(loc, target, size, power, col='#ffffff'):
    l = bpy.data.lights.new('a','AREA'); l.size = size; l.energy = power; l.color = lin(col)[:3]
    o = bpy.data.objects.new('a', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc, power, col, r=.2):
    l = bpy.data.lights.new('p','POINT'); l.energy = power; l.color = lin(col)[:3]; l.shadow_soft_size = r
    o = bpy.data.objects.new('p', l); C.objects.link(o); o.location = loc
def cam(loc, target, lens, res):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); C.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.camera = o; S.render.resolution_x, S.render.resolution_y = res; c.sensor_fit = 'VERTICAL'; return o
def star(R, th, loc, m, k=.5):
    import bmesh
    bm = bmesh.new(); f = bm.verts.new((0,-th,0)); b = bm.verts.new((0,th,0)); ring = []
    for i in range(10):
        a = math.pi/2 + i*math.pi/5; r = R if i%2==0 else R*k; ring.append(bm.verts.new((math.cos(a)*r, 0, math.sin(a)*r)))
    for i in range(10): bm.faces.new((f, ring[i], ring[(i+1)%10])); bm.faces.new((b, ring[(i+1)%10], ring[i]))
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o = add(me, m, loc)
    x = o.modifiers.new('b','BEVEL'); x.width = .05*R; x.segments = 3; y = o.modifiers.new('s','SUBSURF'); y.levels = y.render_levels = 2; me.shade_smooth(); return o

BOX = [('#ff5d73','#ffd34d'),('#ffd24f','#ff5f8a'),('#57b6ff','#fff1c9'),('#a97bff','#ffd34d'),('#3cc99a','#ff6b6b'),('#ff8fbd','#fff4f8')]
def ribbon_bow(z, m, k=1):
    for s in (-1, 1):
        o = tor(.34*k, .135*k, (s*.36*k, -.02, z+.27*k), m, rot=(math.pi/2, 0, 0), sc=(1.12,.74,1.5)); o.rotation_euler = (math.pi/2, s*-.42, 0)
        t = sph(.2*k, (s*.33*k, -.42*k, z+.03*k), m, sc=(1.5,.95,.42)); t.rotation_euler = (.2, 0, s*.8)
    sph(.2*k, (0,-.1*k,z+.2*k), m, sc=(1,.95,.95))
def gift(i, body=True, lid=True, face=True, loc=(0,0,0), k=1):
    a, b = BOX[i]; A = mat(a, .42, coat=.35, sss=.0); B = mat(b, .35, coat=.5); n0 = set(bpy.data.objects)
    if body:
        if lid: cube((2.0,2.0,1.5), (0,0,.75), A, .22)
        else:
            o = cube((2.0,2.0,1.5), (0,0,.75), A, .22)
            h = cube((1.66,1.66,1.6), (0,0,1.06), mat('#fff3d6', .7), .1); h.hide_render = True
            m = o.modifiers.new('x','BOOLEAN'); m.object = h; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
        if lid: cube((.44,2.04,1.52), (0,0,.75), B, .08)
        else: cube((.44,.12,1.4), (0,-.98,.72), B, .05)
        if face:
            D = mat('#4a2740', .15, coat=1)
            for s in (-1,1):
                sph(.125, (s*.56,-1.0,.8), D, sc=(1,.45,1.2)); sph(.042, (s*.56-.04,-1.062,.86), mat('#ffffff',.2,emit=1.5))
                sph(.15, (s*.8,-.985,.56), mat('#ff9db4',.6), sc=(1.1,.16,.66))
            pts = [(-.15,-1.075,.68),(-.08,-1.085,.6),(0,-1.09,.575),(.08,-1.085,.6),(.15,-1.075,.68)]; curve(pts, .032, D)
    if lid:
        cube((2.26,2.26,.5), (0,0,1.66), A, .16); cube((.46,2.3,.52), (0,0,1.665), B, .07); cube((2.3,.46,.52), (0,0,1.665), B, .07); ribbon_bow(1.93, B)
    e = bpy.data.objects.new('e', None); C.objects.link(e)
    for o in set(bpy.data.objects)-n0-{e}: 
        if not o.parent: o.parent = e
    e.location = loc; e.scale = (k,)*3; return e

def teardrop():
    me = bpy.data.meshes.new('leaf'); import bmesh; bm = bmesh.new(); N, Mz = 8, 7; rings = []
    for j in range(Mz+1):
        t = j/Mz; r = .5*math.sin(math.pi*min(1,t**.72))*(1-.25*t) if 0<j<Mz else 0
        droop = -.42*t*t
        if r == 0: rings.append([bm.verts.new((t*1.5, 0, droop))])
        else: rings.append([bm.verts.new((t*1.5, math.cos(2*math.pi*q/N)*r*.62, droop+math.sin(2*math.pi*q/N)*r*.34)) for q in range(N)])
    for a, b in zip(rings, rings[1:]):
        for q in range(N):
            if len(a)==1: bm.faces.new((a[0], b[q], b[(q+1)%N]))
            elif len(b)==1: bm.faces.new((a[q], b[0], a[(q+1)%N]))
            else: bm.faces.new((a[q], b[q], b[(q+1)%N], a[(q+1)%N]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(None); return me

def tree():
    leaf = teardrop(); G = ['#1f9e63','#27ad6d','#33bb78','#178a57','#45c987']
    H0, H1, R0 = 2.35, 10.1, 3.65
    tiers = 6
    for t in range(tiers):
        zb = H0 + (H1-H0)*(1-(1-t/tiers)**1.06)
        rad = R0*(1-t/tiers)**.92+.28; hgt = (H1-H0)/tiers*1.45
        for row in range(5):
            f = row/5; r = rad*(1-.74*f); z = zb + hgt*f; n = max(7, int(2*math.pi*r/.40))
            for i in range(n):
                a = 2*math.pi*(i+.5*(row%2)+random.uniform(-.13,.13))/n; k = (.62+.42*(rad/R0))*random.uniform(.92,1.1)
                x = r-.95*k
                add(leaf, mat(G[min(4,int(random.random()*3+ (1 if row==0 else 0)+(t>3)))], .62, sheen=.35), (math.cos(a)*x, math.sin(a)*x, z+random.uniform(-.05,.05)), (random.uniform(-.2,.2), .30-.45*f+random.uniform(-.06,.06), a), k)
    P.primitive_cone_add(radius1=R0*.72, radius2=.05, depth=H1-H0+.2, location=(0,0,(H0+H1)/2+.15), vertices=48); bpy.context.object.data.materials.append(mat('#0f6b43',.9))
    def surf(z):
        u = (z-H0)/(H1-H0); t = (1-u)
        return R0*t**.98+.12
    # dây kim tuyến + đèn
    gold = mat('#ffcf4d', .22, metal=.75)
    for z0, z1, a0 in ((3.35,2.95,0),(4.75,4.35,.6),(6.1,5.7,.2),(7.35,7.0,.5),(8.45,8.2,.1)):
        n = int(54*surf(z0)/R0)+12
        for i in range(n):
            a = math.pi + math.pi*(i/(n-1)); z = z0-(.42*abs(math.sin(a*3+a0))) + (z1-z0)*(i/n)
            r = surf(z)+.16; sph(.068, (math.cos(a)*r, math.sin(a)*r, z), gold, seg=12)
    LC = ['#fff0b0','#ffe08a','#ff9fb6','#a9e6ff']
    for i in range(62):
        z = 2.9+6.6*(i/62); a = math.pi+ (i*2.39996)%math.pi; r = surf(z)+.2
        sph(.082, (math.cos(a)*r, math.sin(a)*r, z), mat(LC[i%4], .3, emit=5), sc=(1,1,1.25), seg=12)
    BC = ['#ff4d6a','#ffd057','#ff8fbd','#fff3e2','#8f7bff']
    for i in range(38):
        z = 2.95+6.0*((i*.618)%1); a = math.pi*(1.04+.92*((i*.7548)%1)); r = surf(z)+.2; q = random.uniform(.17,.25)
        sph(q, (math.cos(a)*r, math.sin(a)*r, z), mat(BC[i%5], .14, metal=.25, coat=1)); cyl(.055,.09,(math.cos(a)*r, math.sin(a)*r, z+q+.02), gold, .01, v=16)
    s = star(.98, .3, (0,-.2,H1+1.0), mat('#ffd23f', .25, metal=.35, emit=.55)); 
    for q in (-1,1): sph(.075,(q*.2,-.52,H1+1.05),mat('#5a3340',.2),sc=(1,.5,1.25)); 
    curve([(-.1,-.53,H1+.92),(0,-.545,H1+.86),(.1,-.53,H1+.92)], .024, mat('#5a3340',.2))
    # chậu + váy cây
    cyl(.5,2.4,(0,0,1.3),mat('#8a5637',.8)); P.primitive_cone_add(radius1=1.35,radius2=1.12,depth=1.0,location=(0,0,.45),vertices=64); 
    o = bpy.context.object; o.rotation_euler=(math.pi,0,0); o.data.materials.append(mat('#e8485f',.7,sheen=.6)); o.data.shade_smooth(); 
    for i in range(30):
        a = 2*math.pi*i/30; sph(.23,(math.cos(a)*1.3,math.sin(a)*1.3,.95),mat('#fffaf4',.95,sheen=1),seg=16)

if what == 'tree':
    world('#cfd6ff', .55); tree()
    area((-6,-11,12),(0,0,5),6,1500,'#fff0d8'); area((8,-7,6),(0,0,4),5,520,'#ffc6a8'); area((0,8,11),(0,0,6),6,1500,'#b9c8ff')
    cam((0,-24,6.4),(0,0,5.85),41.5,(1000,1420))
elif what.startswith('box'):
    _, i, part = what.split(':'); world('#e8e4ff', .75)
    gift(int(i), part!='lid', part!='body')
    area((-4,-6,7),(0,0,1),4,480,'#fff4e4'); area((5,-4,3),(0,0,1),3,130,'#ffd9d0'); area((0,5,5),(0,0,1.4),4,300,'#dfe4ff')
    cam((0,-10.5,3.7),(0,0,1.36),70,(560,560))
elif what == 'room': exec(open(__file__.replace('noel.py','room.py')).read())
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = out
bpy.ops.render.render(write_still=True)
