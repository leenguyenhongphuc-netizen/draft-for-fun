# Sân chữ Y cho trận 1v1v1: ba nhánh cách nhau 120 độ, giữa là quảng trường tròn có suối vòng. Số liệu trùng MAP3 trong public/game/moba.js
Y_R0, Y_W, Y_L = 10.5, 6.8, 31.5
Y_T, Y_N, Y_F = 16, 24.5, 30
Y_A = [math.pi+k*2*math.pi/3 for k in range(3)]
def y_at(k, r, l):                                  # điểm cách tâm r, lệch ngang l trên nhánh k (toạ độ game)
    a=Y_A[k]; return (math.cos(a)*r-math.sin(a)*l, math.sin(a)*r+math.cos(a)*l)
Y_CAMP = [(*y_at(k,18.6,8.2),3.4,'cua',k) for k in range(3)]+[(math.cos(a+math.pi/3)*13,math.sin(a+math.pi/3)*13,3.3,'nam',k) for k,a in enumerate(Y_A)]
Y_BUSH = [(*y_at(k,11.6,s*5.3),Y_A[k]) for k in range(3) for s in (-1,1)]
def y_sd(x, z):                                     # khoảng cách tới mép sân: âm là trong sân
    d=math.hypot(x,z)-Y_R0
    for a in Y_A:
        r=x*math.cos(a)+z*math.sin(a); l=abs(-x*math.sin(a)+z*math.cos(a)); d=min(d, max(l-Y_W, r-Y_L, -r) if (l<Y_W or 0<r<Y_L) else math.hypot(max(l-Y_W,0),max(r-Y_L,-r,0)))
    for cx,cz,cr,_,_ in Y_CAMP: d=min(d, math.hypot(x-cx,z-cz)-cr)
    return d
def y_layout():
    R=random.Random(29); L={k:[] for k in STATIC}; put=lambda k,x,z,s: L[k].append([round(x,2),round(z,2),round(s,2),round(R.uniform(0,6.28),2)])
    seen=[]
    def far(x,z,g,n=None):
        for q in (seen if n is None else seen[-n:]):
            if (q[0]-x)**2+(q[1]-z)**2<g*g: return False
        return True
    for i in range(26000):                          # vách đá, bụi sát mép
        x=R.uniform(-39,26); z=R.uniform(-37,37); d=y_sd(x,z)
        hub=min(math.hypot(x-q[0],z-q[1]) for q in (y_at(k,Y_F,0) for k in range(3)))
        if not (.95<d<1.9 and hub>4.5 or 4.5<hub<5.3 and d>.9) or not far(x,z,1.45): continue
        seen.append((x,z)); k=R.random(); s=R.uniform(.85,1.15); near=min(math.hypot(x-c[0],z-c[1])-c[2] for c in Y_CAMP if c[3]=='nam')<1.6
        put('mush' if near and k<.45 else R.choice(('rock0','rock1')) if k<.42 else 'bush' if k<.9 else 'mush',x,z,s)
    for i in range(30000):
        x=R.uniform(-56,46); z=R.uniform(-54,54); d=y_sd(x,z)
        if min(math.hypot(x-q[0],z-q[1]) for q in (y_at(k,Y_F,0) for k in range(3)))<7.2: continue
        if d<3.9 or d>21 or math.hypot(x+5,z)>54 or not far(x,z,2.2+min(d,18)*.075): continue
        seen.append((x,z)); put(R.choices(('treeA','treeB','treeP','pine'),(4,3,1.5 if d<11 else .5,2.6))[0],x,z,R.uniform(.95,1.3)+min(d,16)*.02)
    n=0
    while n<430:
        x=R.uniform(-31,19); z=R.uniform(-30,30); d=y_sd(x,z); r=math.hypot(x,z)
        if d>-.2 or 4.4<r<6.6: continue
        c=[(x*math.cos(a)+z*math.sin(a), abs(-x*math.sin(a)+z*math.cos(a))) for a in Y_A]
        if r<4.2 or any(p>0 and (l<2.9 or p>20.5) for p,l in c) or any(math.hypot(x-q[0],z-q[1])<q[2]-.6 for q in Y_CAMP): continue
        put('tuft',x,z,R.uniform(.6,1.15)); n+=1
    for k,t in enumerate('bry'):
        for r in (12.6,19.6):
            for l in (-3.3,3.3): put('lamp_'+t,*y_at(k,r,l),.92)
    for bx,bz,a in Y_BUSH:
        for i in range(28):
            u=i*2.4; q=math.sqrt((i+.5)/28); p,l=math.cos(u)*q*2.1,math.sin(u)*q*1.15; put('reed',bx+math.cos(a)*p-math.sin(a)*l,bz+math.sin(a)*p+math.cos(a)*l,R.uniform(.85,1.1))
    return L
