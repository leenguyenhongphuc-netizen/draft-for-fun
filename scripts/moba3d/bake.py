# Dựng sân 3D thật cho Đấu Trường Pum (ánh sáng nướng sẵn vào màu đỉnh nên máy yếu vẫn chạy nhẹ)
#   python bake.py map <out.png> <scale%> <samples>      (MB=strip | outer)  -> ảnh nền nhìn thẳng từ trên, có bóng cây
#   python bake.py models <out.bin> 100 <samples>                            -> mọi mô hình + vị trí cây đá
import os, sys, json, struct
HERE = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(HERE, 'moba.py')).read()
exec(_s[:_s.index("k, _, arg = what.partition(':')")].replace('__file__', repr(os.path.join(HERE, 'moba.py'))))
exec(open(os.path.join(HERE, 'fast.py')).read())
import numpy as np
from mathutils import noise, Matrix, Vector
arg = ''
MODE = os.environ.get('MB', 'strip')
def sunlight():
    world('#a9c4ff', .62); sun((math.radians(40), math.radians(8), math.radians(52)), 3.6, '#ffe7bd', .08); sun((math.radians(-55), 0, math.radians(52)), .5, '#9db7ff', .5)

# ---------- Mẫu cây đá ----------
def blob(r, loc, col, amp=.16, seg=16, sc=(1,1,1), seed=0, freq=1.7):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6,int(seg*.7)), radius=1)
    for v in bm.verts:
        n = noise.noise(v.co*freq+Vector((seed*7.3, seed*3.1, seed))); v.co = v.co*(1+amp*2*n); v.co = Vector((v.co.x*r*sc[0], v.co.y*r*sc[1], v.co.z*r*sc[2]))+Vector(loc)
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.shade_smooth(); o = bpy.data.objects.new('b', me); C.objects.link(o); me.materials.append(mat(col, .9)); return o
def m_tree(cols, s=0):
    cone(.3,.17,1.5,(0,0,.7),mat('#7a4c33',.9),v=9)
    for i,(x,y,z,r) in enumerate(((0,0,2.35,1.02),(-.72,.2,1.75,.72),(.72,-.1,1.8,.74),(.05,-.68,1.6,.66),(.1,.66,1.7,.68),(-.15,-.1,3.05,.66))): blob(r,(x,y,z),cols[i%len(cols)],.17,14,seed=i+s*9)
def m_pine():
    cone(.24,.15,1.0,(0,0,.45),mat('#7a4c33',.9),v=8)
    for q in range(4): cone((1.12-.24*q),.12 if q<3 else .02,1.05,(0,0,1.15+.66*q),mat(('#1f7a63','#26896c','#2f9a78','#3bab86')[q],.9),v=14)
def m_rock(s):
    for i,(x,y,z,r) in enumerate((((0,0,.55,.95),(.85,.2,.3,.6),(-.7,-.25,.25,.5)),((0,0,.9,.85),(.6,-.2,.35,.62),(-.5,.3,.4,.55)))[s]):
        o = blob(r,(x,y,z),('#aaa4c4','#b9b3cf','#9a94b6')[i],.2,9,(1,1,1.1 if s==0 else 1.5),seed=i+s*5+2,freq=1.1); o.data.shade_flat()
    blob(.5,(.1,0,1.35 if s==0 else 2.0),'#69b96a',.1,10,(1.1,1,.28),seed=4)
def m_bush():
    for i,(x,y,r) in enumerate(((0,0,.7),(-.68,.1,.52),(.66,-.05,.55),(.1,-.42,.46))): blob(r,(x,y,r*.6),('#3f9f5b','#4fb166','#5bbd6d')[i%3],.17,12,seed=i+30)
