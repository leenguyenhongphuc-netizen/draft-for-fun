world('#9a8fc0', .5)
wall = mat('#e8929f', .9); cream = mat('#fff1e2', .6); wood = ['#c98f62','#bd8257','#d09a6d','#c48a5e']
cube((40,.3,22),(0,5.2,9),wall,0)
for i in range(-13,14): cube((.62,.04,12),(i*1.45,5.02,9),mat('#f2a9b2',.9),0)           # sọc giấy dán tường
cube((40,.3,2.7),(0,5.0,1.35),cream,.02); cube((40,.5,.25),(0,4.9,2.8),cream,.06); cube((40,.45,.5),(0,4.9,.25),cream,.06)
for i in range(-7,8): 
    cube((2.1,.1,1.5),(i*2.6,4.82,1.55),mat('#ffe6d2',.6),.08)
for i in range(-16,17):
    y=-20
    cube((1.16,30,.3),(i*1.18,y+10,-.15),mat(wood[(i*7)%4],.45,coat=.15),.03)
# thảm tròn
for R,c,z in ((5.3,'#fff3e6',.04),(4.9,'#e2566c',.07),(4.2,'#fff3e6',.10),(3.9,'#ef8a98',.13)): cyl(R,.1,(0,-.6,z),mat(c,.95,sheen=.6),.03,v=96)
# cửa sổ đêm tuyết
wx,wz=-3.05,7.7
cube((4.0,.1,5.0),(wx,4.98,wz),mat('#33408f',.9,emit=.75),0)
sph(.62,(wx+.75,4.95,wz+1.35),mat('#fff4cf',.5,emit=2.2),sc=(1,.12,1))
def hill(r2,x,z,c):
    o=sph(r2,(x,4.92,z),mat(c,.9,emit=.45),sc=(1,.06,1)); h=cube((3.9,2,4.95),(wx,4.9,wz),None,0); h.hide_render=True; m=o.modifiers.new('x','BOOLEAN'); m.object=h; m.operation='INTERSECT'; m.solver='EXACT'
for x,z,r2,c in ((-1.1,-2.35,1.5,'#cfdcff'),(1.0,-2.6,1.7,'#eef4ff')): hill(r2,wx+x,wz+z,c)
for k in range(3): 
    for q in range(3): P.primitive_cone_add(radius1=.42-.1*q,radius2=.02,depth=.55,location=(wx-1.2+k*.85,4.86,wz-1.05+q*.33-(k%2)*.25)); o=bpy.context.object; o.scale=(1,.12,1); o.data.materials.append(mat('#2f8a72',.9,emit=.12))
for k in range(34): sph(random.uniform(.03,.07),(wx+random.uniform(-1.8,1.8),4.85,wz+random.uniform(-2,2.3)),mat('#ffffff',.5,emit=2),seg=8)
for x in (-2.05,0,2.05): cube((.24 if x else .13,.35,5.2),(wx+x,4.8,wz),cream,.05)
for z in (-2.55,.1,2.55): cube((4.3,.35,.24 if z!=.1 else .13),(wx,4.8,wz+z),cream,.05)
cube((4.9,.8,.22),(wx,4.6,wz-2.75),cream,.06)
for k in range(12): sph(.26,(wx-2.0+k*.36,4.5,wz-2.58),mat('#ffffff',.9,sheen=1),sc=(1.2,1,.5),seg=16)
for s in (-1,1):
    for k in range(5): cyl(.2,6.0,(wx+s*(2.15+k*.27),4.55+.12*(k%2),wz-.05),mat('#e0506a' if k%2 else '#d8465f',.85,sheen=.5),0)
cyl(.09,6.6,(wx,4.4,wz+3.0),mat('#ffcf4d',.25,metal=.8),0,rot=(0,math.pi/2,0))
# lò sưởi
fx=4.3
cube((4.6,1.5,4.6),(fx,4.4,2.3),mat('#fbe3d2',.7),.1); cube((5.2,1.9,.4),(fx,4.2,4.75),mat('#a86a48',.5,coat=.3),.1)
for r0 in range(9):
    for q in range(-3,4):
        x=q*.72+(.36 if r0%2 else 0)
        if abs(x)<1.25 and r0<6: continue
        if abs(x)>2.0: continue
        cube((.66,.12,.42),(fx+x,3.62,.3+r0*.48),mat(['#e08a78','#d97c6b','#e89a86'][(r0+q)%3],.85),.05)
cube((2.7,.5,2.7),(fx,3.72,1.45),mat('#3a1f2c',.9),.1)
for k,(x,h2,c) in enumerate(((-.5,1.0,'#ff5a14'),(.45,1.15,'#ff5a14'),(0,1.6,'#ff7a18'),(-.15,.95,'#ffb81f'),(.25,.75,'#ffd54a'))):
    P.primitive_uv_sphere_add(radius=.5,location=(fx+x,3.35-.05*k,.5+h2*.42)); o=bpy.context.object; o.scale=(.62*h2/1.3,.3,h2*1.05)
    for v in o.data.vertices:
        u=v.co.z/.5; g=1.12*(1-max(0,(u+.25)/1.25))**.75+.02 if u>-.25 else 1.12; v.co.x=v.co.x*g/max(.3,math.sqrt(max(.09,1-u*u)))*math.sqrt(max(0,1-min(0,u)**2))+.09*max(0,u)*math.sin(u*3+x*5); v.co.y*=max(.05,g)
    o.data.materials.append(mat(c,.5,emit=.55)); o.data.shade_smooth()