def y_ground(R):
    d0=mat('#c79a66',.95); d1=mat('#b58656',.95); stones=[mat(c,.85) for c in ('#eadbc2','#dccab0','#cfbca6','#e3d2c4','#d6c6cf','#f1e4c9')]
    P=lambda k,r,l: (lambda q:(q[0],-q[1]))(y_at(k,r,l)); n=0
    def slab(x,y,w,h,rot,ms=stones): cube((round(w,1),round(h,2),round(R.uniform(.09,.15),2)),(x,y,.05),R.choice(ms),.05,rot=(R.uniform(-.03,.03),R.uniform(-.03,.03),rot+R.uniform(-.05,.05)))
    for k in range(3):                              # đường đất và gạch từ nhà ra quảng trường
        a=-Y_A[k]
        for i in range(75): r=6+22*i/74; cyl(2.5+.35*math.sin(i*.9)+R.uniform(-.12,.12),.02,(*P(k,r,.1*math.sin(i*.5)),.012+n*2e-5),R.choice((d0,d1)),0,v=18); n+=1
        l=-2.3
        while l<2.4:
            h=R.uniform(.5,.66); r=6.4
            while r<27:
                w=R.uniform(.6,1.25)
                if R.random()<(.62 if abs(l)>1.8 else .95): slab(*P(k,r+w/2,l+h/2),w-.09,h-.08,a)
                r+=w
            l+=h
    for i in range(24): u=i*.262; cyl(1.9,.02,(math.cos(u)*3,math.sin(u)*3,.02+n*2e-5),R.choice((d0,d1)),0,v=18); n+=1
    W0=mat('#d8c691',.95); W1=mat('#2fa6dd',.35); W2=mat('#58c9ee',.35)   # suối vòng quanh quảng trường
    tor(5.5,1.0,(0,0,.03),W0).scale=(1,1,.05); tor(5.5,.74,(0,0,.06),W1).scale=(1,1,.05); tor(5.5,.42,(0,0,.085),W2).scale=(1,1,.05)
    for i in range(70): u=R.uniform(0,6.28); r=5.5+R.uniform(-.55,.55); cyl(R.uniform(.1,.24),.01,(math.cos(u)*r,math.sin(u)*r,.115+i*1e-4),mat('#c9f3ff',.4),0,v=12).scale=(1.4,.4,1)
    for i in range(46): u=R.uniform(0,6.28); r=5.5+R.choice((-1,1))*R.uniform(.95,1.2); sph(R.uniform(.14,.28),(math.cos(u)*r,math.sin(u)*r,.08),mat(R.choice(('#a7a1bd','#8f89a8')),.85),sc=(1.1,.9,.7),seg=10)
    for i in range(12): u=R.uniform(0,6.28); cyl(.28,.02,(math.cos(u)*5.5,math.sin(u)*5.5,.125),mat('#3fa35c',.7),0,v=16)
    for k in range(3):                              # cầu đá bằng phẳng vắt qua suối
        for i in range(5):
            for q in range(4): slab(*P(k,4.35+i*.58,-1.9+q*1.2+(.3 if i%2 else 0)),.52,1.08,-Y_A[k])
    st=[mat(q,.85) for q in ('#e9dfe6','#dcd0dc','#d2c6d6')]; gold=mat('#ffd06a',.35)
    def disc(x,y,rr,c,z=0):
        cyl(rr,.1,(x,y,.05+z),mat('#a99db4',.9),.03,v=56); k=0; r=rr-.12
        while r>.7:
            m=max(6,int(r*2*math.pi/1.15))
            for i in range(m): an=2*math.pi*(i+.5*(k%2))/m; w=2*math.pi*(r-.33)/m-.07; cube((.6,round(w,2),.08),(x+math.cos(an)*(r-.33),y+math.sin(an)*(r-.33),.12+z),R.choice(st),.035,rot=(0,0,an))
            r-=.67; k+=1
        tor(rr-.1,.1,(x,y,.17+z),c)
    disc(0,0,4.2,gold)
    for k,t in enumerate('bry'):                    # ba cánh hoa ba màu giữa quảng trường, mỗi cánh chỉ về một nhà
        a_,bb,c_,d_=TEAM[t]; x,y=P(k,1.75,0); cyl(1,.05,(x,y,.17),mat(a_,.4,emit=.2),.02,v=36,rot=(0,0,-Y_A[k])).scale=(1.25,.72,1); cyl(1,.05,(x,y,.2),mat(bb,.4,emit=.35),.02,v=36,rot=(0,0,-Y_A[k])).scale=(.8,.4,1)
        disc(*P(k,Y_N,0),4.9,mat(a_,.45,emit=.25),.01); disc(*P(k,Y_F,0),3.9,mat(a_,.45,emit=.25))
        cyl(1.7,.1,(*P(k,Y_F,0),.17),mat(bb,.35,emit=.5),.04,v=40); tor(1.75,.12,(*P(k,Y_F,0),.2),gold)
        cyl(1.95,.1,(*P(k,Y_T,0),.09),mat('#b7abc0',.85),.03,v=40); tor(1.85,.08,(*P(k,Y_T,0),.15),mat(a_,.45,emit=.25))
    cyl(.62,.07,(0,0,.2),gold,.03,v=36)
    for i in range(420):
        x=R.uniform(-31,19); z=R.uniform(-30,30); c=[(x*math.cos(a)+z*math.sin(a), abs(-x*math.sin(a)+z*math.cos(a))) for a in Y_A]
        if y_sd(x,z)>-.1 or math.hypot(x,z)<6.9 or any(p>0 and (l<2.7 or p>20) for p,l in c): continue
        flower(x,-z,R.choice(('#ff8fb6','#ffffff','#ffd84d','#b79bff')),R.uniform(.7,1.1))
    for bx,bz,a in Y_BUSH: cyl(1,.02,(bx,-bz,.02),mat('#3f7f3a',.95),0,v=40,rot=(0,0,-a)).scale=(2.4,1.45,1)
    for cx,cz,cr,kd,k in Y_CAMP:
        a_,b_,c_=(('#6d5a86','#8f78b5','#c9b2f0') if kd=='nam' else ('#b98a45','#dcb45f','#ffe39a'))
        tx,tz=(0,0) if kd=='nam' else y_at(k,18.6,0)
        for i in range(12): q=i/11; cyl(.9+.18*math.sin(i*1.7),.02,(cx+(tx-cx)*q*(.45 if kd=='nam' else .7),-(cz+(tz-cz)*q*(.45 if kd=='nam' else .7)),.02+i*3e-5),R.choice((d0,d1)),0,v=18)
        cyl(cr-.2,.03,(cx,-cz,.03),mat('#a9814f',.95),0,v=48); cyl(2.15,.03,(cx,-cz,.045),mat(a_,.95),0,v=48); cyl(1.5,.03,(cx,-cz,.06),mat(b_,.9),0,v=48)
        for i in range(18): u=i*math.pi/9; cube((.42,.3,.12),(cx+math.cos(u)*2.2,-cz+math.sin(u)*2.2,.08),R.choice(stones),.04,rot=(0,0,u+R.uniform(-.2,.2)))
        for i in range(8): u=i*math.pi/4+.2; sph(.13,(cx+math.cos(u)*1.15,-cz+math.sin(u)*1.15,.08),mat(c_,.4,emit=.5),sc=(1,1,.5),seg=12)