def m_mush():
    cone(.2,.15,.62,(0,0,.3),mat('#fff0dc',.7),v=10); o=sph(.6,(0,0,.62),mat('#ff6b7d',.5),sc=(1,1,.7),seg=16)
    for i in range(6): an=i*1.05; sph(.1,(math.cos(an)*.38,math.sin(an)*.38,.93),mat('#ffffff',.7),sc=(1,1,.6),seg=8)
    sph(.12,(0,0,1.04),mat('#ffffff',.7),sc=(1,1,.5),seg=8)
def m_tuft():
    for i in range(5): an=i*1.256; cone(.06,.0,.5+.12*(i%2),(math.cos(an)*.12,math.sin(an)*.12,.22),mat(('#66bb55','#7fcf62')[i%2],.9),v=4,rot=(-math.sin(an)*.35,math.cos(an)*.35,0))
def m_reed():                                      # cỏ cao trong bụi nấp
    for i in range(9): an=i*.7; q=.1+.24*(i%3)/2; h=1.15+.2*(i%3); cone(.13,.0,h,(math.cos(an)*q,math.sin(an)*q,h*.46),mat(('#8fcf4a','#6fb63f','#b4de62')[i%3],.9),v=4,rot=(-math.sin(an)*.26,math.cos(an)*.26,an))
def m_lamp(t):
    a,b,c,d=TEAM[t]; cyl(.42,.3,(0,0,.15),mat('#b9adc4',.8),.06,v=8); cone(.2,.14,1.5,(0,0,1.0),mat('#cfc4d6',.8),v=8); cyl(.3,.14,(0,0,1.75),mat('#ffd06a',.4),.03,v=8)
    for i in range(4): an=i*math.pi/2+.78; cone(.05,.05,.6,(math.cos(an)*.24,math.sin(an)*.24,2.1),mat('#ffd06a',.4),v=5)
    sph(.24,(0,0,2.1),mat(b,.3,emit=2.2),seg=12); cone(.38,.03,.36,(0,0,2.55),mat(a,.5),v=8)
def m_bridge():
    for i in range(13): cube((.36,5.3,.14),(-2.31+i*.385,0,.07),mat(('#b87f4c','#a97040','#c58e5a')[i%3],.8),.04)
    for s in (-1,1):
        for x in (-2.3,0,2.3): cyl(.16,1.0,(x,s*2.75,.45),mat('#8f5a36',.8),.03,v=10); sph(.2,(x,s*2.75,1.0),mat('#ffd06a',.4),seg=12)
        cube((4.8,.13,.13),(0,s*2.75,.72),mat('#b87f4c',.8),.04)
def m_rubble():
    cyl(1.35,.35,(0,0,.17),mat('#cfc0cc',.8),.12); r=random.Random(3)
    for i in range(16): cube((r.uniform(.3,.7),)*3,(r.uniform(-1.1,1.1),r.uniform(-.9,.9),r.uniform(.3,.7)),mat(r.choice(('#e6d9dc','#cfc0cc','#b8a9bb')),.8),.07,rot=(r.random()*3,r.random()*3,r.random()*3))
def m_fruit():
    for x,y in ((-.3,0),(.32,.08)): sph(.36,(x,y,.4),mat('#ff3f62',.3),seg=16)
    curve([(-.3,0,.7),(-.18,0,1.0),(0,0,1.2)],.04,mat('#5b9a4b',.7)); curve([(.32,.08,.7),(.2,.04,1.0),(0,0,1.2)],.04,mat('#5b9a4b',.7)); sph(.3,(.24,0,1.22),mat('#5cc56a',.7),sc=(1.3,.6,.3),seg=12)
