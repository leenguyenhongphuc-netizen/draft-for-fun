# Hình 3D cho Đấu Trường Pum: python moba.py <map|tower:b|tower:r|nexus:b|nexus:r|rubble|fruit|ic:tên|hero:id> <out.png> <scale%> <samples>
# Sân, trụ, cây trong trận nay dựng bằng bake.py; tệp này còn dùng cho ảnh chân dung và biểu tượng chiêu.
import json, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../noel3d/noel.py')).read()
exec(src[:src.index("BOX = [")].replace("what != 'room'", "what != 'map'"))
PIT = math.radians(52)
def ortho(cx, cy, size, res, d=60):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = size; c.sensor_fit = 'HORIZONTAL'; c.clip_end = 300
    o = bpy.data.objects.new('c', c); C.objects.link(o); S.camera = o
    # tâm khung là điểm (cx, cy) đo trên mặt phẳng ảnh
    up = Vector((0, math.sin(PIT), math.cos(PIT))); o.location = Vector((cx, 0, 0)) + up*cy + Vector((0, -math.cos(PIT), math.sin(PIT)))*d
    o.rotation_euler = (math.pi/2-PIT, 0, 0); S.render.resolution_x, S.render.resolution_y = res
def sun(rot, e, col, ang=.12):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = lin(col)[:3]; l.angle = ang; o = bpy.data.objects.new('s', l); C.objects.link(o); o.rotation_euler = rot
TEAM = {'b': ('#3f8cff', '#8fd0ff', '#dff1ff', '#2a5fd0'), 'r': ('#ff5a6e', '#ffa9b4', '#ffe6e6', '#cf3148'), 'y': ('#ffb21f', '#ffdf8a', '#fff4d6', '#d98612')}
def cone(r1, r2, h, loc, m, v=40, rot=(0,0,0)):
    P.primitive_cone_add(radius1=r1, radius2=r2, depth=h, location=loc, vertices=v, rotation=rot); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
    b = o.modifiers.new('b','BEVEL'); b.width = .06; b.segments = 3; b.limit_method='ANGLE'; return o
def crystal(r, h, loc, m):
    P.primitive_cone_add(radius1=r, radius2=0, depth=h*.62, location=(loc[0],loc[1],loc[2]+h*.31), vertices=6); a = bpy.context.object; a.data.materials.append(m)
    P.primitive_cone_add(radius1=r, radius2=0, depth=h*.38, location=(loc[0],loc[1],loc[2]-h*.19), vertices=6, rotation=(math.pi,0,0)); b = bpy.context.object; b.data.materials.append(m); b.rotation_euler=(math.pi,0,0)
    for o in (a,b): q=o.modifiers.new('b','BEVEL'); q.width=.05; q.segments=2
def heart(k, loc, m):
    for s in (-1,1): o = sph(.5*k, (loc[0]+s*.3*k, loc[1], loc[2]+.22*k), m, sc=(.95,.55,1.15)); o.rotation_euler = (0, s*-.62, 0)
def cat_ear(x, y, z, k, m, m2):
    for s in (-1,1): cone(.42*k, .04, .8*k, (x+s*.62*k, y, z), m, v=24, rot=(0, s*.28, 0)); cone(.24*k, .02, .5*k, (x+s*.62*k, y-.2*k, z-.03), m2, v=24, rot=(0, s*.28, 0))
def eyes(x, y, z, k):
    D = mat('#4a2740', .15, coat=1)
    for s in (-1,1): sph(.13*k,(x+s*.4*k,y,z),D,sc=(1,.5,1.25)); sph(.045*k,(x+s*.4*k-.04*k,y-.07*k,z+.06*k),mat('#ffffff',.3,emit=1.5)); sph(.12*k,(x+s*.68*k,y+.04*k,z-.2*k),mat('#ff9db4',.7),sc=(1.2,.3,.7))
    curve([(x-.12*k,y-.03*k,z-.13*k),(x,y-.045*k,z-.21*k),(x+.12*k,y-.03*k,z-.13*k)], .032*k, D)
