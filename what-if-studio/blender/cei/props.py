from lib import *
SKY='#A9D8EE'; NAVY='#14284B'; YEL='#F2B01E'; LOGO='#1EB7E8'
COL=dict(red='#D8322B',yellow='#F4B31A',blue='#1F6FC4',green='#3C9B45',orange='#EE7A1C',purple='#7A4BA8',pink='#E8648F',sky='#4FB4E3',white='#F1F0EC',teal='#1F9E97')
def pl(c): return mat('plastic_'+c,COL[c],rough=.32,coat=.25,sss=.05,bump=.04,bscale=350,rvar=.06)
def foam(c): return mat('foam_'+c,COL[c],rough=.88,sheen=.25,bump=.35,bscale=900,spec=.25)
def chair(loc,rotz=0):
    p=empty('chair',loc=loc,rot=(0,0,rotz)); y=mat('chair_paint',YEL,rough=.36,coat=.35,bump=.1,bscale=120,rvar=.1); f=mat('chair_tube','#E9A513',rough=.3,coat=.5,rvar=.08)
    bolt=mat('bolt',(.55,.55,.56),rough=.28,metal=1); rub=mat('rubber',(.03,.03,.035),rough=.8)
    # curved plates: grid bent, then solid + bevel
    def plate(w,h,r,bend,th=.012):
        bm=bmesh.new(); n=28; k=20
        g=[[None]*(k+1) for _ in range(n+1)]
        for i in range(n+1):
            for j in range(k+1):
                u=-1+2*i/n; v=-1+2*j/k; x,y_=u*w/2,v*h/2       # squircle corners
                dx=max(abs(x)-(w/2-r),0); dy=max(abs(y_)-(h/2-r),0); d=math.hypot(dx,dy)
                if d>r: 
                    s=r/d; x=math.copysign(w/2-r+dx*s,x); y_=math.copysign(h/2-r+dy*s,y_)
                g[i][j]=bm.verts.new((x,y_,bend(x/(w/2),y_/(h/2))))
        for i in range(n):
            for j in range(k): bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
        o=frombm(bm,'plate',y,p); s=o.modifiers.new('so','SOLIDIFY'); s.thickness=th; s.offset=0
        b=o.modifiers.new('b','BEVEL'); b.width=.004; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50); return o
    s=plate(.33,.31,.05,lambda u,v:-.010*(1-u*u)*(1-.5*v*v)+(.012*max(0,-v-.55)**2*-6)); s.location=(0,0,.315)
    b=plate(.33,.17,.045,lambda u,v:.022*u*u); b.location=(0,.158,.535); b.rotation_euler=(math.radians(80),0,0)   # concave side faces the sitter (-y)
    for sx in(-1,1):
        x=.135*sx
        tube([(x*1.12,-.145,.012),(x,-.115,.298),(x,.13,.298),(x,.172,.60)],.0095,f,p,fil=.045)
        tube([(x*1.12,.20,.012),(x,.105,.285)],.0095,f,p,fil=0)
        for yy in(-.145,.20): cyl(.0125,.024,rub,p,(x*1.12,yy,.012))
        for yy in(-.07,.07): cyl(.007,.003,bolt,p,(x*.98,yy,.3225 if False else .318),bev=.001,n=20)
        cyl(.0085,.004,bolt,p,(x*.98,.1385,.535),(math.radians(80),0,0),bev=.0015,n=24)
    tube([(-.135,-.128,.17),(.135,-.128,.17)],.007,f,p,fil=0); tube([(-.137,.152,.15),(.137,.152,.15)],.007,f,p,fil=0)
    return p
def table(loc,rotz=0,w=1.15,d=.62,h=.54):
    p=empty('table',loc=loc,rot=(0,0,rotz)); top=texmat('tabletop','plywood',size=.9,gain=2.1,sat=.75,rough=.38,bump=.12,coat=.2,dist=.001); edge=mat('edge',YEL,rough=.4,coat=.2); f=mat('leg',(.78,.79,.8),rough=.25,metal=1,rvar=.06); rub=mat('rubber',(.03,.03,.035),rough=.8)
    o=shape([rrect(w-.008,d-.008,.075,12)],.022,top,p,(0,0,h-.011),bev=.002); meshed(o)
    e=shape([rrect(w,d,.079,12)],.018,edge,p,(0,0,h-.0125),bev=.004); meshed(e)
    for sx in(-1,1):
        for sy in(-1,1):
            tube([(sx*(w/2-.13),sy*(d/2-.11),h-.02),(sx*(w/2-.07),sy*(d/2-.06),.01)],.014,f,p,fil=0); cyl(.019,.03,rub,p,(sx*(w/2-.07),sy*(d/2-.06),.015))
    return p