def m_fount(t):                                    # đài pha lê ở bệ hồi máu: bắn tia sét vào kẻ địch xông vào
    a,b,c,d=TEAM[t]; g=mat('#ffd06a',.35); cyl(1.0,.35,(0,0,.17),mat('#e6d9dc',.8),.08,v=16); cone(.7,.42,1.0,(0,0,.8),mat('#f3e6ec',.8),v=12); cyl(.62,.16,(0,0,1.32),g,.04,v=16)
    crystal(.52,1.9,(0,0,2.35),mat(a,.12,coat=1,emit=.6))
    for i in range(4): an=i*math.pi/2+.78; x,y=math.cos(an),math.sin(an); cone(.12,.02,.95,(x*.62,y*.62,1.75),g,v=6,rot=(-y*.3,x*.3,0)); sph(.13,(x*.78,y*.78,2.25),mat(b,.3,emit=1.6),seg=10)
def m_icew():                                      # một khối của tường băng (Cụt Tuyết)
    a=mat('#8fdcff',.15,coat=1,emit=.12); b=mat('#d9f5ff',.15,coat=1,emit=.2)
    for x,y,h,r,m,ry in ((0,0,2.5,.52,a,.05),(-.5,.18,1.7,.36,b,-.16),(.52,.1,1.9,.38,b,.18),(.12,-.42,1.25,.34,a,.1),(-.3,-.35,.9,.28,b,-.2)): cone(r,r*.82,h*.7,(x,y,h*.35),m,v=6,rot=(0,ry*.6,.3)); cone(r*.82,.02,h*.36,(x+ry*h*.42,y,h*.87),m,v=6,rot=(0,ry*.6,.3))
    blob(.75,(0,0,.08),'#f4fbff',.12,12,(1.1,.95,.34),seed=3)
def m_nest():                                      # ổ trứng làm bẫy (Vịt Xạ Thủ)
    for i in range(12): a=i*math.pi/6; o=cone(.13,.04,.85,(math.cos(a)*.62,math.sin(a)*.62,.16),mat(('#c99a5a','#a97a42','#e0b877')[i%3],.9),v=6,rot=(math.pi/2-.25,0,a+.35))
    blob(.62,(0,0,.1),'#8f6536',.08,12,(1,1,.25),seed=5)
    for x,y,k,c in ((-.24,.08,.31,'#fff3d6'),(.27,.1,.29,'#ffe08a'),(0,-.24,.33,'#ffd34d')): sph(k,(x,y,.36),mat(c,.3),sc=(.85,.85,1.15),seg=14)
    for i in range(8): a=i*math.pi/4+.2; cone(.09,.0,.42,(math.cos(a)*.92,math.sin(a)*.92,.2),mat('#dfe6f0',.4),v=6,rot=(-math.sin(a)*.5,math.cos(a)*.5,0))
STATIC = {'icew':m_icew,'nest':m_nest,'treeA':lambda:m_tree(('#2f8f5b','#3aa066','#279060','#4bb170')),'treeB':lambda:m_tree(('#4c9f45','#5fb350','#73c25b','#499a48'),2),'treeP':lambda:m_tree(('#f27fab','#ff9cc2','#e96c9d','#ffb2cf'),4),'pine':m_pine,'rock0':lambda:m_rock(0),'rock1':lambda:m_rock(1),'bush':m_bush,'mush':m_mush,'tuft':m_tuft,'reed':m_reed,
  'lamp_b':lambda:m_lamp('b'),'lamp_r':lambda:m_lamp('r'),'bridge':m_bridge,'rubble':m_rubble,'fruit':m_fruit,'fount_b':lambda:m_fount('b'),'fount_r':lambda:m_fount('r'),'tower_b':lambda:tower('b'),'tower_r':lambda:tower('r'),'nexus_b':lambda:nexus('b'),'nexus_r':lambda:nexus('r'),
  'lamp_y':lambda:m_lamp('y'),'fount_y':lambda:m_fount('y'),'tower_y':lambda:tower('y'),'nexus_y':lambda:nexus('y')}
exec(open(os.path.join(HERE,'ffa.py')).read())
YM = MODE[0]=='y'                                     # MB=y | yo: sân chữ Y của trận 1v1v1