for s in (-1,1): cyl(.16,1.9,(fx,3.2,.32+(.12 if s>0 else 0)),mat('#8a5637',.8),.03,rot=(0,math.pi/2,s*.22))
point((fx,2.6,1.4),190,'#ff9a45',.5)
for k,c in enumerate(('#ef4f68','#3cb488','#ef4f68')):
    x=fx-1.3+k*1.3; cyl(.25,.85,(x,3.15,4.0),mat(c,.9,sheen=.6),.08); sph(.3,(x+.14,3.12,3.56),mat(c,.9,sheen=.6),sc=(1.35,.9,.85)); cyl(.31,.26,(x,3.15,4.42),mat('#fffaf4',.95,sheen=1),.1)
for x,h2 in ((-2.0,.9),(-1.55,.6),(2.0,.75)): cyl(.15,h2,(fx+x,4.0,4.95+h2/2),mat('#fff6e8',.5,sss=.3),.04); sph(.1,(fx+x,4.0,5.1+h2),mat('#ffd66b',.5,emit=9),sc=(.7,.7,1.6),seg=12)
# vòng lá trên tường
leaf=teardrop(); 
def wreath(cx,cz,R):
    for i in range(70):
        a=2*math.pi*i/70; add(leaf,mat(['#1f9e63','#2fb274','#178a57'][i%3],.65,sheen=.3),(cx+math.cos(a)*R,4.55+random.uniform(-.1,.1),cz+math.sin(a)*R),(random.uniform(-.6,.6),-a+random.choice((-.9,.9))-math.pi/2,0),.42)
    for i in range(9): a=2*math.pi*i/9; sph(.13,(cx+math.cos(a)*R,4.25,cz+math.sin(a)*R),mat(['#ff4d6a','#ffd057','#fff3e2'][i%3],.2,coat=1),seg=16)
wreath(3.35,8.0,.9)
# dây lá + đèn chạy ngang trên cao
for i in range(230):
    x=-13+26*i/230; z=13.1-.95*abs(math.sin((x+13)/26*math.pi*5)); add(leaf,mat(['#1f9e63','#2fb274','#178a57'][i%3],.65),(x,4.4,z),(random.uniform(-1,1),random.uniform(.2,1.4),random.uniform(-3,3)),.55)
    if i%6==0: sph(.13,(x,4.0,z-.2),mat(['#ffe08a','#ff9fb6','#a9e6ff','#fff0b0'][(i//6)%4],.4,emit=5),sc=(1,1,1.3),seg=12)
# heo Pum bông
def pig(x,y,k):
    n0=set(bpy.data.objects); pk=mat('#ffb3c7',.85,sheen=.8); pd=mat('#ff8fae',.8,sheen=.5); dk=mat('#4a2740',.15,coat=1)
    sph(1,(0,0,.95),pk,sc=(1,.9,.95)); sph(.92,(0,-.12,2.25),pk,sc=(1.08,.92,.95))
    for s in (-1,1):
        sph(.3,(s*.72,-.1,2.98),pd,sc=(1,.5,1.1)); sph(.33,(s*.55,-.78,.3),pk,sc=(1,1.15,.95)); sph(.27,(s*.92,-.42,1.2),pk,sc=(.8,.9,1.35)); sph(.105,(s*.38,-.96,2.38),dk,sc=(1,.5,1.2)); sph(.16,(s*.62,-.87,2.12),mat('#ff86a6',.8),sc=(1,.35,.7)); sph(.055,(s*.11,-1.2,2.12),dk,sc=(.8,.4,1.2))
    sph(.29,(0,-1.0,2.12),pd,sc=(1.15,.7,.85))
    P.primitive_cone_add(radius1=.66,radius2=.12,depth=1.15,location=(.12,-.02,3.5),rotation=(0,.22,0),vertices=48); o=bpy.context.object; o.data.materials.append(mat('#ef4058',.85,sheen=.7)); o.data.shade_smooth(); tor(.62,.17,(0,-.04,3.02),mat('#fffaf4',.95,sheen=1)); sph(.21,(.28,-.02,4.1),mat('#fffaf4',.95,sheen=1))
    tor(.72,.17,(0,-.05,1.62),mat('#3cb488',.9,sheen=.6)); 
    e=bpy.data.objects.new('e',None); C.objects.link(e)
    for o in set(bpy.data.objects)-n0-{e}: o.parent=e
    e.location=(x,y,.15); e.scale=(k,)*3; e.rotation_euler=(0,0,.28 if x<0 else -.3)
pig(-3.15,-3.4,.82)
gift(2,loc=(3.3,-3.0,.15),k=.7).rotation_euler=(0,0,-.3); gift(5,loc=(2.35,-4.3,.15),k=.5).rotation_euler=(0,0,.3); gift(3,loc=(-5.9,-1.2,.0),k=.8).rotation_euler=(0,0,.4); gift(1,loc=(5.8,-1.2,.0),k=.72).rotation_euler=(0,0,.2)
area((-7,-13,13),(0,2,4),7,2100,'#ffe6cc'); area((7,-10,9),(2,3,3),5,620,'#ffc7b0'); point((wx,3.2,wz),60,'#9db4ff',.8)
cam((0,-24,8.2),(0,0,4.7),33,(1700,1760))