def pencil(c,parent=None,loc=(0,0,0),rot=(0,0,0),L=.175,r=.0042):
    paint=mat('pen_'+c,COL[c],rough=.28,coat=.6); wood=mat('penwood','#D9AE78',rough=.7,bump=.2,bscale=500); lead=mat('lead_'+c,COL[c],rough=.55)
    n=48; tip=.021; zs=[0,.0005]+[L*.5]+[L-tip-.004+k*(tip+.004)/26 for k in range(27)]
    def hexr(t): a=(t%(math.pi/3))-math.pi/6; return r*math.cos(math.pi/6)/math.cos(a)*1.0
    bm=bmesh.new(); rows=[]
    for z in zs:
        cone=max(.0002,(L-z)/tip*r*.98) if z>L-tip-.004 else 9
        rows.append([bm.verts.new((min(hexr(2*math.pi*i/n),cone)*math.cos(2*math.pi*i/n),min(hexr(2*math.pi*i/n),cone)*math.sin(2*math.pi*i/n),z)) for i in range(n)])
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])
    for k in range(len(rows)-1):
        for i in range(n):
            f=bm.faces.new((rows[k][i],rows[k][(i+1)%n],rows[k+1][(i+1)%n],rows[k+1][i])); z=(zs[k]+zs[k+1])/2; t=2*math.pi*(i+.5)/n
            cone=(L-z)/tip*r*.98; f.material_index=0 if cone>hexr(t) else (2 if z>L-.0062 else 1)
    o=frombm(bm,'pencil',paint,parent,loc,rot); o.data.materials.append(wood); o.data.materials.append(lead)
    return o
def crayon(c,parent=None,loc=(0,0,0),rot=(0,0,0)):
    wax=mat('wax_'+c,COL[c],rough=.42,sss=.12,bump=.15,bscale=300); lab=mat('lab_'+c,tuple(min(1,x*1.15+.02) for x in srgb(COL[c])),rough=.75,bump=.1,bscale=700); k=mat('ink',(.02,.02,.025),rough=.7)
    p=empty('cr',parent,loc,rot); lathe([(0,0),(.0042,0),(.0045,.0005),(.0045,.078),(.0042,.079),(.0024,.089),(.0018,.0903),(0,.0905)],wax,p); lathe([(.0045,.008),(.0049,.008),(.0049,.071),(.0045,.071)],lab,p)
    for z in(.013,.0655): lathe([(.00492,z),(.00496,z),(.00496,z+.0022),(.00492,z+.0022)],k,p)
    return p
def cup(loc,parent=None,c=SKY):
    m=mat('ceramic'+c,c,rough=.16,coat=.7,sss=.05); return lathe([(0,0),(.034,0),(.037,.003),(.038,.01),(.038,.098),(.0365,.1),(.035,.098),(.035,.008),(0,.007)],m,parent,loc)
def block(ch,c,loc,rot=(0,0,0),s=.062,parent=None):
    p=empty('block',parent,loc,rot); w=texmat('blockwood','oak_wood_planks' if False else 'plywood',size=.35,gain=2.4,sat=.9,rough=.55,bump=.2,dist=.0008); q=mat('blockpaint_'+c,COL[c],rough=.42,coat=.15,bump=.08,bscale=400)
    box((s,s,s),w,p,r=.0045,seg=4)
    for i,rt in enumerate(((math.pi/2,0,0),(math.pi/2,0,math.pi/2),(math.pi/2,0,math.pi),(math.pi/2,0,-math.pi/2),(0,0,0))):
        h=empty('f',p,rot=rt); fr=shape([rrect(s*.82,s*.82,s*.09),rrect(s*.72,s*.72,s*.06)[::-1]],.0012,q,h,(0,0,s/2),bev=.0003); meshed(fr)
        t=text(ch,s*.72,.0014,q,h,(0,-s*.015,s/2),bev=.0003,font='fredoka'); meshed(t)
    return p