# ---------- Vị trí (toạ độ game: x dọc đường, z ngang) ----------
def river(z): return .9*math.sin(z*.42)
BUSH = [(x,z) for x in (-17.5,-7,7,17.5) for z in (-6.9,6.9)]   # giống BUSHES trong public/game/moba.js
CAMP = [(-12.25,-1,'nam'),(-12.25,1,'cua'),(12.25,1,'nam'),(12.25,-1,'cua')]   # ô rừng khoét vào vách, giống CAMPS và zMax trong public/game/moba.js
def pocket(x,z,m=0): return any(z*s>8.4-m and ((x-cx)/(3.6+m))**2+(max(0,z*s-8.4)/(3.0+m))**2<1 for cx,s,_ in CAMP)
def layout():
    R = random.Random(23); L = {k: [] for k in STATIC}; put = lambda k,x,z,s: L[k].append([round(x,2),round(z,2),round(s,2),round(R.uniform(0,6.28),2)])
    for side in (-1,1):
        x=-47
        while x<47:                                   # vách đá và bụi sát mép sân
            z=side*R.uniform(9.7,10.6)
            if abs(x-river(z))>2.7:
                k=R.random(); s=R.uniform(.85,1.2)
                if k<.42: put(R.choice(('rock0','rock1')),x,z+side*.2,s)
                elif k<.88: put('bush',x,z-side*.2,s*1.1)
                else: put('mush',x,z-side*.3,s*1.1)
            x+=R.uniform(1.25,1.9)
        for row,(a,b,step) in enumerate(((12.4,13.4,2.3),(14.6,16.2,2.4),(17.4,19.4,2.7),(20.6,23,3.1),(24.2,26.5,3.6))):
            x=-53+R.random()
            while x<53:
                z=side*R.uniform(a,b)
                if abs(x-river(z))>3.0: put(R.choices(('treeA','treeB','treeP','pine'),(4,3,1.5 if row<3 else .5,2.6))[0],x,z,R.uniform(.95,1.3)+row*.09)
                x+=step*R.uniform(.75,1.25)
    for e in (-1,1):                                  # rừng sau lưng hai căn cứ
        for i in range(34): x=e*R.uniform(43.5,55); z=R.uniform(-10,10); put(R.choice(('treeA','treeB','pine','treeP')),x,z,R.uniform(1,1.4))
        for i in range(9): put('rock0' if i%2 else 'bush',e*R.uniform(41.6,42.6),-9+i*2.25,R.uniform(1,1.3))
    for i in range(520):
        x=R.uniform(-40,40); z=R.choice((-1,1))*R.uniform(2.9,9.3)
        if abs(x-river(z))<2.4 or abs(x)>24.5: continue
        put('tuft',x,z,R.uniform(.6,1.15))
    for t,s in (('b',-1),('r',1)):
        for x in (6,14,18,25): 
            for z in (-3.35,3.35): put('lamp_'+t,s*x,z,.92)
    for bx,bz in BUSH:                                # mỗi bụi: cỏ mọc kín một khoảng bầu dục
        for i in range(30):
            a=i*2.4; q=math.sqrt((i+.5)/30); put('reed',bx+math.cos(a)*q*2.2,bz+math.sin(a)*q*1.3,R.uniform(.85,1.15))
    for k in L: L[k]=[q for q in L[k] if not pocket(q[0],q[1],{'rock':.9,'bush':.9,'mush':.7,'tree':2.7,'pine':2.7,'tuft':-.5}.get(k[:4],0))]
    for cx,s,kd in CAMP:                              # vách quây quanh ô rừng
        for i in range(11):
            a=.22+(math.pi-.44)*i/10; put(('rock0','bush','rock1')[i%3],cx+math.cos(a)*4.75,s*(8.4+math.sin(a)*4.1),R.uniform(.85,1.1))
        for i in range(5): a=.6+i*.5; put('mush' if kd=='nam' else 'tuft',cx+math.cos(a)*3.6,s*(8.4+math.sin(a)*3.0),R.uniform(.6,.9) if kd=='nam' else 1.3)
    L['bridge']=[[0,0,1,0]]; return L

