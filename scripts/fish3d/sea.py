# Ba vùng biển cho Bắn Cá: python sea.py <0|1|2>[:sau] <out.png> <scale%> <samples>   (":sau" = ảnh độ sâu, để nền trôi có chiều sâu)
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../noel3d/noel.py')).read()
exec(src[:src.index("BOX = [")]); import bmesh
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../moba3d/fast.py')).read())
_cv = {}
def curve(pts, r, m, cyc=False, flat=None):    # gom mọi nhánh cùng màu vào một vật: dựng nhanh hơn hẳn
    if m not in _cv:
        c = bpy.data.curves.new('c','CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 2; c.resolution_u = 5; o = bpy.data.objects.new('c', c); C.objects.link(o); c.materials.append(m); _cv[m] = c
    s = _cv[m].splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u = cyc
    for p, q in zip(s.bezier_points, pts): p.co = q; p.radius = r; p.handle_left_type = p.handle_right_type = 'AUTO'
def tor(A, r, loc, m, rot=(0,0,0), sc=(1,1,1)):
    k = round(r/A,2)
    def b_(b):
        g = [[b.verts.new((math.cos(i*.2618)*(1+k*math.cos(j*.7854)),math.sin(i*.2618)*(1+k*math.cos(j*.7854)),k*math.sin(j*.7854))) for j in range(8)] for i in range(24)]
        for i in range(24):
            for j in range(8): b.faces.new((g[i][j],g[(i+1)%24][j],g[(i+1)%24][(j+1)%8],g[i][(j+1)%8]))
    return _obj(_mesh(('t',k), b_), m, loc, rot, (A,)*3)
sea, _, mode = what.partition(':'); sea = int(sea); S.render.film_transparent = False; S.cycles.max_bounces = 3; random.seed(40+sea); R = random.uniform
FOG = [(('#0b5fa8',0),('#0f86cc',.38),('#1fb4e0',.66),('#8deaf0',1)), (('#0c0a35',0),('#1f1a6b',.36),('#3b35a8',.66),('#5a62d8',1)), (('#0a3a6b',0),('#12649a',.34),('#2fa9b8',.62),('#ffe3a6',1))][sea]
CAM = Vector((0,-22,6.4)); D0, DK = [(17,30),(17,34),(19,42)][sea]
def rockm(c): return mat(c,.95)
def branch(p, d, r, n, m, tip):
    e = p+d*R(.55,.95)*r*7.5; curve([p,(p+e)/2+Vector((R(-.1,.1),R(-.1,.1),R(0,.12)))*r*5,e],r,m); sph(r*1.12,e,tip if n==0 else m,seg=10)
    if n: [branch(e,(d+Vector((R(-.75,.75),R(-.5,.5),R(0,.35)))).normalized(),r*.80,n-1,m,tip) for _ in range(2 if n%2 else 3)]
def acro(x,y,z,k,c,t): 
    for i in range(5): branch(Vector((x,y,z)),Vector((math.cos(i*1.256)*.6,math.sin(i*1.256)*.4,1)).normalized(),.13*k,3,mat(c,.75,emit=GL),mat(t,.6,emit=GL*2+.05))
def tubes(x,y,z,k,c,t):
    for i in range(9):
        a=i*2.4; q=math.sqrt(i/9)*.95*k; h=R(.9,2.4)*k*(1.15-q*.4/k); r=R(.2,.3)*k; X,Y=x+math.cos(a)*q,y+math.sin(a)*q
        cyl(r,h,(X,Y,z+h/2),mat(c,.7,emit=GL),.02,rot=(R(-.12,.12),R(-.12,.12),0),v=20); tor(r*.92,r*.27,(X,Y,z+h),mat(t,.6,emit=GL*2+.04)); cyl(r*.7,.03,(X,Y,z+h+.01),mat('#3a1a3a',.9),0,v=16)
def brain(x,y,z,r,c,c2):
    for i in range(110):
        u=(i+.5)/110; a=i*2.39996; q=math.sqrt(1-u*u); sph(r*.16,(x+math.cos(a)*q*r,y+math.sin(a)*q*r,z+u*r*.8),mat(c if i%2 else c2,.8,emit=GL*.6),seg=10)
    sph(r*.97,(x,y,z),mat(c2,.9),sc=(1,1,.8))
def anem(x,y,z,k,c,t):
    cyl(.5*k,.6*k,(x,y,z+.3*k),mat(c,.7),.1)
    for i in range(44): a=i*2.4; q=math.sqrt(i/44)*.55*k; e=Vector((x+math.cos(a)*q*2.3,y+math.sin(a)*q*2.3,z+(1.75-q*.9/k)*k*R(.9,1.1))); curve([(x+math.cos(a)*q,y+math.sin(a)*q,z+.55*k),(x+math.cos(a)*q*1.7,y+math.sin(a)*q*1.7,z+1.1*k),e],.055*k,mat(c,.6,emit=GL)); sph(.105*k,e,mat(t,.4,emit=GL*3+.08),seg=10)
def fan(x,y,z,k,c):
    m=mat(c,.8,emit=GL)
    for i in range(17):
        a=-1.15+2.3*i/16; L=k*(2.6-.75*abs(a))*R(.93,1.05); curve([(x,y,z),(x+math.sin(a)*L*.5,y,z+math.cos(a)*L*.55),(x+math.sin(a)*L,y,z+math.cos(a)*L)],.045*k,m)
    for q in (.4,.55,.7,.84,.96): curve([(x+math.sin(a)*k*(2.6-.75*abs(a))*q,y,z+math.cos(a)*k*(2.6-.75*abs(a))*q) for a in [-1.15+2.3*j/10 for j in range(11)]],.032*k,m)
def table(x,y,z,k,c):
    for i in range(3): cyl((1.5-.32*i)*k,.14*k,(x+R(-.25,.25)*k,y,z+(.7+.62*i)*k),mat(c,.85),.05,rot=(R(-.08,.08),R(-.08,.08),0),v=36)
    cyl(.24*k,2*k,(x,y,z+1*k),mat(c,.9),.03)
def weed(x,y,z,h,c):
    for i in range(6):
        X=x+R(-.45,.45); H=h*R(.7,1.1); ph=R(0,6); me=bpy.data.meshes.new('w'); bm=bmesh.new(); pr=None
        for j in range(15): t=j/14; w=.17*math.sin(math.pi*(.12+.88*t))**.6*(1-t*.3); cx=X+.34*math.sin(t*5+ph)*t; q=(bm.verts.new((cx-w,y+R(-.02,.02),z+H*t)),bm.verts.new((cx+w,y,z+H*t))); (bm.faces.new((pr[0],pr[1],q[1],q[0])) if pr else None); pr=q
        bm.to_mesh(me); bm.free(); me.shade_smooth(); add(me,mat(c,.7,emit=GL*.5))
TX = bpy.data.textures.new('n','CLOUDS'); TX.noise_scale=1.5; TX.noise_depth=4
def rock(x,y,z,sc,c,k=.5):
    P.primitive_ico_sphere_add(radius=1,subdivisions=5,location=(x,y,z)); o=bpy.context.object; o.scale=sc; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); d=o.modifiers.new('d','DISPLACE'); d.texture=TX; d.strength=k*min(sc)*1.5; d.texture_coords='GLOBAL'; o.data.materials.append(mat(c,.95)); o.data.shade_smooth(); return o