def backpack(c,c2,loc,rot=(0,0,0),parent=None,seed=1):
    p=empty('bag',parent,loc,rot)
    def fab(col,n): return mat('fab_'+n,col,rough=.85,sheen=.35,bump=.55,bscale=650,spec=.3)
    A1=fab(c,c); A2=fab(c2,c2); z=mat('zip',(.05,.055,.07),rough=.5); mt=mat('zipm',(.7,.7,.72),rough=.3,metal=1); web=mat('web',(.045,.055,.09),rough=.9,sheen=.3,bump=.6,bscale=900)
    rnd=random.Random(seed); off=Vector((rnd.random()*50,rnd.random()*50,0))
    from mathutils import noise
    def pod(w,h,d,r,m,loc,wr=.0035,bulge=.018):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=r,segments=5,profile=.55,affect='EDGES'); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.03],cuts=7,use_grid_fill=True)
        for v in bm.verts:
            zz=v.co.z/(h/2); xx=v.co.x/(w/2); top=max(0,zz)
            v.co.x*=1-.16*top**2.2; 
            if v.co.y<0: v.co.y-=bulge*(1-xx*xx)*(1-zz*zz)
            v.co.y*=1-.22*top**2
            q=v.co*13+off; k=noise.noise(q)*.6+noise.noise(q*2.3)*.4; v.co+=v.normal*k*wr if v.normal.length else Vector()
        o=frombm(bm,'pod',m,p,loc); smooth(o,80); subsurf(o,2); return o
    pod(.27,.345,.125,.05,A1,(0,0,.1725)); pod(.205,.145,.06,.026,A2,(0,-.073,.095),bulge=.012)
    # piping and zip follow the front edge of the body
    def arc(w,h,zc,y,r): return [(x*(1-.10*max(0,(zq)/(h/2))**2.2),y(zq/(h/2)),zc+zq) for x,zq in rrect(w,h,r,10)]
    yb=lambda t:-.052*(1-.16*max(0,t)**2)-.004
    tube(arc(.252,.325,.1725,yb,.055),.0032,A2,p,fil=0,cyclic=True)
    top=[q for q in arc(.268,.337,.1725,lambda t:-.018,.058) if q[2]>.17]; top.sort(key=lambda q:math.atan2(q[2]-.17,q[0]))
    tube(top,.0042,z,p,fil=0); 
    tube([(-.09,-.106,.146),(-.03,-.113,.149),(.03,-.113,.149),(.09,-.106,.146)],.0034,z,p,fil=.03)
    box((.008,.004,.018),mt,p,(.055,-.118,.139),(0,.25,0),r=.0015); tube([(.057,-.119,.131),(.060,-.121,.112)],.0022,web,p,fil=0)
    tube([(-.035,.03,.335),(-.03,.026,.378),(.03,.026,.378),(.035,.03,.335)],.0062,web,p,fil=.022)
    for s in(-1,1): tube([(s*.06,.055,.32),(s*.085,.095,.24),(s*.09,.09,.1),(s*.115,.055,.03)],.010,web,p,fil=.05)
    return p
def globe(loc,parent=None):
    p=empty('globe',parent,loc); br=mat('brass',(.75,.55,.25),rough=.25,metal=1); wd=mat('gw','#6B3F22',rough=.35,coat=.5)
    lathe([(0,0),(.075,0),(.078,.006),(.07,.018),(.03,.028),(.013,.04),(.011,.075),(0,.075)],wd,p)
    m=bpy.data.materials.new('earth'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.3; b.inputs['Coat Weight'].default_value=.4
    tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.55; r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    e[0].position=.50; e[0].color=(*srgb('#2E86C6'),1); e[1].position=.515; e[1].color=(*srgb('#5FA04E'),1); x=e.new(.6); x.color=(*srgb('#D9B65B'),1)
    nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Base Color'])
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=32,radius=.1); frombm(bm,'e',m,p,(0,0,.19))
    tube([(.112*math.sin(a),0,.19+.112*math.cos(a)) for a in [math.radians(x) for x in range(20,201,10)]],.004,br,p,fil=0); return p
def book(w,h,t,c,parent,loc,rot=(0,0,0)):
    p=empty('book',parent,loc,rot); m=mat('bk'+c,COL.get(c,c),rough=.5,coat=.15,bump=.1,bscale=300); pg=mat('pages','#EFE8D8',rough=.9,bump=.5,bscale=(900))
    box((t-.004,w-.006,h-.008),pg,p,(0,.002,0),r=.0008,seg=1)
    for s in(-1,1): box((.0025,w,h),m,p,(s*(t/2-.0012),0,0),r=.001,seg=2)
    box((t,.0035,h),m,p,(0,-w/2,0),r=.0014,seg=2); box((t*1.002,.0037,h*.06),mat('bkband','#F3EFE4',rough=.6),p,(0,-w/2,h*.28),r=.0004,seg=1); return p
