# Hình 3D cho Đổi Quà Tết: python tet.py <mai|dao|room|box:i:closed|box:i:body|box:i:lid> <out.png> <scale%> <samples>
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'noel.py')).read()
exec(src[:src.index("if what == 'tree':")])
BOX[:] = [('#e8323c','#ffd34d'),('#ffc83d','#e8323c'),('#ff8fb4','#fff3e2'),('#2fae7c','#ffd34d'),('#ff7a3d','#fff0c4'),('#c2407a','#ffd98a')]
import bmesh
def petals(n, L, w, cup, layers=1):          # bông hoa: cánh tròn xoè, khum nhẹ, nhụy ở giữa
    bm = bmesh.new()
    for ly in range(layers):
        for i in range(n):
            a = 2*math.pi*(i+.5*ly)/n; k = 1-.28*ly; rows = []
            for u in range(5):
                t = u/4; r = (.1+.9*t)*L*k; ww = w*k*math.sin(math.pi*(.13+.80*t))**.7; z = cup*t*t*k+.08*ly*L
                rows.append([bm.verts.new((math.cos(a)*r-math.sin(a)*ww*s, math.sin(a)*r+math.cos(a)*ww*s, z+abs(s)*.10*L)) for s in (-1,-.5,0,.5,1)])
            for p, q in zip(rows, rows[1:]):
                for j in range(4): bm.faces.new((p[j],p[j+1],q[j+1],q[j]))
    me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); me.materials.append(None); me.shade_smooth(); return me