def sand(c, amp=.22):
    P.primitive_grid_add(x_subdivisions=260,y_subdivisions=200,size=1,location=(0,18,0)); o=bpy.context.object; o.scale=(110,85,1); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for v in o.data.vertices: x,y=v.co.x,v.co.y; v.co.z=amp*math.sin(y*1.7+1.5*math.sin(x*.33)+.6*math.sin(x*.9))*.5+.5*math.sin(x*.13+1)*math.cos(y*.11)
    o.data.materials.append(mat(c,.95)); o.data.shade_smooth()
def shells(n):
    for i in range(n):
        x,y=R(-17,17),R(-13,4); c=random.choice(['#ffd9e2','#fff1c4','#ffb59a','#d9c4ff']); 
        if i%3: star(R(.25,.45),.12,(x,y,.12),mat(random.choice(['#ff8a5c','#ffc14d','#ff6f91']),.8)).rotation_euler=(math.pi/2+R(-.2,.2),0,R(0,6))
        else: o=sph(R(.2,.36),(x,y,.12),mat(c,.4,coat=.4),sc=(1,.9,.5),seg=16)
def reef(x,y,k,pal,n=9,dark='#5d6f9c'):          # một cụm rạn: đá + san hô nhiều loại
    rock(x,y+.6*k,.2*k,(3.1*k,1.7*k,1.7*k),dark)
    for i in range(n):
        a=R(-1,1); X,Y=x+a*2.9*k,y-R(.2,1.5)*k; Z=max(.0,(1-abs(a))*1.25*k-(y-Y)*.25); c,t=random.choice(pal); kk=k*R(.55,.85); q=i%6
        (acro if q in (0,3) else tubes if q==1 else anem if q==2 else acro)(X,Y,Z,kk,c,t) if q<4 else (brain(X,Y,Z,.75*kk,c,t) if q==4 else fan(X,Y,Z,kk,c))