def tower(t):
    a, b, c, d = TEAM[t]; stone = mat('#f3e6d8', .75); st2 = mat('#dfcdbd', .8)
    cyl(1.35,.35,(0,0,.17),st2,.12); cyl(1.12,.4,(0,0,.5),stone,.12)
    cone(.92,.72,2.0,(0,0,1.6),stone)
    for i in range(16): an=2*math.pi*i/8+(i//8)*.39; r=.9-(i//8)*.09; cube((.34,.12,.2),(math.cos(an)*r,math.sin(an)*r,1.05+(i//8)*.75),st2,.05,rot=(0,0,an+math.pi/2))
    tor(.8,.13,(0,0,2.15),mat(a,.4,coat=.5)); cyl(1.08,.42,(0,0,2.75),stone,.1)
    for i in range(8): an=2*math.pi*i/8; cube((.42,.26,.42),(math.cos(an)*.98,math.sin(an)*.98,3.12),stone,.07,rot=(0,0,an+math.pi/2))
    sph(.78,(0,0,3.35),mat(a,.35,coat=.6),sc=(1,1,.95)); cat_ear(0,-.05,4.05,.85,mat(a,.4,coat=.4),mat(c,.6)); eyes(0,-.74,3.4,.9)
    for s in (-1,1): cube((.5,.06,.95),(s*.0+.0,-.86,1.5),mat(d,.8),.04) if s>0 else None
    heart(.42,(0,-.93,1.55),mat('#fff3d6',.5))
def nexus(t):
    a, b, c, d = TEAM[t]; stone = mat('#f3e6d8', .75); st2 = mat('#dfcdbd', .8); gold = mat('#ffcf4d',.25,metal=.7)
    cyl(2.5,.4,(0,0,.2),st2,.14); cyl(2.05,.45,(0,0,.6),stone,.14); tor(2.05,.12,(0,0,.82),gold)
    for i in range(6): an=2*math.pi*i/6+.52; x,y=math.cos(an)*1.9,math.sin(an)*1.9; cone(.26,.18,1.3,(x,y,1.3),stone); sph(.25,(x,y,2.1),mat(b,.2,emit=.9))
    crystal(1.05,3.1,(0,0,2.25),mat(a,.12,coat=1,emit=.35)); 
    for i in range(3): an=2*math.pi*i/3+.9; crystal(.34,.95,(math.cos(an)*1.25,math.sin(an)*1.25,1.7+.2*i),mat(b,.12,coat=1,emit=.4))
    eyes(0,-.98,2.55,1.0); cone(.42,.55,.36,(0,-.0,4.35),gold,v=5)
def tree(x, y, k, c):
    cyl(.22*k,1.1*k,(x,y,.5*k),mat('#9a6844',.85),.03)
    for q,(dx,dy,dz,r) in enumerate(((0,0,1.75,.95),(-.6,.1,1.4,.68),(.6,.05,1.45,.7),(.1,-.45,1.35,.68),(0,.1,2.4,.6))): sph(r*k,(x+dx*k,y+dy*k,dz*k),mat(c[q%len(c)],.85,sheen=.4),seg=24)
def pine(x, y, k, c):
    cyl(.2*k,.9*k,(x,y,.4*k),mat('#9a6844',.85),.03)
    for q in range(3): cone((1.0-.24*q)*k,.08*k,1.15*k,(x,y,(1.15+.62*q)*k),mat(c[q%len(c)],.85,sheen=.3),v=20)
def bush(x, y, k, c):
    for dx,dy,r in ((0,0,.62),(-.55,.05,.46),(.55,-.02,.48),(.1,-.32,.42)): sph(r*k,(x+dx*k,y+dy*k,r*k*.72),mat(c,.9,sheen=.5),seg=20)
def flower(x, y, c, k=1):
    cyl(.03*k,.3*k,(x,y,.15*k),mat('#4d9b4f',.8),0,v=8); sph(.09*k,(x,y,.32*k),mat('#ffd84d',.6),seg=10)
    for i in range(5): an=2*math.pi*i/5; sph(.09*k,(x+math.cos(an)*.12*k,y+math.sin(an)*.12*k,.31*k),mat(c,.7),sc=(1,1,.5),seg=10)
def mush(x, y, k, c):
    cyl(.16*k,.5*k,(x,y,.25*k),mat('#fff3e2',.7),.05); o=sph(.46*k,(x,y,.5*k),mat(c,.5,coat=.3),sc=(1,1,.72),seg=24)
    for i in range(5): an=i*1.4; sph(.08*k,(x+math.cos(an)*.27*k,y+math.sin(an)*.27*k,.75*k),mat('#ffffff',.7),sc=(1,1,.5),seg=10)
def map_():
    R = random.Random(11); world('#cfe0ff', .75)
    G1, G2, G3 = '#8fd46a', '#7cc75d', '#a4e07c'
    cube((110,60,.5),(0,0,-.25),mat(G1,.95),0)
    for i in range(170): x=R.uniform(-46,46); y=R.uniform(-13,15); cyl(R.uniform(.7,2.0),.012,(x,y,.004+i*.00006),mat(R.choice((G2,G3,'#86cd64')),.95),0,v=24)
    # đường đi: đất sáng, mép uốn
    path = mat('#f4dcae',.95); edge = mat('#e2bd84',.95)
    for i in range(150):
        x=-34+68*i/149; w=2.35+.25*math.sin(i*.9); cyl(w+.28,.02,(x,.12*math.sin(i*.5),.02+i*4e-5),edge,0,v=32); cyl(w,.02,(x,.12*math.sin(i*.5),.032+i*4e-5),path,0,v=32)
    for i in range(210):
        x=R.uniform(-33,33); y=R.uniform(-2.1,2.1); o=cyl(R.uniform(.16,.42),.06,(x,y,.045+i*6e-5),mat(R.choice(('#fff0cf','#ead0a0','#f0d5a6')),.9),.02,v=9); o.scale=(1,R.uniform(.65,1),1)
    # sông ở giữa + cầu gỗ
    W1=mat('#59c4f0',.4); W0=mat('#d9efcf',.9)
    for i in range(90):
        y=-15+32*i/89; x=.9*math.sin(y*.42); 
        if abs(y)<2.75: continue
        cyl(1.95,.02,(x,y,.028+i*1e-4),W0,0,v=32); cyl(1.6,.02,(x,y,.048+i*1e-4),W1,0,v=32)
    for i in range(46): y=R.choice((-1,1))*R.uniform(3.2,13); x=.9*math.sin(y*.42)+R.uniform(-1.1,1.1); cyl(R.uniform(.1,.3),.01,(x,y,.07+i*1e-4),mat('#c9f0ff',.4),0,v=16).scale=(1.6,.4,1)
    for i in range(8): y=R.choice((-1,1))*R.uniform(3.4,7); x=.9*math.sin(y*.42)+R.uniform(-.9,.9); cyl(.3,.02,(x,y,.08+i*2e-4),mat('#5db86a',.7),0,v=16)
    for i in range(12): cube((.36,5.3,.14),(-2.1+i*.385,0,.09),mat(('#c98f5c','#bd8250','#d49b69')[i%3],.7),.04)
    for s in (-1,1):
        for x in (-2.2,0,2.2): cyl(.13,.62,(x,s*2.72,.34),mat('#a56d42',.7),.03); sph(.15,(x,s*2.72,.7),mat('#ffd34d',.4),seg=16)
        cube((4.4,.12,.12),(0,s*2.72,.52),mat('#c98f5c',.7),.04)
    # nền căn cứ
    for s,t in ((-1,'b'),(1,'r')):
        a,b,c,d=TEAM[t]; cyl(5.3,.06,(s*30.5,0,.05),mat('#efe0d0',.85),.02,v=64); cyl(4.7,.06,(s*30.5,0,.07),mat(c,.85),.02,v=64); tor(3.6,.07,(s*30.5,0,.1),mat(b,.6)); 
        cyl(2.0,.16,(s*36.2,0,.1),mat('#efe0d0',.8),.05); cyl(1.6,.18,(s*36.2,0,.13),mat(b,.35,emit=.35),.05); heart(1.0,(s*36.2,0,.05),mat('#ffffff',.5)) if False else None
        cyl(4.3,.06,(s*36.4,0,.035),mat('#efe0d0',.85),.02,v=64); tor(3.9,.06,(s*36.4,0,.07),mat(b,.6))
        for i in range(26): an=2*math.pi*i/26; bx,by=s*36.4+math.cos(an)*4.7,math.sin(an)*4.7; (bush(bx,by,.62,R.choice(('#57bd63','#6ccb70'))) if (bx-s*30.5)**2+by*by>36 else None)
        for i in range(12): an=2*math.pi*i/12+.2; bx,by=s*30.5+math.cos(an)*5.75,math.sin(an)*5.75; (flower(bx,by,'#ffffff',1.6) if abs(by)>2.9 else None)
        for x in (10,21): cyl(1.9,.05,(s*x,-0,.075),mat('#efe0d0',.85),.02,v=48); tor(1.7,.06,(s*x,0,.09),mat(b,.6))
    # rừng hai bên
    TB=(['#4fb56a','#5cc277','#43a55f'],['#ff9fc0','#ffb3cd','#ff8bb2'],['#7ccf6a','#8ada77','#6cc05c']); PB=['#3fa071','#4bb080','#58bd8d']
    for row,(y0,y1,n) in enumerate(((8.6,10.0,34),(10.6,12.5,34),(13,15.5,32))):
        for i in range(n):
            x=-46+92*(i+R.uniform(.2,.8))/n; y=R.uniform(y0,y1); 
            if abs(x-.9*math.sin(y*.42))<2.3: continue
            (pine if R.random()<.36 else tree)(x,y,R.uniform(.9,1.3)+.12*row,PB) if R.random()<.36 else tree(x,y,R.uniform(.85,1.25)+.12*row,TB[0 if R.random()<.55 else 1 if R.random()<.55 else 2])
    for i in range(34):
        x=-46+92*(i+R.uniform(.2,.8))/34; y=R.uniform(-11.6,-10.1)
        if abs(x-.9*math.sin(y*.42))<2.3: continue
        tree(x,y,R.uniform(.7,1.0),TB[R.choice((0,0,1,2))])
    for s in (1,-1):
        for i in range(52):
            x=-45+90*(i+R.uniform(.1,.9))/52; y=s*R.uniform(7.0,7.9)
            if abs(x-.9*math.sin(y*.42))<2.2: continue
            k=R.random()
            if k<.62: bush(x,y,R.uniform(.7,1.05),R.choice(('#57bd63','#6ccb70','#4cae5c')))
            elif k<.8: mush(x,y,R.uniform(.9,1.5),R.choice(('#ff6f7d','#ff9ac0','#b48bff')))
            else: 
                for q in range(2): o=sph(R.uniform(.3,.55),(x+q*.6,y,.2),mat(R.choice(('#d9d3e0','#c8c2d4')),.8),sc=(1.1,.9,.7),seg=16)
    for i in range(150):
        x=R.uniform(-44,44); y=R.choice((-1,1))*R.uniform(3.0,7.2)
        if abs(x-.9*math.sin(y*.42))<2.1 or abs(x)>25: continue
        flower(x,y,R.choice(('#ff8fb6','#ffffff','#ffd84d','#b79bff')),R.uniform(.8,1.25))
    for i in range(240):
        x=R.uniform(-44,44); y=R.uniform(-9,9)
        if abs(y)<2.9 or abs(x)>26: continue
        for q in (-1,0,1): cone(.045,.0,.26,(x+q*.07,y,.12),mat('#6dbb52',.9),v=5,rot=(0,q*.35,0))
    sun((math.radians(38),math.radians(-28),0),3.4,'#fff1d6'); sun((math.radians(-50),math.radians(40),0),.7,'#bcd0ff')
    ortho(0,0,88,(6144,1396))
def lights(): 
    world('#d8e4ff', .7); sun((math.radians(38),math.radians(-28),0),3.4,'#fff1d6'); sun((math.radians(-50),math.radians(40),0),.8,'#bcd0ff')
def prims(sp):  # dùng chung mô tả nhân vật với game (models.json)
    for part in sp['parts']:
        px,py,pz = part.get('at',[0,0,0])
        for p in part['p']:
            t, c, x, y, z = p[0], {'@':'#ff6f8f' if arg=='heo' else '#3f8cff','@2':'#d63a5c' if arg=='heo' else '#2a5fd0'}.get(p[1],p[1]), p[2]+px, p[3]+py, p[4]+pz; m = mat(c, .16 if c in ('#3a2438','#ffffff') else .62, sheen=.35, coat=.9 if c=='#3a2438' else 0)
            r = [math.radians(v) for v in (p[8] if len(p)>8 else [0,0,0])]
            # game: x phải, y lên, z ra trước -> Blender: x, -z, y
            if t=='s': o=sph(1,(x,-z,y),m); o.scale=(p[5],p[7],p[6])
            elif t=='c': o=cone(p[5],p[6],p[7],(x,-z,y),m)
            elif t=='y': o=cyl(p[5],p[7],(x,-z,y),m,.04)
            elif t=='b': o=cube((p[5],p[7],p[6]),(x,-z,y),m,min(p[5:8])*.25)
            elif t=='t': o=tor(p[5],p[6],(x,-z,y),m)
            o.rotation_mode='XYZ'; o.rotation_euler=(r[0],-r[2],r[1])
k, _, arg = what.partition(':')
if k == 'map': exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fast.py')).read()); map_()
elif k in ('tower','nexus','rubble','fruit'):
    lights(); w,h,cy = {'tower':(4,6,1.55),'nexus':(6,7,1.35),'rubble':(4,3,.3),'fruit':(2.4,2.4,.35)}[k]
    if k=='tower': tower(arg)
    elif k=='nexus': nexus(arg)
    elif k=='rubble':
        cyl(1.35,.35,(0,0,.17),mat('#dfcdbd',.8),.12); r=random.Random(3)
        for i in range(16): cube((r.uniform(.3,.7),)*3,(r.uniform(-1.1,1.1),r.uniform(-.9,.9),r.uniform(.3,.7)),mat(r.choice(('#f3e6d8','#dfcdbd','#cbb8a9')),.8),.07,rot=(r.random()*3,r.random()*3,r.random()*3))
    else:
        for x,y in ((-.3,0),(.32,.08)): sph(.36,(x,y,.36),mat('#ff4f6d',.25,coat=1)); curve([(x,y,.66),(x*.6,y,.95),(0,0,1.15)],.035,mat('#5b9a4b',.7))
        o=sph(.3,(.22,0,1.18),mat('#6ccb70',.7),sc=(1.3,.6,.3))
    ortho(0,cy,w,(int(w*110),int(h*110)))
elif k == 'hero':
    _t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/ui/moba-models.js')).read(); sp = json.loads(_t[_t.index('export default')+14:].strip().rstrip(';'))[arg]
    world('#e0dcff', .8); prims(sp); area((-4,-6,6),(0,0,1.2),4,430,'#fff2dc'); area((5,-3,3),(0,0,1.2),3,130,'#ffd0dc'); area((0,5,4),(0,0,1.6),4,330,'#cfdcff')
    cam((-.9,-8,2.5),(0,0,1.22),56,(640,760))
elif k == 'ic':
    world('#ffffff', .9); pk=mat('#ffb3c7',.6); pd=mat('#ff86a8',.6); D=mat('#3a2438',.2,coat=1); gold=mat('#ffd34d',.3,coat=.6); wht=mat('#fff6ea',.5)
    def snout(x,z,k,y=0): 
        sph(.62*k,(x,y,z),pd,sc=(1.2,.55,.9)); [sph(.13*k,(x+s*.26*k,y-.34*k,z),D,sc=(.8,.5,1.3)) for s in (-1,1)]
    def fish(x,z,k,rot,c='#5fb8ff',y=0):
        n0=set(bpy.data.objects); m=mat(c,.35,coat=.8); sph(.75,(0,0,0),m,sc=(1.25,.5,.75)); 
        for s in (-1,1): o=sph(.42,(1.12,0,s*.3),mat('#ffb347',.4),sc=(1,.3,.6)); o.rotation_euler=(0,s*-.8,0)
        sph(.16,(-.5,-.3,.14),wht); sph(.09,(-.54,-.42,.14),D); o=sph(.3,(.05,0,.55),mat('#ffb347',.4),sc=(1.1,.3,.6))
        e=bpy.data.objects.new('e',None); C.objects.link(e)
        for o in set(bpy.data.objects)-n0-{e}: o.parent=e
        e.location=(x,y,z); e.scale=(k,)*3; e.rotation_euler=(0,rot,0)
    def carrot(x,z,k,rot,y=0):
        a=(math.sin(rot),math.cos(rot)); cone(.42*k,.05*k,1.5*k,(x,y,z),mat('#ff8a3d',.35,coat=.6),v=28,rot=(0,rot+math.pi,0)); sph(.42*k,(x+a[0]*.72*k,y,z+a[1]*.72*k),mat('#ff8a3d',.35,coat=.6),sc=(1,1,.75))
        for q in (-.5,0,.5): an=rot+q; cone(.17*k,.04*k,.8*k,(x+a[0]*.85*k+math.sin(an)*.42*k,y+.05,z+a[1]*.85*k+math.cos(an)*.42*k),mat('#4fb65c',.5),v=16,rot=(0,an,0))
    def flame(x,z,k,y=0):
        for r_,h,c,dy in ((.62,1.5,'#ff4a24',.1),(.45,1.15,'#ff9a2e',-.22),(.27,.75,'#ffe27a',-.46)): m=mat(c,.4,emit=.35); sph(r_*k,(x,y+dy*k,z-.3*k),m,sc=(1,.7,1)); cone(r_*.93*k,.02,h*k,(x+.03*k,y+dy*k,z+(h*.5-.18)*k),m,v=28)
    def nut(x,z,k,rot=0,y=0):
        n0=set(bpy.data.objects); sph(.8,(0,0,-.2),mat('#d58b45',.25,coat=1),sc=(1,.9,1.1)); cone(.2,.02,.4,(0,0,-1.1),mat('#a5642c',.4),rot=(math.pi,0,0)); sph(.92,(0,0,.3),mat('#7a4a28',.8),sc=(1,.95,.55)); cyl(.1,.4,(0,0,.9),mat('#7a4a28',.8),.03); sph(.16,(-.32,-.68,-.1),wht,sc=(.8,.4,1.4))
        e=bpy.data.objects.new('e',None); C.objects.link(e)
        for o in set(bpy.data.objects)-n0-{e}: o.parent=e
        e.location=(x,y,z); e.scale=(k,)*3; e.rotation_euler=(0,rot,0)
    if arg=='tho1': carrot(.12,.1,1.05,.75); [cube((.7,.1,.13),(-.9,0,.55+i*.36),wht,.05) and None for i in range(0)]
    elif arg=='tho2':
        m=mat('#ff6fa3',.12,coat=1); [sph(.62,(s*.44,0,.35),m,sc=(1,.7,1)) for s in (-1,1)]; [sph(.86-.1*i,(0,0,.05-.17*i),m,sc=(1.02,.72,.8)) for i in range(7)]
        cube((.3,.3,.95),(0,-.62,.12),wht,.08); cube((.95,.26,.3),(0,-.62,.12),wht,.08)
    elif arg=='tho3':
        carrot(-.78,.0,.62,0); carrot(.78,.0,.62,0); carrot(0,.12,.8,0,-.25); sph(1.35,(0,-.1,-1.1),mat('#8a5a3a',.9),sc=(1,.6,.5)); star(.26,.08,(-1.05,-.5,1.05),gold,.2); star(.2,.08,(1.15,-.5,1.0),gold,.2)
    elif arg=='gau1':
        c=mat('#e8873a',.35,coat=.6); sph(.98,(0,0,-.25),c,sc=(1,.8,.92)); cyl(.7,.28,(0,0,.62),mat('#c96a28',.4),.08); hm=mat('#ffc93d',.15,coat=1); sph(.66,(0,0,.78),hm,sc=(1,1,.32)); [cone(.17-.03*i,.05,.7-.15*i,(x,-.72,.32),hm,rot=(math.pi,0,0)) or sph(.13,(x,-.74,-.02+.08*i),hm) for i,x in enumerate((-.3,.18))]; cube((.9,.1,.42),(0,-.8,-.5),wht,.05)
    elif arg=='gau2':
        sph(1.15,(0,.1,0),mat('#ffc93d',.3,coat=.7),sc=(1,.3,1.08)); sph(.98,(0,-.05,0),mat('#a86f45',.6),sc=(1,.35,1.05)); [sph(.3,(s*.72,.05,.95),mat('#a86f45',.6),sc=(1,.6,1)) for s in (-1,1)]; sph(.42,(0,-.38,-.2),mat('#f0cfa0',.6),sc=(1.1,.5,.8)); sph(.15,(0,-.62,-.05),D,sc=(1.2,.6,.8)); [sph(.1,(s*.36,-.42,.28),D) for s in (-1,1)]
    elif arg=='gau3':
        pw=mat('#a86f45',.6); pp=mat('#f0cfa0',.5); sph(.72,(0,0,.1),pw,sc=(1.1,.5,.9)); sph(.4,(0,-.32,.05),pp,sc=(1.1,.4,.8))
        for i in range(4): an=.62+i*.63; x,z=math.cos(an)*1.02,.15+math.sin(an)*.98; sph(.29,(x,0,z),pw,sc=(1,.5,1)); sph(.16,(x,-.16,z),pp,sc=(1,.4,1))
        for i in range(7): an=math.pi+.2+i*.457; cone(.13,.0,.75,(math.cos(an)*1.12,.1,-.3+math.sin(an)*.85),mat('#ff9d3f',.4,emit=.4),v=12,rot=(0,math.pi/2-an,0))
    elif arg=='cao1': flame(.12,-.1,1.15)
    elif arg=='cao2':
        for i,(x,z,k,y) in enumerate(((-.78,-.52,.62,0),(.78,-.52,.62,0),(0,.62,.7,-.2))): flame(x,z,k,y); sph(.3*k,(x,y-.62*k,z-.32*k),mat('#fff3c4',.3,emit=1.2)); [sph(.06,(x+q*.13*k,y-.92*k,z-.26*k),D) for q in (-1,1)]
        [sph(.09,(math.cos(a)*1.32,.1,-.1+math.sin(a)*1.22),mat('#ffb347',.3,emit=.8)) for a in [i*.449+.2 for i in range(14)]]
    elif arg=='cao3':
        r_=blob if 'blob' in globals() else None; sph(.68,(-.42,-.1,-.5),mat('#7a4636',.7)); [sph(.17,(-.42+x,-.68,-.5+z),mat('#ffb02e',.3,emit=.8),sc=(1,.4,1)) for x,z in ((-.2,.15),(.22,-.1),(.05,.36))]
        for i,(k,c) in enumerate(((.78,'#ff4a24'),(.6,'#ff9a2e'),(.4,'#ffe27a'))): cone(k,.03,2.3-.45*i,(.25-.06*i,.25-.12*i,.3-.1*i),mat(c,.4,emit=.4),v=28,rot=(0,.68,0))
    elif arg=='soc1': nut(.3,0,1.0,.9); [cube((.8-.1*abs(i),.1,.13),(-1.05,0,i*.45),wht,.05) for i in (-1,0,1)]
    elif arg=='soc2':
        m=mat('#6b5bb8',.5,coat=.4); sph(.98,(0,0,-.05),m,sc=(1,.6,1.05)); cone(.62,.03,1.0,(.1,0,.85),m,rot=(0,.25,0)); sph(.62,(0,-.42,-.12),mat('#2b1b4a',.6),sc=(1.05,.5,.95)); [sph(.13,(s*.26,-.74,-.05),mat('#ffe27a',.3,emit=1.4),sc=(1,.4,1.4)) for s in (-1,1)]; [sph(r_,(x,.1,z),mat('#b9a6ff',.6)) for x,z,r_ in ((-1.05,-.75,.3),(1.05,-.8,.34),(0,-1.1,.36))]
    elif arg=='soc3': nut(0,.1,.95,.0,-.2); [cone(.13,.0,.8,(-1.1+i*.55,.3,1.0+.14*(i%2)),mat('#ffd34d',.4,emit=.4),v=12) for i in range(5)]; star(.34,.1,(.95,-.6,-.75),gold,.2); star(.28,.1,(-.95,-.6,-.6),gold,.2)
    elif arg=='sp_nhay':
        star(1.15,.32,(.28,.0,.22),gold,.5); [sph(r_,(x,.35,z),mat('#b79bff',.5),sc=(1,.7,1)) for x,z,r_ in ((-.62,-.55,.42),(-1.0,-.95,.3),(-.35,-1.0,.28))]
    elif arg=='sp_keo':
        m=mat('#ff6fa3',.15,coat=1); sph(.82,(0,0,0),m); [cone(.62,.12,.75,(q*1.12,0,0),mat('#ffd0e0',.3,coat=.6),v=10,rot=(0,q*-math.pi/2,0)) for q in (-1,1)]; cube((.24,.24,.86),(0,-.74,0),wht,.07); cube((.86,.2,.24),(0,-.74,0),wht,.07)
    elif arg=='sp_gio':
        for i in range(5): tor(1.05-.19*i,.16-.012*i,(.1*math.sin(i*1.9),0,.95-.47*i),mat(('#8fe3ff','#e8fbff')[i%2],.25,coat=.8)).scale=(1,.55,1)
    elif arg=='sp_bong':
        sph(1.02,(0,0,.05),mat('#6fd3ff',.12,coat=1)); tor(1.08,.09,(0,-.1,.05),wht).rotation_euler=(math.pi/2,0,0); sph(.2,(-.42,-.92,.52),wht,sc=(1.2,.35,.75)); sph(.09,(-.62,-.86,.2),wht); [sph(r_,(x,-.3,z),mat('#b8ecff',.12,coat=1)) for x,z,r_ in ((1.05,-.85,.26),(-1.05,-.8,.2))]
    elif arg=='sp_ot':
        flame(.05,-.05,1.0,.75); m=mat('#e8242f',.12,coat=1); [sph(.42*(1-(i/44)**2.2)+.03,(-.62+1.5*i/44,-.62,.55-.35*i/44-.75*(i/44)**2),m) for i in range(45)]; cone(.4,.1,.3,(-.7,-.55,.98),mat('#4fb65c',.5),v=10,rot=(0,-.3,0)); cyl(.08,.36,(-.82,-.55,1.22),mat('#3f9a4c',.5),.02)
    elif arg=='sp_ngu':
        m=mat('#ffd76a',.3,coat=.6); [sph(.12+.32*math.sin(math.pi*i/72),(-.05+math.cos(1.05+i*.0583)*.95,0,-.05+math.sin(1.05+i*.0583)*.95),m,sc=(1,.7,1)) for i in range(73)]
        for x,z,k in ((.35,-.1,.75),(1.0,.72,.5)): b=mat('#b79bff',.3,coat=.5); cube((k,.16,k*.24),(x,-.2,z+k*.42),b,.04); cube((k,.16,k*.24),(x,-.2,z-k*.42),b,.04); cube((k*1.02,.16,k*.24),(x,-.2,z),b,.04).rotation_euler=(0,-.75,0)
    elif arg=='ru_ba': star(.72,.3,(0,-.2,.55),mat('#ff5a6e',.25,coat=.7),.5); star(.72,.3,(-.66,0,-.52),mat('#ff8f4a',.25,coat=.7),.5); star(.72,.3,(.66,0,-.52),gold,.5)
    elif arg=='ru_sao':
        b=mat('#5fb4ff',.3,coat=.7,emit=.3); [cone(.52-.13*i,.02,2.3-.4*i,(.35-.07*i,.2-.16*i,.38-.09*i),mat(('#3f7fe0','#6fc4ff','#d6f4ff')[i],.35,emit=.35),v=24,rot=(0,.74,0)) for i in range(3)]; star(.78,.34,(-.45,-.5,-.45),gold,.5)
    elif arg=='ru_hang':
        cyl(.92,.46,(0,0,-.62),gold,.07); [cone(.3,.03,1.05,(math.sin(q)*.82,-math.cos(q)*.5,.08),gold,v=16) or sph(.17,(math.sin(q)*.82,-math.cos(q)*.5,.66),mat('#ff4a5e',.12,coat=1)) for q in (-1.25,0,1.25)]; [cone(.26,.03,.8,(q,.35,-.02),gold,v=16) for q in (-.42,.42)]; [sph(r_,(x,-.86 if x==0 else -.68,-.62),mat(c,.12,coat=1),sc=(1,.5,1)) for x,r_,c in ((0,.2,'#ff4a5e'),(-.5,.14,'#5fb4ff'),(.5,.14,'#5fb4ff'))]
    elif arg=='ru_re':
        nut(0,-.42,.82); lf=mat('#5cc46a',.4,coat=.4); cyl(.08,.6,(0,0,.72),mat('#4a9a55',.5),.02); [sph(.44,(q*.42,-.05,1.0),lf,sc=(1.1,.35,.6)).__class__ for q in (-1,1)]
    elif arg=='ru_tt':
        w=wht; [sph(.42-.07*i,(q*(.78+.2*i),.2,.38-.36*i),w,sc=(1.25,.4,.62)) for q in (-1,1) for i in range(3)]; m=mat('#ff6fa3',.12,coat=1); [sph(.46,(q*.33,-.1,.18),m,sc=(1,.7,1)) for q in (-1,1)]; [sph(.63-.075*i,(0,-.1,-.05-.13*i),m,sc=(1.02,.72,.8)) for i in range(7)]; tor(.5,.09,(0,-.05,1.05),gold).scale=(1,.6,1)
    elif arg=='ru_may':
        [sph(r_,(x,y,z),wht,sc=(1,.7,.95)) for x,y,z,r_ in ((-.35,0,.1,.62),(.35,-.05,.28,.72),(.95,.05,-.05,.46),(-.88,.05,-.12,.42),(.1,-.1,-.2,.6))]; [cube((l,.14,.15),(x,-.2,z),mat('#6fd3ff',.3,coat=.6),.06) for l,x,z in ((1.3,-.5,-.78),(.95,.45,-1.08),(.6,-.95,-1.12))]
    elif arg=='heo1': star(1.45,.3,(.1,.4,0),gold,.55); snout(0,0,1.25,-.1)
    elif arg=='heo2':
        o=sph(1.2,(0,0,.12),mat('#a5714a',.45,coat=.6),sc=(1,.35,1.05)); o=sph(.98,(0,-.18,.14),mat('#c98f5c',.45,coat=.6),sc=(1,.3,1.05)); snout(0,.15,.8,-.5)
        for x,z in ((-1,-.9),(1.05,-.8),(.1,-1.25)): sph(.24,(x,0,z),mat('#a5714a',.4,coat=.6))
    elif arg=='heo3':
        sph(.95,(-.2,0,-.25),pk); [cone(.32,.05,.55,(-.2+s*.6,0,.62),pd,rot=(0,s*.4,0)) for s in (-1,1)]; snout(-.2,-.3,.72,-.85); [sph(.11,(-.2+s*.42,-.86,.1),D) for s in (-1,1)]
        for i in range(5): o=cone(.14,.0,1.0,(-.9+i*.55,.6,1.0+.12*(i%2)),mat('#ff9d3f',.4,emit=.5),v=16)
    elif arg=='meo1': fish(0,0,1.0,.5)
    elif arg=='meo2':
        pw=mat('#8a7bd8',.6); pp=mat('#ffb3c7',.5); sph(.72,(.3,0,-.25),pw,sc=(1.1,.5,.9)); sph(.42,(.3,-.3,-.25),pp,sc=(1.1,.4,.8))
        for i in range(4): an=.5+i*.72; x,z=.3+math.cos(an)*1.02,-.2+math.sin(an)*1.0; sph(.3,(x,0,z),pw,sc=(1,.5,1)); sph(.17,(x,-.16,z),pp,sc=(1,.4,1))
        for i in range(3): cube((.85,.1,.13),(-1.15,0,-.6+i*.42),wht,.05)
    elif arg=='meo3': fish(-.55,.35,.62,1.2); fish(.6,.6,.55,1.2,'#ff8fbd'); fish(.2,-.6,.7,1.2,'#ffd34d')
    elif arg=='kiem':
        for i in range(6): cyl(.21,.31,(-.55+i*.23,0,-.75+i*.255),mat(('#ff5a7a','#fff6ea')[i%2],.3,coat=1),.03,rot=(0,.72,0))
        curve([(.66,0,.6),(.95,0,.92),(.8,0,1.2),(.42,0,1.1)],.17,mat('#ff5a7a',.3,coat=1)); cube((.95,.26,.22),(-.72,0,-.92),gold,.08).rotation_euler=(0,-.85,0); cyl(.13,.5,(-.98,0,-1.2),mat('#a56d42',.6),.03,rot=(0,.72,0))
    elif arg=='gang':
        y=mat('#ffc93d',.5,sheen=.4); k=mat('#4a2f2a',.5); sph(.82,(0,0,.1),y,sc=(1,.6,1)); sph(.36,(-.85,-.1,.05),y,sc=(.8,.8,1.2)); cyl(.62,.4,(0,0,-.85),mat('#fff6ea',.6),.08); [cyl(.835-.05*abs(i),.13,(0,0,.1+i*.38),k,.02).__setattr__('scale',(1,.61,1)) for i in (-1,0,1)]
        [sph(.42,(s*.5,.35,.95),mat('#dff3ff',.15,coat=1),sc=(.75,.25,1)) for s in (-1,1)]
    elif arg=='dien':
        def bolt(x,z,k,rot,m,y): 
            c=bpy.data.curves.new('b','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.13*k; c.bevel_depth=.05*k; c.bevel_resolution=3; q=c.splines.new('POLY'); pts=[(.25,1.2),(-.55,-.12),(-.08,-.12),(-.3,-1.2),(.6,.28),(.12,.28),(.5,1.2)]; q.points.add(len(pts)-1); q.use_cyclic_u=True
            for a_,b_ in zip(q.points,pts): a_.co=(b_[0]*k,b_[1]*k,0,1)
            o=bpy.data.objects.new('b',c); C.objects.link(o); c.materials.append(m); o.location=(x,y,z); o.rotation_euler=(math.pi/2,rot,0)
        bl=mat('#8fdcff',.15,coat=1,metal=.2); cone(.36,.02,1.75,(.32,0,.5),bl,v=4,rot=(0,.62,0)); cube((1.0,.3,.2),(-.3,0,-.36),gold,.07,rot=(0,.62,0)); cyl(.15,.75,(-.6,0,-.75),mat('#6a4fc0',.5),.04,rot=(0,.62,0)); sph(.2,(-.84,0,-1.08),gold); bolt(.42,.22,.95,.12,mat('#ffe04a',.3,emit=.9),-.5)
    elif arg=='lua':
        for x,z,k_,y_ in ((-.78,.25,.62,.3),(.78,.25,.62,.3),(0,.5,.85,.45)): flame(x,z,k_,y_)
        r_=mat('#e2462c',.3,coat=.8,metal=.2); sph(.82,(0,0,-.2),r_,sc=(1,.6,1.05)); [sph(.36,(q*.78,-.02,.18),gold,sc=(1.05,.8,.8)) for q in (-1,1)]; cyl(.6,.2,(0,0,-1.0),gold,.06).scale=(1,.7,1); heart(.62,(0,-.55,-.18),mat('#ffd34d',.2,emit=.7))
    elif arg=='nanh':
        w=mat('#fffaf0',.25,coat=1); [cone(.36,.03,1.25,(s*.52,0,-.2),w,rot=(math.pi,0,0)) for s in (-1,1)]; sph(.62,(-.5,0,.62),w,sc=(.8,.6,.75)); sph(.62,(.5,0,.62),w,sc=(.8,.6,.75)); sph(.5,(0,0,.6),w,sc=(1,.6,.7)); sph(.95,(0,.1,1.0),mat('#ff7d9c',.4,coat=.6),sc=(1.15,.5,.42)); sph(.17,(.52,-.05,-1.12),mat('#ff3558',.2,coat=1),sc=(1,1,1.3))
    elif arg=='ot':
        m=mat('#ff3b30',.2,coat=1); [sph(.52*(1-(i/40)**1.5)+.03,(-.5+i*.037,0,.5-i*.036-.0004*i*i),m) for i in range(40)]; cone(.4,.14,.35,(-.72,0,.98),mat('#3fae58',.5),rot=(0,-.4,0)); curve([(-.78,0,1.1),(-.9,0,1.35),(-.7,0,1.5)],.09,mat('#3fae58',.5))
    elif arg=='gay':
        cyl(.11,1.8,(-.35,0,-.55),mat('#8a6fd8',.4,coat=.6),.03,rot=(0,.6,0)); star(.85,.34,(.35,-.1,.5),gold,.4); [sph(r,(x,.1,z),mat('#8fe3ff',.2,emit=.6)) for x,z,r in ((-.75,.9,.16),(-1.0,.4,.11),(-.4,1.2,.1),(1.1,-.5,.12))]
    elif arg=='sach':
        cube((1.7,.5,1.95),(0,0,0),mat('#7a55d6',.4,coat=.5),.1); cube((1.6,.4,1.8),(.1,.02,0),mat('#fff3dc',.7),.03); cube((.26,.56,1.97),(-.78,0,0),mat('#5b3ab0',.4),.08); star(.5,.14,(.1,-.3,.15),gold,.2); cube((.2,.1,.6),(.45,-.2,-1.05),mat('#ff6f8f',.5),.03)
    elif arg=='giap':
        c=mat('#d99a55',.7); d=mat('#5a3322',.5); sph(1,(0,0,-.05),c,sc=(1,.42,1.05)); [sph(.42,(s*.85,0,.68),c,sc=(1,.7,.8)) for s in (-1,1)]; [sph(.15,(x,-.4,z),d,sc=(1,.5,1)) for x,z in ((-.4,.35),(.35,.5),(0,-.05),(.5,-.25),(-.45,-.4),(.1,-.62))]; tor(.3,.09,(0,-.02,.98),mat('#fff6ea',.5))
    elif arg=='tim':
        m=mat('#ff4f86',.12,coat=1,sss=.2); [sph(.62,(s*.44,0,.35),m,sc=(1,.7,1)) for s in (-1,1)]; [sph(.86-.1*i,(0,0,.05-.17*i),m,sc=(1.02,.72,.8)) for i in range(7)]; sph(.16,(-.5,-.42,.62),mat('#ffffff',.2),sc=(1.3,.5,.8))
    elif arg=='rua':
        g=mat('#3fae6a',.35,coat=.6); sph(1.1,(0,0,0),mat('#a5714a',.5),sc=(1,.35,1.08)); sph(.98,(0,-.14,0),g,sc=(1,.42,1.06)); l=mat('#7fdc8a',.35,coat=.6)
        for x,z in ((0,0),(.56,.32),(-.56,.32),(.56,-.32),(-.56,-.32),(0,.66),(0,-.66)): cyl(.27,.12,(x,-.5+.32*(x*x+z*z),z),l,.04,rot=(math.pi/2,0,0),v=6)
    elif arg=='giay':
        p=mat('#ffb3cb',.55,sheen=.4); w=mat('#fffaf5',.6); sph(.62,(-.45,0,-.15),p,sc=(.9,.8,1.2)); sph(.72,(.3,0,-.6),p,sc=(1.25,.8,.72)); cube((2.0,.95,.25),(.02,0,-1.08),w,.1); cyl(.58,.3,(-.45,0,.5),w,.1)
        [sph(.24,(-.55+i*.42,.12*i,.98),w,sc=(.75,.45,1.75)) for i in (0,1)]; [sph(.13,(-.55+i*.42,-.1+.12*i,.98),mat('#ff86a8',.5),sc=(.75,.4,2.2)) for i in (0,1)]; sph(.1,(.75,-.52,-.42),D); sph(.12,(1.12,-.2,-.5),mat('#ff86a8',.5))
    elif arg=='xu':
        o=cyl(1.12,.34,(0,0,0),gold,.1,rot=(math.pi/2,0,0)); tor(.92,.09,(0,-.18,0),mat('#f0a92e',.3,coat=.6)).rotation_euler=(math.pi/2,0,0); snout(0,0,.72,-.22)
    elif arg=='shop':
        cube((1.7,.8,1.5),(0,0,-.4),mat('#ff7fa3',.5),.18); tor(.42,.09,(0,0,.42),mat('#fff6ea',.5)).rotation_euler=(math.pi/2,0,0); star(.5,.14,(0,-.48,-.4),gold,.2)
    elif arg=='vit1':
        m=mat('#5fb4ff',.25,coat=.8); cone(.34,.02,1.0,(.62,-.1,.62),gold,rot=(0,.785,0)); cyl(.34,1.1,(-.08,-.1,-.08),m,.05,rot=(0,.785,0)); [cube((.9-.25*i,.1,.13),(-.95+.1*i,.1,-.2-.42*i),wht,.05).__setattr__('rotation_euler',(0,-.785,0)) for i in range(3)]; tor(.34,.06,(.28,-.1,.28),gold).rotation_euler=(0,.785,0)
    elif arg=='vit2':
        s_=mat('#fff4dc',.35,coat=.6); g=mat('#d9dfe8',.25,metal=.7); tor(1.12,.13,(0,.1,-.72),g).scale=(1,.55,1)
        [cone(.2,.0,.72,(math.cos(a)*1.02,.1-math.sin(a)*.5,-.38),s_,v=10,rot=(math.sin(a)*.25,math.cos(a)*-.35,0)) for a in [i*.628 for i in range(10)]]
        sph(.62,(0,-.05,.02),mat('#ffd34d',.2,coat=1),sc=(.88,.85,1.15)); star(.24,.08,(0,-.6,.05),mat('#fff6ea',.3),.2); [cube((.12,.1,.5),(q*.62,.1,1.02-.12*abs(q)),mat('#ff7a3d',.4,emit=.5),.04).__setattr__('rotation_euler',(0,q*.5,0)) for q in (-1,0,1)]
    elif arg=='vit3':
        sph(.92,(.1,-.1,-.1),gold,sc=(.86,.8,1.12)); [cone(.16,.0,.75,(.1+math.cos(a)*1.2,.35,-.1+math.sin(a)*1.25),mat('#ff7a3d',.4,emit=.5),v=12,rot=(0,math.pi/2-a,0)) for a in [i*.785 for i in range(8)]]; star(.36,.1,(.1,-.92,-.1),mat('#fff6ea',.3),.2)
    elif arg=='coc1':
        t_=mat('#ff7f9a',.2,coat=1); curve([(-1.0,0,-.7),(-.4,0,-.1),(.1,0,-.25),(.6,0,.4)],.2,t_); sph(.44,(.78,-.05,.62),t_); g_=mat('#63c451',.4,coat=.5); sph(.62,(-1.0,.1,-.85),g_,sc=(1.1,.7,.8)); [sph(.2,(-1.3+q*.55,-.2,-.3),wht) or sph(.1,(-1.27+q*.55,-.4,-.28),D) for q in (0,1)]
    elif arg=='coc2':
        g_=mat('#63c451',.35,coat=.7); sph(1.12,(0,0,-.2),g_,sc=(1.05,.75,.92)); sph(.86,(0,-.42,-.32),mat('#e9f7b8',.35,coat=.6),sc=(1.05,.6,.86)); [sph(.3,(q*.52,-.1,.78),g_) or sph(.21,(q*.52,-.3,.82),wht) or sph(.12,(q*.52,-.48,.84),D) for q in (-1,1)]; [sph(.17,(q*.72,-.72,.12),mat('#ff9db4',.6),sc=(1.2,.4,.8)) for q in (-1,1)]; curve([(-.2,-.93,.14),(0,-.96,.2),(.2,-.93,.14)],.045,D)
        [cone(.1,.0,.42,(math.cos(a)*1.42,.2,-.15+math.sin(a)*1.25),wht,v=10,rot=(0,math.pi/2-a,0)) for a in (.1,.65,2.5,3.04,3.6,5.8)]
    elif arg=='coc3':
        g_=mat('#63c451',.4,coat=.5); sph(.8,(-.45,0,-.15),g_,sc=(1,.7,.9)); [sph(.24,(-.75+q*.6,-.1,.6),g_) or sph(.16,(-.75+q*.6,-.3,.62),wht) or sph(.08,(-.75+q*.6,-.44,.64),D) for q in (0,1)]; sph(.42,(-.3,-.5,-.25),mat('#b8434f',.5),sc=(1,.4,.9)); [curve([(.45+.38*i+math.cos(a)*(.3+.18*i)-.3,-.1,-.2+math.sin(a)*(.45+.3*i)) for a in (-.9,-.45,0,.45,.9)],.085,gold) for i in range(3)]
    elif arg=='nhim1':
        b_=mat('#8c6549',.5,coat=.3); [cone(.2,.01,1.5,(-.35+math.cos(a)*.75,0,-.55+math.sin(a)*.75),b_,v=14,rot=(0,math.pi/2-a,0)) or cone(.09,.0,.5,(-.35+math.cos(a)*1.32,-.03,-.55+math.sin(a)*1.32),wht,v=12,rot=(0,math.pi/2-a,0)) for a in (.02,.4,.785,1.17,1.55)]; sph(.4,(-.5,-.05,-.7),mat('#f7dfbd',.6))
    elif arg=='nhim2':
        b_=mat('#7a5640',.6); sph(.7,(0,0,0),b_); [cone(.2,.0,.62,(math.cos(a)*.9,.05,math.sin(a)*.9),mat(('#5b3f33','#a5795a')[i%2],.5),v=12,rot=(.0,math.pi/2-a,0)) for i,a in enumerate([k*.571 for k in range(11)])]; sph(.42,(.1,-.42,-.02),mat('#f7dfbd',.6),sc=(1,.6,.9)); sph(.09,(.32,-.68,-.05),D); [cube((.28,.06,.08),(.02+q*.34,-.68,.1),D,.02) for q in (0,1)]
    elif arg=='nhim3':
        sph(1.3,(0,0,-1.05),mat('#8a5a3a',.9),sc=(1,.6,.4)); [cone(r_,.0,h_,(x,y,-.85+h_*.5),mat(c_,.4,coat=.4),v=14,rot=(0,x*.28,0)) for x,y,h_,r_,c_ in ((-.85,.0,1.3,.24,'#a5795a'),(-.42,.1,1.8,.26,'#c98f5c'),(.05,-.1,2.15,.3,'#e8b47a'),(.5,.1,1.75,.26,'#c98f5c'),(.92,0,1.25,.24,'#a5795a'))]
    elif arg=='cut1':
        w_=mat('#f2fbff',.6); sph(.85,(.25,0,.15),w_); [sph(.2,(.25+x,-.62,.15+z),mat('#bfe6ff',.5),sc=(1,.4,1)) for x,z in ((-.3,.25),(.3,-.1),(-.1,-.4))]; [cube((.85-.15*i,.1,.14),(-1.0+.05*i,0,.45-i*.45),mat('#7fd8ff',.3,emit=.3),.05) for i in range(3)]
    elif arg=='cut2':
        i_=mat('#8fdcff',.1,coat=1,emit=.1); j_=mat('#d5f3ff',.1,coat=1,emit=.15)
        for x,h_,k_,m_,y_ in ((-1.02,1.35,.4,i_,.1),(-.52,1.95,.42,j_,-.05),(0,2.35,.46,i_,-.15),(.54,1.9,.42,j_,-.05),(1.04,1.3,.4,i_,.1)): cyl(k_,h_*.7,(x,y_,-1.0+h_*.35),m_,.05,v=6); cone(k_,.02,h_*.34,(x,y_,-1.0+h_*.87),m_,v=6)
        sph(1.3,(0,0,-1.1),mat('#f2fbff',.6),sc=(1.05,.5,.25)); star(.2,.05,(-.85,-.6,.75),wht,.2); star(.16,.05,(.95,-.6,.6),wht,.2)
    elif arg=='cut3':
        i_=mat('#bfeaff',.15,coat=1,emit=.35); 
        for k_ in range(6):
            a=k_*math.pi/3; u=(math.sin(a),math.cos(a)); cyl(.1,1.15,(u[0]*.6,0,u[1]*.6),i_,.03,rot=(0,a,0))
            for q in (-1,1): b_=a+q*.8; cyl(.075,.45,(u[0]*.78+math.sin(b_)*.2,0,u[1]*.78+math.cos(b_)*.2),i_,.02,rot=(0,b_,0))
        cyl(.3,.24,(0,0,0),mat('#7fd8ff',.2,emit=.4),.04,rot=(math.pi/2,0,0),v=6)
    elif arg=='bua':
        cyl(.13,1.9,(-.25,0,-.35),mat('#a5713f',.6),.04,rot=(0,.72,0)); n_=mat('#c07a3c',.35,coat=.6); cyl(.52,1.35,(.42,0,.42),n_,.12,rot=(0,.72+math.pi/2,0)); [tor(.53,.08,(.42+q*.33,0,.42-q*.29),gold).__setattr__('rotation_euler',(0,.72+math.pi/2,0)) for q in (-1,1)]; [cone(.12,.0,.45,(x,.1,z),mat('#ffd34d',.4,emit=.5),v=8,rot=(0,r_,0)) for x,z,r_ in ((1.15,.95,.8),(1.3,.35,1.5),(.6,1.3,.1))]
    elif arg=='kem':
        cone(.03,.58,1.3,(0,0,-.72),mat('#e8b068',.6),v=26); [curve([(-.45+.2*i,-.3,-.15-.1*i),(-.1+.16*i,-.42,-.6-.05*i)],.03,mat('#b87f3c',.6)) for i in range(3)]; i_=mat('#8fe3ff',.3,coat=.8); [sph(r_,(x,0,z),c_) for x,z,r_,c_ in ((-.32,.22,.5,i_),(.34,.22,.5,mat('#f2fbff',.5)),(0,.78,.5,mat('#b9a6ff',.35,coat=.6)))]; [cone(.15,.0,.6,(x,-.05,z),mat('#d6f6ff',.1,coat=1,emit=.3),v=6,rot=(0,r_,0)) for x,z,r_ in ((-.35,1.25,-.4),(.05,1.45,0),(.42,1.2,.45))]
    elif arg=='tieu':
        cyl(.52,1.25,(0,0,-.35),mat('#ff6f5e',.3,coat=.7),.14); cyl(.54,.32,(0,0,.42),mat('#d9dfe8',.25,metal=.6),.1); sph(.5,(0,0,.6),mat('#d9dfe8',.25,metal=.6),sc=(1,1,.6)); [sph(.07,(x,-.38,z),D) for x,z in ((0,.82),(-.2,.72),(.2,.72))]; cube((.62,.1,.62),(0,-.5,-.4),wht,.08); star(.24,.08,(0,-.58,-.4),mat('#3a2438',.5),.2); [sph(.1,(x,-.1,z),mat('#4a3a44',.8)) for x,z in ((-.8,.9),(.85,1.0),(-.95,.3),(.95,.35),(-.45,1.3),(.4,1.35))]
    elif arg=='atk':
        cube((.36,.12,1.9),(0,0,.35),mat('#e6f0ff',.2,metal=.4),.06).rotation_euler=(0,.7,0); cube((.95,.24,.24),(-.55,0,-.42),gold,.08).rotation_euler=(0,.7,0); cube((.24,.22,.6),(-.85,0,-.75),mat('#a56d42',.6),.08).rotation_euler=(0,.7,0)
    elif arg=='home':
        cube((1.6,1,1.15),(0,0,-.45),wht,.1); o=cone(1.45,.05,1.05,(0,0,.62),mat('#ff6f8f',.5),v=4); o.rotation_euler=(0,0,math.pi/4); cube((.45,.2,.7),(0,-.5,-.65),mat('#a56d42',.6),.06)
    area((-3,-5,5),(0,0,0),3,300,'#fff6e6'); area((4,-4,1),(0,0,0),3,90,'#ffd9e6'); cam((0,-9,.5),(0,0,0),68,(200,200))
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = out
bpy.ops.render.render(write_still=True)