if what == 'map':
    R = random.Random(11); L = y_layout() if YM else layout(); sunlight()
    # đất: cỏ loang nhiều tông
    m = bpy.data.materials.new('grass'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1
    tc=nt.nodes.new('ShaderNodeTexCoord'); n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=.22; n1.inputs['Detail'].default_value=6; n1.inputs['Roughness'].default_value=.68; cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp; e.elements[0].position=.3; e.elements[0].color=lin('#2f8a4d'); e.elements[1].position=.72; e.elements[1].color=lin('#a5d95e'); q=e.elements.new(.5); q.color=lin('#5fb552')
    n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=5; n2.inputs['Detail'].default_value=8; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='OVERLAY'; mx.inputs[0].default_value=.55
    nt.links.new(tc.outputs['Object'],n1.inputs['Vector']); nt.links.new(tc.outputs['Object'],n2.inputs['Vector']); nt.links.new(n1.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],mx.inputs[6]); nt.links.new(n2.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.12; nt.links.new(n2.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    cube((150,130,.5),(0,0,-.25),m,0)
    if YM: y_ground(R)
    else:
        # đường lát đá: đất nền + gạch đá xô lệch, mép đường cỏ mọc lấn vào
        d0=mat('#c79a66',.95); d1=mat('#b58656',.95)
        for i in range(190): x=-35+70*i/189; w=2.55+.35*math.sin(i*.9)+R.uniform(-.12,.12); cyl(w,.02,(x,.1*math.sin(i*.5),.012+i*3e-5),R.choice((d0,d1)),0,v=18)
        row=0; y=-2.35; stones=[mat(c,.85) for c in ('#eadbc2','#dccab0','#cfbca6','#e3d2c4','#d6c6cf','#f1e4c9')]
        while y<2.45:
            h=R.uniform(.5,.66); x=-34.5
            while x<34.5:
                w=R.uniform(.6,1.25); edge=abs(y)>1.85
                if R.random()<(.62 if edge else .95) and not abs(x)<2.4:
                    hh=R.uniform(.09,.15); cube((round(w-.09,1),round(h-.08,2),round(hh,2)),(x+w/2,y+h/2+R.uniform(-.03,.03),.05),R.choice(stones),.05,rot=(R.uniform(-.03,.03),R.uniform(-.03,.03),R.uniform(-.05,.05)))
                x+=w
            y+=h
        # sông
        W1=mat('#2fa6dd',.35); W2=mat('#58c9ee',.35); W0=mat('#d8c691',.95)
        for i in range(150):
            y=-31+62*i/149; x=river(-y)
            cyl(2.05,.02,(x,y,.03+i*4e-5),W0,0,v=28); cyl(1.62,.02,(x,y,.045+i*4e-5),W1,0,v=28); cyl(1.0,.02,(x+.1,y,.06+i*4e-5),W2,0,v=24)
        for i in range(130): y=R.uniform(-28,28); x=river(-y)+R.uniform(-1.2,1.2); cyl(R.uniform(.12,.34),.01,(x,y,.085+i*1e-4),mat('#c9f3ff',.4),0,v=14).scale=(1.6,.35,1)
        for i in range(40): y=R.uniform(-26,26); x=river(-y)+R.choice((-1,1))*R.uniform(1.6,2.1); sph(R.uniform(.16,.34),(x,y,.08),mat(R.choice(('#a7a1bd','#8f89a8')),.85),sc=(1.1,.9,.7),seg=10)
        for i in range(16): y=R.choice((-1,1))*R.uniform(3.4,20); x=river(-y)+R.uniform(-1,1); cyl(.32,.02,(x,y,.11+i*2e-4),mat('#3fa35c',.7),0,v=16)
        # căn cứ lát đá đồng tâm
        for s,t in ((-1,'b'),(1,'r')):
            a,bb,c,d=TEAM[t]; st=[mat(q,.85) for q in ('#e9dfe6','#dcd0dc','#d2c6d6')]
            for cx,rr in ((30.5,5.2),(36.4,4.3)):
                cyl(rr,.1,(s*cx,0,.05+(.01 if cx<33 else 0)),mat('#a99db4',.9),.03,v=56)
                k=0; r=rr-.12
                while r>.7:
                    n=max(6,int(r*2*math.pi/1.15)); 
                    for i in range(n):
                        an=2*math.pi*(i+.5*(k%2))/n; w=2*math.pi*(r-.33)/n-.07; cube((.6,round(w,2),.08),(s*cx+math.cos(an)*(r-.33),math.sin(an)*(r-.33),.12+(.01 if cx<33 else 0)),R.choice(st),.035,rot=(0,0,an))
                    r-=.67; k+=1
                tor(rr-.1,.1,(s*cx,0,.17),mat(a,.45,emit=.25))
            cyl(1.7,.1,(s*36.2,0,.17),mat(bb,.35,emit=.5),.04,v=40); tor(1.75,.12,(s*36.2,0,.2),mat('#ffd06a',.35))
            for x in (10,21): cyl(1.95,.1,(s*x,0,.09),mat('#b7abc0',.85),.03,v=40); tor(1.85,.08,(s*x,0,.15),mat(a,.45,emit=.25))
        for i in range(420):
            x=R.uniform(-44,44); y=R.choice((-1,1))*R.uniform(2.7,9.5)
            if abs(x-river(-y))<2.2 or abs(x)>25.3: continue
            flower(x,y,R.choice(('#ff8fb6','#ffffff','#ffd84d','#b79bff')),R.uniform(.7,1.1))
        for bx,bz in BUSH: cyl(1,.02,(bx,-bz,.02),mat('#3f7f3a',.95),0,v=40).scale=(2.5,1.6,1)
        for cx,s,kd in CAMP:                              # nền ô rừng: lối mòn vào, đất nện, vành đá, hoa văn màu theo loại quái
            for i in range(16): cyl(.95+.2*math.sin(i*1.7),.02,(cx+.35*math.sin(i*.6),-s*(3.0+i*.36),.02+i*3e-5),R.choice((d0,d1)),0,v=18)
            a_,b_,c_=(('#6d5a86','#8f78b5','#c9b2f0') if kd=='nam' else ('#b98a45','#dcb45f','#ffe39a'))
            cyl(1,.03,(cx,-s*9.0,.03),mat('#a9814f',.95),0,v=48).scale=(3.35,2.55,1); cyl(1,.03,(cx,-s*9.2,.045),mat(a_,.95),0,v=48).scale=(2.5,1.85,1); cyl(1,.03,(cx,-s*9.2,.06),mat(b_,.9),0,v=48).scale=(1.75,1.3,1)
            for i in range(18): a=i*math.pi/9; cube((.42,.3,.12),(cx+math.cos(a)*2.55,-s*9.2+math.sin(a)*1.9,.08),R.choice(stones),.04,rot=(0,0,a+R.uniform(-.2,.2)))
            for i in range(8): a=i*math.pi/4+.2; sph(.13,(cx+math.cos(a)*1.35,-s*9.2+math.sin(a)*1.0,.08),mat(c_,.4,emit=.5),sc=(1,1,.5),seg=12)
    # cây đá: chỉ đổ bóng, không hiện hình (trong game là 3D thật)
    for k,arr in L.items():
        if not arr or k in ('tuft',): continue
        n0=set(bpy.data.objects); STATIC[k](); src=[o for o in bpy.data.objects if o not in n0]
        for n,(x,z,s,r) in enumerate(arr):
            M=Matrix.Translation((x,-z,0))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(s,4)
            for o in src:
                q=o if n==len(arr)-1 else o.copy(); 
                if q is not o: C.objects.link(q)
                q.visible_camera=False
                q.matrix_world=M@(Matrix.LocRotScale(o.location if n<len(arr)-1 else o.location,o.rotation_euler,o.scale))
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.clip_end=200; c.sensor_fit='HORIZONTAL'; o=bpy.data.objects.new('c',c); C.objects.link(o); S.camera=o; o.location=(0,0,60)
    W,H,rx={'strip':(88,22,6144),'outer':(124,60,2048),'y':(62,72,3072),'yo':(120,112,1664)}[MODE]; o.location.x=-6 if YM else 0
    c.ortho_scale=W; S.render.resolution_x=rx; S.render.resolution_y=round(rx*H/W)
    S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGB'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
else:
    S.render.engine='CYCLES'; S.cycles.samples=int(sys.argv[4]) if len(sys.argv)>4 else 32; B=S.render.bake; B.use_pass_glossy=False if hasattr(B,'use_pass_glossy') else None; B.margin=0
    def clear():
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    def join(objs):
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            o.data=o.data.copy() if o.type=='MESH' else o.data
            for sl in getattr(o,'material_slots',[]):
                if sl.link=='OBJECT': m=sl.material; sl.link='DATA'; sl.material=m
            o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.convert(target='MESH')
        if len(objs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return o
    def slim(o, k):
        if k < 1: d=o.modifiers.new('d','DECIMATE'); d.ratio=k; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d')
        return o
    def cut(o, ln):                                # chia nhỏ cạnh dài để sáng tối không loang từ chỗ bị che
        bm=bmesh.new(); bm.from_mesh(o.data)
        for _ in range(3):
            e=[x for x in bm.edges if x.calc_length()>ln]
            if not e: break
            bmesh.ops.subdivide_edges(bm,edges=e,cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
        bm.to_mesh(o.data); bm.free(); return o
    def heal(o, c):                                # đỉnh nằm lọt trong khối khác bị đen: lấy màu của đỉnh kế bên
        me=o.data; nb=[[] for _ in me.vertices]
        for e in me.edges: a,b=e.vertices; nb[a].append(b); nb[b].append(a)
        for _ in range(8):
            bad=np.where(c.max(1)<.035)[0]; q=c.copy()
            for i in bad:
                g=[j for j in nb[i] if c[j].max()>=.035]
                if g: q[i]=c[g].mean(0)*.85
            c=q
        return c
    def bake(o, kind):
        a=o.data.color_attributes.new('bk','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        kw=dict(pass_filter={'DIRECT','INDIRECT','DIFFUSE','COLOR','EMIT'}) if kind=='COMBINED' else {}
        bpy.ops.object.bake(type=kind,target='VERTEX_COLORS',**kw)
        me=o.data; n=len(me.vertices); col=np.empty(n*4,'f'); me.color_attributes['bk'].data.foreach_get('color',col); return col.reshape(-1,4)[:,:3]
    def tris(o):
        me=o.data; me.calc_loop_triangles(); n=len(me.vertices); v=np.empty(n*3,'f'); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); nr=np.empty(n*3,'f'); me.vertices.foreach_get('normal',nr); nr=nr.reshape(-1,3); t=np.empty(len(me.loop_triangles)*3,'i'); me.loop_triangles.foreach_get('vertices',t)
        g=lambda q: np.stack([q[:,0],q[:,2],-q[:,1]],1); return g(v),g(nr),t
    enc=lambda c: (np.clip(np.where(c<=.0031308,c*12.92,1.055*np.power(np.clip(c,1e-6,None),1/2.4)-.055),0,1)*255+.5).astype('u1')
    def tone(c):                                   # nén vùng quá sáng thay vì cắt cụt
        p=c.max(1,keepdims=True); k=np.where(p>.72,(1-(1-.72)**2/(p+1-2*.72))/np.maximum(p,1e-6),1); return c*k
    blob_=bytearray(); head={'m':{},'layout':layout(),'layout3':y_layout()}
    def put(name,v,nr,t,extra):
        def add(a): 
            while len(blob_)%4: blob_.append(0)
            o=len(blob_); blob_.extend(a.tobytes()); return o
        s=float(np.abs(v).max()) or 1; e={'n':len(v),'t':len(t),'s':s,'p':add((v/s*32767).astype('<i2')),'i':add(t.astype('<u2'))}
        if nr is not None: e['nr']=add((nr*127).astype('i1'))
        for k,a in extra.items(): e[k]=add(a)
        head['m'].setdefault(name,[]).append(e); return e
    only=os.environ.get('ONLY')
    for k,f in STATIC.items():
        if only and k not in only.split(','): continue
        clear(); sunlight(); n0=set(bpy.data.objects); f(); o=slim(join([q for q in bpy.data.objects if q not in n0]), {'tower':.3,'nexus':.3,'bridg':.5,'rubbl':.6,'lamp_':.7,'treeA':.5,'treeB':.5,'treeP':.5,'pine':.6,'bush':.6}.get(k[:5],1))
        if k[:5] in ('tower','nexus','bridg','lamp_'): cut(o,.42)
        P.primitive_plane_add(size=30,location=(0,0,0)); bpy.context.object.data.materials.append(mat('#5fb552',.95))
        c=heal(o,bake(o,'COMBINED')); v,nr,t=tris(o); put(k,v,None,t,{'c':enc(tone(c))}); print('MODEL',k,len(v),len(t)//3,flush=True)
    MD=_t=open(os.path.join(HERE,'../../public/ui/moba-models.js')).read(); MD=json.loads(MD[MD.index('export default')+14:].strip().rstrip(';'))
    for k,sp in MD.items():
        if only and k not in only.split(','): continue
        clear(); world('#ffffff',1); objs=[]; fine=k not in ('mel','ran')
        for part in sp['parts']:
            flags=[]; cols=[]; ob=[]
            for p in part['p']:
                n0=set(bpy.data.objects); prims({'parts':[{'at':part.get('at',[0,0,0]),'p':[p]}]}); q=[x for x in bpy.data.objects if x not in n0]; j=join(q); c=p[1]; fl=1 if c=='@' else 2 if c=='@2' else 0
                n=len(j.data.vertices); a=j.data.attributes.new('tf','FLOAT','POINT'); a.data.foreach_set('value',np.full(n,fl,'f')); b=j.data.attributes.new('bc','FLOAT_VECTOR','POINT'); b.data.foreach_set('vector',np.tile(np.array(lin(c if not fl else '#ffffff')[:3],'f'),n)); ob.append(j)
            o=slim(join(ob), .62 if fine else .42); o.name=part['n']; objs.append((part,o))
        for part,o in objs:
            ao=bake(o,'AO')[:,0]; v,nr,t=tris(o); n=len(v); at=np.array(part.get('at',[0,0,0]),'f'); tf=np.empty(n,'f'); o.data.attributes['tf'].data.foreach_get('value',tf); bc=np.empty(n*3,'f'); o.data.attributes['bc'].data.foreach_get('vector',bc)
            q=np.concatenate([enc(bc.reshape(-1,3)),(tf+.5).astype('u1')[:,None],(np.clip(ao,0,1)*255).astype('u1')[:,None]],1); e=put(k,v-at,nr,t,{'q':q}); e['name']=part['n']; e['at']=part.get('at',[0,0,0]); print('HERO',k,part['n'],n,len(t)//3,flush=True)
    h=json.dumps(head,separators=(',',':')).encode(); h+=b' '*((4-len(h)%4)%4); open(out,'wb').write(struct.pack('<I',len(h))+h+bytes(blob_)); print('XONG',len(h)+len(blob_))