def cam_():
    c=bpy.data.cameras.new('c'); c.lens=30; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.shift_y=.2; o=bpy.data.objects.new('c',c); C.objects.link(o); o.location=CAM; o.rotation_euler=(math.pi/2,0,0); S.camera=o; S.render.resolution_x,S.render.resolution_y=1100,2200
def wall(pal,rk,top=27,deco=None):               # hai vách đá có san hô bám, viền dọc hai mép màn hình
    for s_ in (-1,1):
        for q in range(8):
            z=1+q*top/8; w=2.6+1.0*math.sin(q*1.9+s_)+(.9 if q<2 else 0); y=3.5+R(-.6,1.2); rock(s_*(9.6+R(-.3,.4)),y,z,(w,2.2,2.3),rk,.45)
            for h in range(2):
                c,t=random.choice(pal); X=s_*(9.6-w*R(.72,.98)); Z=z+R(-.6,1.1); k=R(.42,.72); kind=(q*2+h+(s_>0))%5
                if deco and kind==1: deco(X,y-1.6,Z,k*.95,c,t)
                elif kind==0: acro(X,y-1.7,Z,k,c,t)
                elif kind==1: tubes(X,y-1.7,Z,k*.9,c,t)
                elif kind==2: anem(X,y-1.8,Z,k*.9,c,t)
                elif kind==3: fan(X,y-1.6,Z,k*.85,c)
                else: brain(X,y-1.6,Z,k*1.0,c,t)
def sun(rot,e,c):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=lin(c)[:3]; l.angle=.15; o=bpy.data.objects.new('s',l); C.objects.link(o); o.rotation_euler=rot
GL=0
if sea==0:
    pal=[('#ff6f91','#ffd0dc'),('#ff9a4d','#ffe2a8'),('#b07bff','#e6d0ff'),('#ffcf4d','#fff3c4'),('#ff5470','#ffb3a0'),('#38c9b0','#c8fff0'),('#ff8fd0','#ffe0f4')]
    sand('#ffe3b0'); shells(26)
    for x,y,k in ((-13.5,-6,1.35),(13.8,-6.5,1.4),(-7.2,-10.2,.62),(7.9,-10.6,.6),(-16,3,1.9),(17,4,2.0),(-6,9,1.35),(8.5,11,1.5),(-20,16,2.6),(1,20,1.7),(22,18,2.7),(-10,28,2.2),(13,30,2.3)): reef(x*.52,y+(5.5 if y<0 else 3),k*(.62 if y<0 else .8),pal,11 if y<0 else 8)
    wall(pal,'#5d7fae')
    for x,y in ((-11,-2.5),(11,-3),(-3.5,-6),(4.2,-4.5),(16,-1),(-17,-3)): weed(x*.5,y+5,0,R(2.2,3.9),random.choice(['#3fae62','#64c85a','#2f9a72']))
    for x,y,k in ((-10.4,-8.7,.62),(10.6,-8.5,.62),(2.6,3,.75)): acro(x*.55,y+6,0,k,*random.choice(pal))
    rock(-14,24,5,(5,4,13),'#5d7fae'); rock(15,27,5,(6,4,16),'#5d7fae'); rock(-7,40,2,(6,4,9),'#5d7fae')
    for i in range(11): a=math.pi*i/10; rock(3+math.cos(a)*6.5,33,math.sin(a)*14+.5,(2.2,2,2.3),'#5d7fae',.6)     # vòm đá
    sun((math.radians(28),math.radians(-24),0),4.2,'#fff6da'); AMB=('#9fe4ff',.75)