def shelf(loc,w=1.25,h=.98,d=.32,gx=-.38):
    p=empty('shelf',loc=loc); wd=texmat('shelfwood','plywood',size=.9,gain=2.2,sat=.7,rough=.45,bump=.1,dist=.001); wb=mat('shelfwhite','#EDEFF0',rough=.45,rvar=.05)
    for z in(.05,h/2,h-.0): box((w,d,.022),wd,p,(0,0,z),r=.002)
    for x in(-w/2+.011,0,w/2-.011): box((.022,d,h),wd,p,(x,0,h/2),r=.002)
    box((w,.008,h),wb,p,(0,d/2,h/2),r=0); rnd=random.Random(3); cs=list(COL)
    x=-w/2+.05
    while x<-.05: 
        t=rnd.uniform(.014,.034); hh=rnd.uniform(.24,.33); book(.2,hh,t,rnd.choice(cs),p,(x+t/2,-.03,h/2+.011+hh/2),(0,rnd.uniform(-.015,.015),0)); x+=t+.0015
    for k,c in enumerate(('orange','sky')):   # bins
        q=empty('bin',p,(.165+k*.29,-.02,.061)); m=pl(c)
        o=shape([rrect(.25,.24,.03),rrect(.242,.232,.027)[::-1]],.2,m,q,(0,0,.1),bev=.0015); box((.244,.234,.006),m,q,(0,0,.004),r=.002)
        for i in range(9): box((.05,.05,.05),pl(rnd.choice(cs[:6])),q,(rnd.uniform(-.08,.08),rnd.uniform(-.07,.07),.13+rnd.uniform(0,.07)),(rnd.random()*3,rnd.random()*3,rnd.random()*3),r=.005,seg=3)
    x=.05
    while x<.36:
        t=rnd.uniform(.014,.03); hh=rnd.uniform(.22,.31); book(.2,hh,t,rnd.choice(cs),p,(x+t/2,-.03,h/2+.011+hh/2)); x+=t+.0015
    book(.2,.27,.026,'red',p,(x+.045,-.03,h/2+.011+.128),(0,-.27,0))
    x=-w/2+.06
    for i in range(3): book(.21,.29,.03,('green','yellow','blue')[i],p,(-.4,-.02,.078+.031*i),(0,math.pi/2,rnd.uniform(-.15,.15)))
    globe((gx,0,h+.011),p); return p
def plant(loc,parent=None,s=1,seed=2):
    p=empty('plant',parent,loc); p.scale=(s,s,s); terr=mat('pot','#F0EFEA',rough=.4,coat=.2); soil=mat('soil','#2C1D13',rough=1,bump=1,bscale=200)
    lathe([(0,0),(.062,0),(.066,.004),(.085,.14),(.084,.146),(.078,.146),(.072,.12),(0,.12)],terr,p); lathe([(0,.121),(.071,.121),(.071,.12)],soil,p); rnd=random.Random(seed)
    lf=mat('leaf','#3F8A35',rough=.42,sss=.1,coat=.1,rvar=.1); st=mat('stem','#5C8A3B',rough=.6)
    for i in range(16):
        a=i*2.4+rnd.random()*.4; L=rnd.uniform(.17,.33); lean=rnd.uniform(.25,.95); top=Vector((math.cos(a)*L*lean,math.sin(a)*L*lean,.12+L*(1.15-lean*.55))); b=Vector((math.cos(a)*.015,math.sin(a)*.015,.12)); mid=(b+top)/2+Vector((0,0,.05))
        tube([b,mid,top],.0022,st,p,fil=.1); bm=bmesh.new(); N=10; W=rnd.uniform(.038,.058); LL=W*2.3; g=[]
        for k in range(N+1):
            t=k/N; wd=W*math.sin(math.pi*min(1,t**.7))**.8*(1-.25*t) if 0<t<1 else 0.0004; g.append([bm.verts.new((wd*u,t*LL,-.35*LL*t*t+.25*abs(u)*wd)) for u in(-1,-.5,0,.5,1)])
        for k in range(N):
            for j in range(4): bm.faces.new((g[k][j],g[k][j+1],g[k+1][j+1],g[k+1][j]))
        l=frombm(bm,'leaf',lf,p,top,(rnd.uniform(-.1,.4),0,a-math.pi/2)); smooth(l,180); subsurf(l,1)
    return p
def star(r1,r2,n=5): return [(math.sin(math.pi*i/n)*(r1 if i%2==0 else r2),math.cos(math.pi*i/n)*(r1 if i%2==0 else r2)) for i in range(2*n)]
def roundpts(pts,r): return [(v.x,v.y) for v in fillet([(x,y,0) for x,y in pts],r,5,True)]
def cloud(): 
    P=[]; 
    for cx,cy,r,a,b in((.5,0,.28,-90,70),(.16,.22,.36,40,150),(-.32,.12,.3,60,200),(-.5,-.06,.22,130,270)):
        for k in range(12): t=math.radians(a+(b-a)*k/11); P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