def blob(r, seg=8):
    P.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=max(4,seg//2)); o = bpy.context.object; me = o.data; bpy.data.objects.remove(o); me.materials.append(None); me.shade_smooth(); return me
def lixi(loc, k=1, rot=0):
    R_ = mat('#e8202f',.5,coat=.4); G_ = mat('#ffd34d',.3,metal=.5); n0 = set(bpy.data.objects)
    cube((.62,.07,.96),(0,0,0),R_,.04); cube((.63,.075,.2),(0,-.003,.38),mat('#c9101f',.5),.03); cyl(.17,.03,(0,-.05,-.02),G_,.01,rot=(math.pi/2,0,0),v=24); cyl(.02,.5,(0,0,.7),G_,0,v=8)
    return pack(n0, loc, k, (0,rot,0))
LX = [('#e3202f','#b9121f','#ffd34d','mai'),('#ff5c8d','#e2336c','#fff0c4','dao'),('#ffc22e','#f09a12','#e3202f','dao'),('#c2185b','#94104a','#ffd34d','mai'),('#ff5a36','#dd3718','#ffe08a','mai'),('#d4142a','#9d0c1c','#ffb6d3','dao')]
def bao(i, body=True, lid=True, loc=(0,0,0), k=1, rot=(0,0,0)):   # bao lì xì tròn trĩnh có mặt cười, treo bằng dây vàng
    a, b, g, hoa = LX[i]; A = mat(a,.45,coat=.45); B = mat(b,.45,coat=.4); G_ = mat('#ffcf4d',.25,metal=.6); D = mat('#4a1522',.15,coat=1); n0 = set(bpy.data.objects)
    def hoa_(x,z,r,y): 
        c = '#ffd21f' if hoa=='mai' else '#ff9cc4'
        for q in range(5): t=2*math.pi*q/5+.3; sph(r*.5,(x+math.cos(t)*r*.56,y,z+math.sin(t)*r*.56),mat(c,.5),sc=(1,.42,1),seg=16)
        sph(r*.27,(x,y-r*.17,z),mat('#e8791c' if hoa=='mai' else '#fff0b0',.5),seg=12)
    if body:
        cube((1.62,.5,2.16),(0,0,0),A,.2); w,h,r=.70,.97,.16                         # viền vàng mặt trước
        curve([(-w+r,-.245,-h),(w-r,-.245,-h),(w,-.245,-h+r),(w,-.245,h-r),(w-r,-.245,h),(-w+r,-.245,h),(-w,-.245,h-r),(-w,-.245,-h+r)],.026,G_,cyc=True)
        for s_ in (-1,1): sph(.105,(s_*.3,-.25,-.36),D,sc=(1,.45,1.2)); sph(.035,(s_*.3-.03,-.297,-.31),mat('#ffffff',.3,emit=1.5),seg=10); sph(.12,(s_*.51,-.245,-.53),mat('#ff9d9d' if i!=1 else '#ffd0dc',.7),sc=(1.1,.3,.7),seg=16)
        curve([(-.1,-.265,-.47),(0,-.275,-.54),(.1,-.265,-.47)],.028,D)
        for s_ in (-1,1): hoa_(s_*.5,-.83,.13,-.27)
        if not lid: cube((1.24,.16,.5),(0,.0,1.1),mat('#fff3d6',.7),.05); cube((1.36,.3,.05),(0,0,1.07),mat('#5d0a14',.9),.02); [cyl(.2,.06,(x,-.12,1.2+z),G_,.015,rot=(math.pi/2,0,0),v=28) for x,z in ((-.36,.0),(.05,.08),(.4,-.02))]
    if lid:
        me=bpy.data.meshes.new('n'); bm=bmesh.new(); pts=[(-.8,1.0),(-.8,.72)]+[(-.8+1.6*t,.72-.70*math.sin(math.pi*t)**.8) for t in [q/16 for q in range(1,16)]]+[(.8,.72),(.8,1.0),(.72,1.08),(-.72,1.08)]
        bm.faces.new([bm.verts.new((x,-.27,z)) for x,z in pts]); bm.to_mesh(me); bm.free(); o=add(me,B,(0,0,0)); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.09; m.offset=0; m=o.modifiers.new('b','BEVEL'); m.width=.035; m.segments=3
        curve([(x,-.325,z) for x,z in pts[1:18:2]],.03,G_); cyl(.27,.1,(0,-.33,.12),G_,.03,rot=(math.pi/2,0,0),v=40); hoa_(0,.12,.2,-.41)
        curve([(-.13,0,1.05),(-.2,0,1.32),(0,0,1.6),(.2,0,1.32),(.13,0,1.05)],.035,G_)                      # dây treo + nơ
        for s_ in (-1,1): curve([(0,-.1,1.12),(s_*.2,-.12,1.27),(s_*.36,-.12,1.14),(s_*.18,-.12,1.04),(0,-.1,1.12)],.05,mat(g,.4,coat=.3))
        sph(.09,(0,-.16,1.13),mat(g,.4,coat=.3),seg=16)
    return pack(n0,loc,k,rot)
def pack(n0, loc, k, rot=(0,0,0)):
    e = bpy.data.objects.new('e', None); C.objects.link(e)
    for o in set(bpy.data.objects)-n0-{e}:
        if not o.parent: o.parent = e
    e.location = loc; e.scale = (k,)*3; e.rotation_euler = rot; return e
def lantern(loc, k=1, c='#f0303a', glow=.55):
    G_ = mat('#ffcf4d',.28,metal=.6); n0 = set(bpy.data.objects)
    for i in range(12): a = 2*math.pi*i/12; o = sph(.5,(math.cos(a)*.28,math.sin(a)*.28,0),mat(c,.45,emit=glow),sc=(.62,.62,1.02),seg=20)
    for z in (-.5,.5): cyl(.3,.13,(0,0,z),G_,.03,v=32)
    cyl(.022,.6,(0,0,.85),G_,0,v=8); sph(.09,(0,0,-.66),G_,seg=12); cone_ = P.primitive_cone_add(radius1=.13,radius2=.04,depth=.6,location=(0,0,-1.0),vertices=16); bpy.context.object.data.materials.append(mat('#ffc83d',.7))
    return pack(n0, loc, k)
def tet_tree(kind):
    mai = kind == 'mai'; bark = mat('#7a5138' if mai else '#6d4636',.85); random.seed(21 if mai else 34)
    cen = Vector((0,0,7.3)); RX, RY, RZ = 4.25, 2.6, 4.0
    def inside(p): d = p-cen; return (d.x/RX)**2+(d.y/RY)**2+(d.z/RZ)**2
    # thân uốn + cành toả
    trunk = [(0,0,1.2),(-.38,0,2.2),(.3,-.05,3.3),(-.12,0,4.5),(.12,0,5.8),(0,0,7.4)]
    for i,(a,b) in enumerate(zip(trunk,trunk[1:])):
        for q in range(9): p = Vector(a).lerp(Vector(b),q/9); sph(.40-.045*(i+q/9),p,bark,seg=16)
    CL = [(0,0,10.35,1.35),(-1.95,.1,9.55,1.3),(1.95,.1,9.6,1.3),(-.1,-.7,8.55,1.45),(-3.15,0,7.85,1.3),(3.2,0,7.95,1.28),(-1.75,-.8,7.15,1.3),(1.65,-.85,7.2,1.3),(-3.35,-.2,5.7,1.12),(3.4,-.2,5.8,1.12),(-1.55,-.7,5.05,1.05),(1.75,-.7,5.1,1.02),(0,.5,6.4,1.0)]
    pal = ['#ffdc1c','#ffcf00','#ffe64f','#ffd60a'] if mai else ['#ff7fb0','#ff9cc4','#ff6aa2','#ffb6d3']
    F1 = petals(5,.36,.195,.10) if mai else petals(5,.35,.19,.13,2); core = blob(.075); leaf = teardrop(); bud = blob(.11,10)
    cm = mat('#ee8a1c' if mai else '#ffd977',.6,emit=.1); LG = ['#5fbf4a','#7fd05c','#46a845']
    ts = [Vector(v) for v in trunk]
    for x,y,z,r in CL:                         # cành nhánh từ thân toả vào từng chùm
        c = Vector((x,y,z)); base = min((a.lerp(b,q/4) for a,b in zip(ts,ts[1:]) for q in range(5) if a.lerp(b,q/4).z < z-.9), key=lambda v:(v-c).length+.6*abs(v.z-(z-2.0)), default=ts[2])
        mid = base.lerp(c,.55)+Vector((random.uniform(-.25,.25),0,-.35)); curve([base,mid,c],.13,bark)
        for k in range(7):                     # nhánh nhỏ chìa ra khỏi chùm, có nụ và lá
            d = Vector((random.gauss(0,1),-abs(random.gauss(0,.6)),random.gauss(.1,1))).normalized(); e = c+d*(r+random.uniform(.12,.5)); curve([c,c+d*r*.7+Vector((0,0,.08)),e],.035,bark)
            add(bud, mat(pal[2],.5), e, d.to_track_quat('Z','Y').to_euler(), (1,1,1.35)); add(leaf, mat(LG[k%3],.6), c+d*r*1.05, (random.uniform(-.6,.6),random.uniform(-.7,.7),random.uniform(0,6.28)), .42)
        sph(r*.70, c+Vector((0,.15,0)), mat('#c98f10' if mai else '#c9588a',.95), seg=20)
        N = int(150*r*r)
        for i in range(N):
            u = 1-2*(i+.5)/N; a = i*2.39996; q0 = math.sqrt(1-u*u); d = Vector((math.cos(a)*q0, math.sin(a)*q0, u))
            if d.y > .4: continue
            p = c+d*r*random.uniform(.84,1.05); nrm = d+Vector((0,-.25,.1))+Vector([random.uniform(-.38,.38) for _ in range(3)]); q = nrm.to_track_quat('Z','Y').to_euler(); q.rotate_axis('Z',random.uniform(0,6.28)); s = random.uniform(.8,1.2)
            if random.random() < .93: add(F1, mat(pal[int(random.random()*4)],.6,sheen=.3), p, q, s); add(core, cm, p+nrm.normalized()*.07*s, (0,0,0), s)
            else: add(leaf, mat(LG[i%3],.6), p, (random.uniform(-.6,.6),random.uniform(-.7,.7),random.uniform(0,6.28)), .42*s)
    # đồ treo: lì xì nhỏ, đèn lồng, đèn nháy
    for x,z,k in ((-3.95,4.2,.8),(3.95,4.3,.8),(-1.9,3.35,.72),(2.1,3.35,.72)): lixi((x,-2.0,z),k,random.uniform(-.2,.2))
    for x,z,k in ((-2.95,3.55,.62),(3.05,3.65,.62)): lantern((x,-1.7,z),k)
    for i in range(46):
        a = i*2.39996; u = -.7+1.6*(i/46); r = math.sqrt(max(0,1-u*u)); 
        x,y = math.cos(a)*r, -abs(math.sin(a)*r); sph(.075,cen+Vector((x*RX*.92,y*RY*.9-.5,u*RZ*.95)),mat(['#fff3c0','#ffe08a','#ffd0dc'][i%3],.3,emit=5),seg=10)
    # chậu sứ đỏ viền vàng có mặt cười
    R_ = mat('#d8232f',.25,coat=.8); G_ = mat('#ffcf4d',.25,metal=.65)
    for i,(r,z) in enumerate(((1.0,-.02),(1.22,.2),(1.42,.5),(1.52,.82),(1.5,1.1))): cyl(r,.36,(0,0,z),R_,.12,v=64)
    tor(1.55,.13,(0,0,1.32),G_); tor(1.06,.1,(0,0,-.16),G_); cyl(1.42,.1,(0,0,1.28),mat('#6b4632',.95),0)
    for i in range(22): a=2*math.pi*i/22; sph(.2,(math.cos(a)*random.uniform(.6,1.2),math.sin(a)*random.uniform(.6,1.2),1.33),mat(['#7cc75d','#5fb552'][i%2],.9),sc=(1.2,1.2,.6),seg=10)
    D = mat('#4a1522',.15,coat=1)
    for s in (-1,1): sph(.13,(s*.45,-1.5,.72),D,sc=(1,.45,1.2)); sph(.045,(s*.45-.04,-1.56,.78),mat('#ffffff',.3,emit=1.5),seg=10); sph(.16,(s*.76,-1.38,.5),mat('#ff8d8d',.7),sc=(1.1,.3,.7),seg=16)
    curve([(-.13,-1.575,.6),(0,-1.59,.52),(.13,-1.575,.6)],.032,D)
def text(t, size, loc, m, rot=(math.pi/2,0,0), ex=.03):
    c = bpy.data.curves.new('t','FONT'); c.body = t; c.size = size; c.extrude = ex; c.bevel_depth = .012; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    f = os.environ.get('FONT'); 
    if f: c.font = bpy.data.fonts.load(f)
    o = bpy.data.objects.new('t', c); C.objects.link(o); c.materials.append(m); o.location = loc; o.rotation_euler = rot; return o
def tet_room():
    world('#d9b0a8', .5); wall = mat('#f3b39a',.9); cream = mat('#fff1dc',.6); G_ = mat('#ffcf4d',.28,metal=.65); R_ = mat('#d8232f',.55,coat=.3)
    cube((40,.3,22),(0,5.2,9),wall,0)
    for i in range(-13,14): cube((.62,.04,12),(i*1.45,5.02,9),mat('#f8c4aa',.9),0)
    cube((40,.3,2.7),(0,5.0,1.35),mat('#b3423a',.6),.02); cube((40,.5,.25),(0,4.9,2.8),G_,.06); cube((40,.45,.4),(0,4.9,.2),mat('#8f2e2a',.6),.06)
    for i in range(-7,8): cube((2.1,.1,1.5),(i*2.6,4.82,1.55),mat('#c4544a',.6),.08)
    wood = ['#c98f62','#bd8257','#d09a6d','#c48a5e']
    for i in range(-16,17): cube((1.16,30,.3),(i*1.18,-10,-.15),mat(wood[(i*7)%4],.45,coat=.15),.03)
    for R,c,z in ((5.4,'#ffcf4d',.04),(5.1,'#c9202c',.07),(4.3,'#ffd98a',.10),(4.05,'#e23a40',.13)): cyl(R,.1,(0,-.6,z),mat(c,.95,sheen=.6),.03,v=96)
    # cửa sổ tròn: đêm giao thừa có pháo hoa
    wx,wz = 0,9.4; cyl(3.55,.1,(wx,4.98,wz),mat('#26295f',.9,emit=.75),0,rot=(math.pi/2,0,0),v=96)
    def fire(x,z,r,c,n=16):
        for i in range(n):
            a=2*math.pi*i/n
            for q in range(5): t=.3+.7*q/4; sph(.028+.03*t,(wx+x+math.cos(a)*r*t,4.86,wz+z+math.sin(a)*r*t-.12*t*t),mat(c,.5,emit=5),seg=8)
        sph(.1,(wx+x,4.86,wz+z),mat('#ffffff',.5,emit=7),seg=8)
    fire(-1.35,.9,1.2,'#ffd34d'); fire(1.45,1.35,1.05,'#ff8fb4'); fire(.35,-.35,.85,'#8fe3ff',12)
    for k in range(26): a=random.uniform(0,6.28); r=3.2*math.sqrt(random.random()); sph(random.uniform(.02,.04),(wx+math.cos(a)*r,4.88,wz+math.sin(a)*r),mat('#ffffff',.5,emit=2.5),seg=6)
    for k,(x,h) in enumerate(((-2.3,.9),(-1.7,1.35),(-1.05,.8),(-.4,1.5),(.3,1.0),(.95,1.7),(1.6,1.0),(2.25,.8))): cube((.6,.05,h),(wx+x,4.9,wz-2.75+h/2),mat('#4a3f8c',.8,emit=.35),.02); [cube((.09,.03,.09),(wx+x+dx,4.86,wz-2.6+h*fz),mat('#ffe08a',.5,emit=3),0) for dx in (-.13,.13) for fz in (.35,.6,.85)]
    tor(3.6,.24,(wx,4.8,wz),mat('#a2262b',.45,coat=.4),rot=(math.pi/2,0,0)); tor(3.3,.07,(wx,4.7,wz),G_,rot=(math.pi/2,0,0))
    for a in (0,math.pi/2): cube((7.0,.16,.1),(wx,4.75,wz),mat('#a2262b',.45),.03,rot=(0,a,0))
    # câu đối đỏ hai bên + chữ
    for s,t in ((-1,'AN\nKHANG'),(1,'NHƯ\nÝ')):
        x=s*5.0; cube((1.7,.1,5.6),(x,4.8,8.6),R_,.05); cube((1.45,.12,5.35),(x,4.78,8.6),mat('#ef3a40',.6),.04)
        for z in (5.7,11.5): cyl(.13,2.0,(x,4.72,z),G_,.03,rot=(0,math.pi/2,0))
        for z in (7.3,8.6,9.9): cube((.82,.06,.82),(x,4.66,z),G_,.05,rot=(0,math.pi/4,0)); cube((.62,.08,.62),(x,4.64,z),R_,.04,rot=(0,math.pi/4,0))
        for z in (7.3,8.6,9.9):
            for i in range(5): a=2*math.pi*i/5+.3; sph(.13,(x+math.cos(a)*.15,4.56,z+math.sin(a)*.15),mat('#ffd21f',.5),sc=(1,.4,1),seg=12)
            sph(.07,(x,4.5,z),mat('#e8791c',.5),seg=10)
    # dây đèn lồng trên cao
    for x,z,k in ((-4.6,13.7,1.25),(-2.6,14.3,1.0),(2.6,14.3,1.0),(4.6,13.7,1.25),(-7,13.6,1.1),(7,13.6,1.1)): lantern((x,3.2,z),k); cyl(.03,5,(x,3.2,z+3.2*k),G_,0,v=6)
    # kệ thấp hai bên: bánh chưng, dưa hấu, mâm quả
    for s in (-1,1): cube((3.6,1.7,.3),(s*5.1,3.2,1.9),mat('#a86a48',.5,coat=.3),.1); [cube((.3,1.4,1.8),(s*5.1+dx,3.2,.9),mat('#8f5638',.6),.06) for dx in (-1.5,1.5)]
    def chung(x,y,z,k,r=0):
        n0=set(bpy.data.objects); cube((1.2,1.2,.62),(0,0,.31),mat('#3f8f3f',.65),.1)
        for d in (-.28,.28): cube((.07,1.24,.66),(d,0,.31),mat('#f3e2a6',.7),.02); cube((1.24,.07,.66),(0,d,.31),mat('#f3e2a6',.7),.02)
        pack(n0,(x,y,z),k,(0,0,r))
    chung(-5.6,3.0,2.05,1.0,.2); chung(-5.6,3.0,2.68,.92,-.1); 
    o=sph(.85,(-4.15,2.9,2.85),mat('#2f8a3f',.3,coat=.6),sc=(1,1,.95))
    for i in range(9): a=2*math.pi*i/9; curve([(-4.15+math.cos(a)*.86*math.sin(t),2.9+math.sin(a)*.86*math.sin(t),2.85+.82*math.cos(t)) for t in (.15,.8,1.57,2.3,2.95)],.045,mat('#1d5f2c',.4))
    cube((.62,.04,.62),(-4.15,2.03,2.9),R_,.02,rot=(0,math.pi/4,0)); 
    cyl(1.1,.16,(5.0,3.0,2.15),G_,.06); 
    for x,y,z,r,c in ((-.55,-.2,.5,.42,'#ff9a2e'),(.1,-.45,.5,.4,'#ffb52e'),(.62,-.1,.48,.4,'#ff7a3d'),(0,.2,.6,.5,'#8fcf4a'),(-.2,-.1,1.05,.38,'#e8434f'),(.35,.05,1.05,.38,'#ffc93d')): sph(r,(5.0+x,3.0+y,2.1+z),mat(c,.35,coat=.4),seg=24)
    for i in range(4): curve([(5.55+.1*i,2.6,2.4),(5.9+.08*i,2.4,2.75),(5.95+.05*i,2.35,3.2)],.13,mat('#ffd84d',.5))
    # hoa mai rụng trên thảm
    F1=petals(5,.2,.11,.04)
    for i in range(46): x=random.uniform(-5,5); y=random.uniform(-6.2,1.5); add(F1,mat(['#ffd21f','#ff9cc4','#ffe04d'][i%3],.6),(x,y,.24),(random.uniform(-.2,.2),random.uniform(-.2,.2),random.uniform(0,6)),random.uniform(.9,1.5))
    # heo Pum mặc áo dài đỏ, đội khăn đóng
    def pig(x,y,k,rz):
        n0=set(bpy.data.objects); pk=mat('#ffb3c7',.85,sheen=.8); pd=mat('#ff8fae',.8,sheen=.5); dk=mat('#4a2740',.15,coat=1); red=mat('#e22a36',.8,sheen=.5)
        sph(1.02,(0,0,.95),red,sc=(1,.92,.95)); tor(.7,.14,(0,-.03,1.62),mat('#ffd34d',.5)); sph(.92,(0,-.12,2.25),pk,sc=(1.08,.92,.95))
        for z in (1.35,1.0,.65): sph(.07,(.0,-.95+(1.0-z)*.02,z),mat('#ffd34d',.3,metal=.5),seg=12)
        for s in (-1,1):
            sph(.3,(s*.76,-.1,2.92),pd,sc=(1,.5,1.1)); sph(.33,(s*.55,-.78,.3),pk,sc=(1,1.15,.95)); sph(.29,(s*.9,-.45,1.2),red,sc=(.8,.9,1.3)); sph(.105,(s*.38,-.96,2.38),dk,sc=(1,.5,1.2)); sph(.036,(s*.38-.03,-1.02,2.43),mat('#ffffff',.3,emit=1.5),seg=8); sph(.16,(s*.62,-.87,2.12),mat('#ff86a6',.8),sc=(1.1,.4,.7)); sph(.05,(s*.1,-1.2,2.13),mat('#c2527c',.5),seg=10)
        sph(.29,(0,-1.0,2.12),pd,sc=(1.15,.7,.85))
        for q in range(4): tor(.66-.03*q,.13,(0,-.05,2.92+.15*q),mat('#d8232f' if q%2==0 else '#b81826',.7,sheen=.4))
        sph(.12,(0,-.7,3.15),mat('#ffd34d',.3,metal=.5),seg=14); lixi((.98,-.95,1.35),.85,.15); pack(n0,(x,y,.15),k,(0,0,rz))
    pig(-3.0,-3.5,.8,.28)
    for q,x,y,k,r in ((0,3.7,-2.9,.95,-.3),(4,2.6,-4.2,.7,.25),(1,-5.9,-1.0,1.0,.35),(2,5.9,-1.0,.95,-.2),(3,4.75,-3.9,.66,-.1)): bao(q,loc=(x,y,.18+1.08*k),k=k,rot=(-.16,0,r))
    area((-7,-13,13),(0,2,4),7,2300,'#ffe6cc'); area((7,-10,9),(2,3,3),5,700,'#ffc7a0'); point((0,3.0,9.4),60,'#9db4ff',.8)
    cam((0,-24,8.2),(0,0,4.7),33,(1700,1760))

if what in ('mai','dao'):
    world('#ffe6d6', .6); tet_tree(what)
    area((-6,-11,12),(0,0,6),6,1500,'#fff3e0'); area((8,-7,6),(0,0,5),5,520,'#ffd0b0'); area((0,8,12),(0,0,7),6,1500,'#ffd9e6'); area((0,-12,3),(0,0,4),6,350,'#ffe9e0')
    cam((0,-24,6.4),(0,0,5.6),41.5,(1000,1420))
elif what.startswith('box'):
    _, i, part = what.split(':'); world('#ffeedd', .75); gift(int(i), part!='lid', part!='body')
    area((-4,-6,7),(0,0,1),4,480,'#fff4e4'); area((5,-4,3),(0,0,1),3,130,'#ffd9d0'); area((0,5,5),(0,0,1.4),4,300,'#ffe9d4')
    cam((0,-10.5,3.7),(0,0,1.36),70,(560,560))
elif what.startswith('bao'):
    _, i, part = what.split(':'); world('#ffeedd', .75); bao(int(i), part!='lid', part!='body', rot=(0,0,.2))
    area((-4,-6,5),(0,0,.4),4,480,'#fff4e4'); area((5,-4,1),(0,0,0),3,130,'#ffd9d0'); area((0,5,4),(0,0,.4),4,300,'#ffe9d4')
    cam((0,-12,1.0),(0,0,.2),104,(600,900))
elif what == 'room': tet_room()
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = out
bpy.ops.render.render(write_still=True)