elif sea==1:
    GL=.55; pal=[('#7a4dff','#d9a8ff'),('#2fb8ff','#a8f4ff'),('#ff4fb0','#ffc0ec'),('#26d9b8','#c0fff0'),('#4d6bff','#b0c4ff')]
    sand('#5a56b0'); rk='#2e2a6e'
    for x,y,k in ((-13.5,-6,1.35),(13.8,-6.5,1.4),(-7,-10.2,.6),(7.6,-10.4,.6),(-17,4,1.9),(18,3,2.0),(-7,11,1.4),(11,13,1.6),(-22,18,2.6),(23,20,2.7),(2,24,1.8)): reef(x*.52,y+(5.5 if y<0 else 3),k*(.62 if y<0 else .8),pal,10 if y<0 else 7,rk)
    def shroom(x,y,k,c,t):
        curve([(x,y,0),(x+R(-.3,.3)*k,y,1.2*k),(x+R(-.4,.4)*k,y,2.4*k)],.15*k,mat('#cbbcff',.6,emit=.4)); o=sph(1.05*k,(x,y,2.35*k),mat(c,.4,emit=.9),sc=(1,1,.62))
        for i in range(9): a=i*2.4; q=.75*k*math.sqrt(i/9); sph(.11*k,(x+math.cos(a)*q,y+math.sin(a)*q,2.35*k+.62*math.sqrt(max(0,(1.05*k)**2-q*q))),mat(t,.3,emit=3),seg=10)
        tor(.95*k,.07*k,(x,y,2.3*k),mat(t,.3,emit=2))
    for x,y,k in ((-10.2,-5,1.1),(-9.2,-4.2,.7),(10.4,-5,1.15),(11.8,-3.6,.75),(-4,6,1.3),(5.5,7,1.5),(-13,12,2.0),(15,13,2.1),(0,16,1.4)): c,t=random.choice(pal); shroom(x*.5,y+4.5,k*.9,c,t)
    wall(pal,rk,27,lambda x,y,z,k,c,t: [sph(1.05*k,(x,y-.2,z+.9*k),mat(c,.4,emit=.9),sc=(1,1,.62)), cyl(.16*k,1.3*k,(x,y-.1,z+.2*k),mat('#cbbcff',.6,emit=.4)), tor(.95*k,.07*k,(x,y-.2,z+.86*k),mat(t,.3,emit=2))])
    for x,y in ((-15.8,-7.5),(16.2,-8),(-5,-7),(5.4,-8),(9,2),(-10,3)):
        for i in range(5): h=R(.8,2.4); P.primitive_cone_add(radius1=.3,radius2=.12,depth=h,location=(x*.5+R(-.6,.6),y+6+R(-.4,.4),h*.4),vertices=6,rotation=(R(-.35,.35),R(-.4,.4),R(0,1))); bpy.context.object.data.materials.append(mat(random.choice(['#8fe3ff','#c9a8ff','#ff9be0']),.15,emit=.9,coat=1))
    # thuyền đắm
    _cv.clear(); n0=set(bpy.data.objects); W=mat('#6a4a78',.9)
    for i in range(15): t=i/14; w=2.9*math.sin(math.pi*(.12+.8*t))**.6; curve([(-7+14*t,-w,3.0+1.1*(2*t-1)**2),(-7+14*t,-w*.8,.9),(-7+14*t,0,0),(-7+14*t,w*.8,.9),(-7+14*t,w,3.0+1.1*(2*t-1)**2)],.17,W)
    for q in range(7): z=.25+q*.42; curve([(-7+14*t,-(2.95*math.sin(math.pi*(.12+.8*t))**.6)*min(1,(.35+q*.12)),z+1.1*(2*t-1)**2*q/7) for t in [j/12 for j in range(13)]],.2,mat('#7d5a8a',.9))
    cyl(.22,9,(0,0,5),W,.02,rot=(0,.12,0)); cyl(.12,5,(.3,0,7),W,.02,rot=(0,math.pi/2+.12,0)); sph(.5,(.75,-.4,9.4),mat('#ffd98a',.4,emit=5))
    _cv.clear(); e=bpy.data.objects.new('e',None); C.objects.link(e); [setattr(o,'parent',e) for o in set(bpy.data.objects)-n0-{e}]; point((6,16,7),2200,'#c9a8ff',1.5); point((12,17,3),1200,'#ffc98a',1); e.location=(2.5,25,.2); e.scale=(1.1,)*3; e.rotation_euler=(.18,-.12,.28)
    rock(-15,28,5,(5,4,17),rk); rock(17,34,5,(6,4,20),rk); rock(-8,42,2,(6,4,12),rk)
    for i in range(170): sph(R(.03,.09),(R(-14,14),R(-2,26),R(.8,28)),mat(random.choice(['#a8f4ff','#ffc0ec','#d9c4ff']),.4,emit=5),seg=6)
    for x,y,k,c in ((-10,-1.5,2.6,'#8a6bff'),(10,-1.5,2.6,'#36c8ff'),(0,12,3,'#ff6fd0')): point((x*.6,y+3,3.5),420*k,c,1)
    for z,c in ((11,'#8a6bff'),(17,'#36c8ff'),(23,'#ff6fd0')): point((-5.5,-1,z),700,c,1); point((5.5,-1,z+3),700,c,1)
    sun((math.radians(22),math.radians(-18),0),1.3,'#a8b4ff'); AMB=('#6a62e0',.8)
else:
    pal=[('#ff6f91','#ffd0dc'),('#ffb52e','#fff0b0'),('#ff4f5f','#ffd34d'),('#ff9cc4','#fff0f6'),('#e8433f','#ffb08a')]
    G=mat('#ffc93d',.28,metal=.6,emit=.08); RD=mat('#d8262f',.45,coat=.4); RF=mat('#1f8f86',.4,coat=.5); W=mat('#ffe9cf',.7)
    sand('#ffd9a0'); rk='#3f6a98'; shells(18)
    for x,y,k in ((-14,-6,1.35),(14.2,-6.5,1.4),(-7.6,-10.2,.6),(8,-10.5,.58),(-18,5,1.9),(19,5,2.0),(-23,18,2.6),(24,18,2.7)): reef(x*.52,y+(5.5 if y<0 else 3),k*(.62 if y<0 else .8),pal,10 if y<0 else 7,rk)
    wall(pal,rk)
    def roof(w,d,z,h):                               # mái cong đầu đao
        me=bpy.data.meshes.new('r'); bm=bmesh.new(); N=16; gr=[]
        for j in range(9):
            t=j/8; row=[]
            for sx,sy,ex,ey in ((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1)):
                for i in range(N): u=i/N; X=sx+(ex-sx)*u; Y=sy+(ey-sy)*u; f=1-t*.74; lift=(abs(2*u-1)**5)*.32*h*(1-t)**1.5; row.append(bm.verts.new((X*w*f,Y*d*f,z+h*t**1.45+lift)))
            gr.append(row)
        for a,b in zip(gr,gr[1:]):
            for i in range(len(a)): bm.faces.new((a[i],a[(i+1)%len(a)],b[(i+1)%len(a)],b[i]))
        bm.faces.new(gr[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=add(me,RF); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.16
        for j in range(0,8): pts=[gr_ for gr_ in range(0)]
        for sx in (-1,1):
            for sy in (-1,1): curve([(sx*w*(1-t*.74),sy*d*(1-t*.74),z+h*t**1.45+.32*h*(1-t)**1.5+.05) for t in (0,.15,.35,.6,1)],.11,G); sph(.24,(sx*w*1.02,sy*d*1.02,z+.38*h),G,seg=12)
        for sy in (-1,1): curve([(w*q,sy*d*1.01,z+.32*h*abs(q)**5-.03) for q in [-1+.2*i for i in range(11)]],.10,G)
    def hall(x,y,k,tiers):
        _cv.clear(); n0=set(bpy.data.objects); z=0; w=6.2
        for q in range(3): cube((2*w+3-q*1.0,8-q*.8,.42),(0,0,.2+q*.42),W,.05)
        z=1.3
        for t in range(tiers):
            h=2.7-.35*t; cube((w*1.72,3.4-.5*t,h),(0,.4,z+h/2),mat('#ffcf96',.7,emit=.25),.04)
            for i in range(6): X=-w*.88+w*1.76*i/5; cyl(.23,h,(X,-1.75+.25*t,z+h/2),RD,.02,v=20); cyl(.3,.2,(X,-1.75+.25*t,z+.1),G,.02,v=20)
            for i in range(5): X=-w*.70+w*1.4*i/4; cube((w*.22,.1,h*.72),(X,-1.42+.25*t,z+h*.42),mat('#b81f2b',.6),.03); cube((w*.17,.12,h*.6),(X,-1.44+.25*t,z+h*.42),mat('#ffd98a',.5,emit=1.4),.02); [cube((.05,.14,h*.6),(X+dx,-1.46+.25*t,z+h*.42),RD,0) for dx in (-w*.045,0,w*.045)]
            cube((w*1.8,.3,.34),(0,-1.75+.25*t,z+h-.05),G,.04); roof(w*1.28,3.5-.45*t,z+h+.05,1.65); z+=h+1.35; w*=.8
        for sx in (-1,1): curve([(sx*.2,0,z+.3),(sx*1.0,0,z+.55),(sx*1.7,0,z+1.25),(sx*1.45,0,z+1.7)],.15,G)
        sph(.55,(0,0,z+.85),mat('#ffe08a',.2,emit=2.6),seg=24)
        for sx in (-1,1):
            for q in range(2): lantern_((sx*(6.4+q*1.5),-3.6,3.3-q*.4),.8)
        _cv.clear(); e=bpy.data.objects.new('e',None); C.objects.link(e); [setattr(o,'parent',e) for o in set(bpy.data.objects)-n0-{e} if not o.parent]; e.location=(x,y,.1); e.scale=(k,)*3
    def lantern_(loc,k):
        x,y,z=loc
        for i in range(10): a=2*math.pi*i/10; sph(.5*k,(x+math.cos(a)*.26*k,y+math.sin(a)*.26*k,z),mat('#ff3f45',.5,emit=.9),sc=(.62,.62,1),seg=14)
        for q in (-.5,.5): cyl(.3*k,.13*k,(x,y,z+q*k),G,.02,v=20)
        cyl(.05*k,.7*k,(x,y,z-.95*k),G,0,v=8)
    hall(0,27,1.05,5); hall(-13.5,42,.8,3); hall(13.5,42,.8,3)
    for i in range(7): cube((5.4-.25*i,1.5,.3),(0,9+i*1.55,.12+i*.13),W,.05)       # lối đi lát đá
    for sx in (-1,1):                                  # hàng đèn đá và cành đào
        for i in range(4): x,y=sx*(3.5+i*.35),4+i*4.4; cyl(.3,2.3,(x,y,1.15),W,.05,v=8); cube((1.0,1.0,.9),(x,y,2.7),mat('#ffd98a',.5,emit=1.8),.08); P.primitive_cone_add(radius1=1.05,radius2=.12,depth=.62,location=(x,y,3.45),vertices=4,rotation=(0,0,math.pi/4)); bpy.context.object.data.materials.append(RF)
        for x,y,k,c in ((5.6,1.5,1.15,'#ff8fb8'),(7.6,9,1.9,'#ffd21f'),(6.8,15,1.7,'#ff8fb8')):
            for i in range(6):
                a=R(-.9,.9); p=Vector((sx*x,y,0)); q=p+Vector((a*.6,0,1.5))*k; e=q+Vector((a*1.6,R(-.4,.4),R(.7,1.5)))*k; curve([p,q,e],.1*k,mat('#7a4a3a',.9))
                for j in range(26): t=R(.1,1.05); z=q.lerp(e,t)+Vector((R(-.32,.32),R(-.3,.3),R(-.25,.3)))*k; sph(.15*k*R(.7,1.1),z,mat(c if j%4 else '#fff3e2',.7),sc=(1,1,.8),seg=12)
    def pile(x,y,k):                                   # đống vàng
        for i in range(150): a=R(0,6.28); q=R(0,1)**.6*1.9*k; h=(1.9*k-q)*.42; cyl(.2*k,.05*k,(x+math.cos(a)*q,y+math.sin(a)*q*.7,R(.2,1)*h+.1),G,.01,rot=(R(-.9,.9),R(-.9,.9),0),v=16)
    pile(-3.6,-1.2,.7); pile(3.9,-1.4,.7); pile(-5.5,6,.9); pile(5.8,7,.9)
    for x,y,z,k in ((-5.2,3,20.5,1.15),(5.4,3,22,1.15),(-3.4,9,25.5,1.1),(3.6,9,24,1.1),(-6.3,2,13.5,.9),(6.4,2,15,.9),(-7.5,14,27,1.3),(7.6,14,29,1.3)): lantern_((x,y,z),k); cyl(.03,14,(x,y,z+7.5*k),G,0,v=6)
    rock(-21,46,3,(6,4,16),'#2f6a92'); rock(22,46,3,(6,4,18),'#2f6a92')
    sun((math.radians(30),math.radians(-24),0),3.6,'#fff0cf'); point((0,14,9),2600,'#ffd08a',2); AMB=('#a8dcff',.62); point((0,8,5),900,'#ffb060',2); point((0,16,18),2600,'#ffd08a',2)
cam_(); print('DỰNG XONG',flush=True)
# sương nước: vật càng xa càng chìm vào màu biển
nt=W.node_tree if hasattr(W,'node_tree') and W.node_tree else None
WN=S.world.node_tree
def ramp(tree):
    w=tree.nodes.new('ShaderNodeTexCoord'); s=tree.nodes.new('ShaderNodeSeparateXYZ'); r=tree.nodes.new('ShaderNodeValToRGB'); tree.links.new(w.outputs['Window'],s.inputs[0]); tree.links.new(s.outputs[1],r.inputs[0]); e=r.color_ramp.elements
    e[0].position=0; e[0].color=lin(FOG[1][0]); e[1].position=1; e[1].color=lin(FOG[3][0]); q=e.new(.52); q.color=lin(FOG[2][0]); return r
bg=WN.nodes['Background']; bg.inputs[0].default_value=lin(AMB[0]); bg.inputs[1].default_value=AMB[1]; r=ramp(WN); b2=WN.nodes.new('ShaderNodeBackground'); WN.links.new(r.outputs[0],b2.inputs[0]); lp=WN.nodes.new('ShaderNodeLightPath'); mx=WN.nodes.new('ShaderNodeMixShader'); WN.links.new(lp.outputs[0],mx.inputs[0]); WN.links.new(bg.outputs[0],mx.inputs[1]); WN.links.new(b2.outputs[0],mx.inputs[2]); WN.links.new(mx.outputs[0],WN.nodes['World Output'].inputs[0])
for m in bpy.data.materials:
    if not m.use_nodes: continue
    T=m.node_tree; out_=next((n for n in T.nodes if n.type=='OUTPUT_MATERIAL'),None)
    if not out_ or not out_.inputs[0].links: continue
    s0=out_.inputs[0].links[0].from_socket; cd=T.nodes.new('ShaderNodeCameraData'); mr=T.nodes.new('ShaderNodeMapRange')
    if mode=='sau':
        mr.inputs[1].default_value=8; mr.inputs[2].default_value=60; em=T.nodes.new('ShaderNodeEmission'); T.links.new(cd.outputs[2],mr.inputs[0]); T.links.new(mr.outputs[0],em.inputs[0]); T.links.new(em.outputs[0],out_.inputs[0]); continue
    a=T.nodes.new('ShaderNodeMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=D0; T.links.new(cd.outputs[2],a.inputs[0]); b=T.nodes.new('ShaderNodeMath'); b.operation='DIVIDE'; b.inputs[1].default_value=-DK; T.links.new(a.outputs[0],b.inputs[0]); x=T.nodes.new('ShaderNodeMath'); x.operation='EXPONENT'; T.links.new(b.outputs[0],x.inputs[0]); f=T.nodes.new('ShaderNodeMath'); f.operation='SUBTRACT'; f.inputs[0].default_value=1; f.use_clamp=True; T.links.new(x.outputs[0],f.inputs[1])
    r=ramp(T); em=T.nodes.new('ShaderNodeEmission'); T.links.new(r.outputs[0],em.inputs[0]); mx=T.nodes.new('ShaderNodeMixShader'); T.links.new(f.outputs[0],mx.inputs[0]); T.links.new(s0,mx.inputs[1]); T.links.new(em.outputs[0],mx.inputs[2]); T.links.new(mx.outputs[0],out_.inputs[0])
if mode=='sau':
    S.view_settings.view_transform='Raw'; WN.links.new(b2.outputs[0],WN.nodes['World Output'].inputs[0]); [WN.links.remove(l) for l in list(b2.inputs[0].links)]; b2.inputs[0].default_value=(1,1,1,1); S.cycles.use_denoising=False
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGB'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
