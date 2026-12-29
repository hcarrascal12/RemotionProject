import sys, time
from props import *
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
SHOT=argv[0]; FR=argv[1]; PCT=int(argv[2]); SPP=int(argv[3]); OUT=argv[4]
FPS=24; LEN=dict(A=132,B=118,C=122,D=82,E=127,F=139)[SHOT]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; random.seed(7)
XL,XR,YB,YF,ZC=-2.2,2.7,2.5,-3.4,2.75
SUN=Vector(dict(A=(.80,.36,-.47),B=(.80,.36,-.40),C=(.80,.42,-.15),D=(.80,.42,-.19),E=(.80,.42,-.34),F=(.80,.42,-.34))[SHOT]).normalized()
# ------------------------------------------------ room
def room():
    wall=texmat('wall','painted_plaster_wall',size=2.2,tint='#8FCDEB',gain=2.15,rough=.7,bump=.05,dist=.001,flat=(.16,.86)); white=mat('trim','#F2F3F2',rough=.4,coat=.1,rvar=.06)
    fl=texmat('floor','laminate_floor_02',size=1.9,gain=1.35,sat=1.05,rough=.34,bump=.12,coat=.12,dist=.001,rot=math.pi/2)
    ce=mat('ceil','#F4F5F4',rough=.9)
    cx=(XL+XR)/2; w=XR-XL; box((w+.4,YB-YF+.4,.05),fl,None,(cx,(YB+YF)/2,-.025),r=0); box((w+.4,YB-YF+.4,.05),ce,None,(cx,(YB+YF)/2,ZC+.025),r=0)
    box((w+.4,.1,ZC),wall,None,(cx,YB+.05,ZC/2),r=0); box((.1,YB-YF,ZC),wall,None,(XR+.05,(YB+YF)/2,ZC/2),r=0); box((w+.4,.1,ZC),wall,None,(cx,YF-.05,ZC/2),r=0)
    z0,z1=.78,2.32; wins=((-1.75,-.25),(.25,1.75))
    L=lambda y0,y1,a,b: box((.16,y1-y0,b-a),wall,None,(XL-.08,(y0+y1)/2,(a+b)/2),r=0)
    L(YF,YB,0,z0); L(YF,YB,z1,ZC); L(YF,-1.75,z0,z1); L(-.25,.25,z0,z1); L(1.75,YB,z0,z1)
    for a,b in wins:
        m=(a+b)/2
        for y in(a+.02,m,b-.02): box((.05,.045,z1-z0),white,None,(XL-.08,y,(z0+z1)/2),r=.004)
        for z in(z0+.02,z0+(z1-z0)*.68,z1-.02): box((.05,b-a,.045),white,None,(XL-.08,m,z),r=.004)
        box((.24,b-a+.08,.03),white,None,(XL-.03,m,z0-.012),r=.006)
        for y in(a-.03,b+.03): box((.02,.06,z1-z0+.12),white,None,(XL+.008,y,(z0+z1)/2),r=.004)
        box((.02,b-a+.12,.06),white,None,(XL+.008,m,z1+.03),r=.004)
        light('AREA',(XL+.02,m,(z0+z1)/2),(XL+2,m+.2,1.1),34,(1,.97,.93),1.35,1.4)
    box((w,.014,.09),white,None,(cx,YB-.007,.045),r=.003); box((.014,YB-YF,.09),white,None,(XL+.007,(YB+YF)/2,.045),r=.003); box((.014,YB-YF,.09),white,None,(XR-.007,(YB+YF)/2,.045),r=.003)
    light('SUN',(0,0,5),Vector((0,0,5))+SUN,7.2,(1,.80,.56),angle=math.radians(.9))
    light('AREA',(cx,-1.6,ZC-.05),(cx,-1.2,0),30,(1,.95,.88),2.8,2.2)
    wd=bpy.data.worlds.new('W'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(R+'/hdri/palermo_park.exr')
    mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,0,math.radians(150)); nt.links.new(tc.outputs['Generated'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],e.inputs['Vector']); nt.links.new(e.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=1.7
GOBO=[]
def leaves(target,dist=2.2,n=42,spread=.75,seed=5,size=.085):
    """branch outside the window: soft moving leaf shadows in the sun patch"""
    rnd=random.Random(seed); c=Vector(target)-SUN*((Vector(target).x-XL)/SUN.x+dist*.35); g=empty('gobo',loc=c); lf=mat('gleaf','#2F6B2A',rough=.6); g.rotation_mode='XYZ'
    u=SUN.cross(Vector((0,0,1))).normalized(); v=u.cross(SUN)
    for i in range(n):
        p=u*rnd.gauss(0,spread)+v*rnd.gauss(.2,spread*.7)+SUN*rnd.uniform(-.3,.3); s=size*rnd.uniform(.7,1.5)
        o=shape([[(math.sin(a)*s*.42*(1-.3*math.cos(a)),-math.cos(a)*s) for a in [k*math.pi/9 for k in range(18)]]],.001,lf,g,p,(SUN.to_track_quat('Z','Y').to_euler().x+rnd.uniform(-.6,.6),rnd.uniform(-.6,.6),rnd.uniform(0,6.3)),bev=0,smoothp=True); GOBO.append((meshed(o),rnd.random()*6.3))
    for o,_ in GOBO: o['r0']=list(o.rotation_euler); o.visible_camera=False
    def upd(t):
        g.rotation_euler=(.03*math.sin(t*1.1),.025*math.sin(t*.8+1),.02*math.sin(t*1.4))
        for o,ph in GOBO: r=o['r0']; o.rotation_euler=(r[0]+.16*math.sin(t*2.1+ph),r[1]+.16*math.sin(t*1.7+ph*2),r[2]+.05*math.sin(t*1.2+ph))
    return upd
def paper(loc,rot,parent=None,w=.30,h=.22,img='dibujo.png',curl=.006,name='sheet'):
    bm=bmesh.new(); n=16; uv=bm.loops.layers.uv.new(); g=[[bm.verts.new(((i/n-.5)*w,(j/n-.5)*h,curl*((2*i/n-1)**2*(2*j/n-1)**2)*2.2+.0006)) for j in range(n+1)] for i in range(n+1)]
    for i in range(n):
        for j in range(n):
            f=bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
            for l,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): l[uv].uv=(a/n,b/n)
    return frombm(bm,name,imgmat('draw_'+img,A+img),parent,loc,rot)
def whiteboard(cx,cz,w=1.9,h=1.15):
    p=empty('wb',loc=(cx,YB,cz)); al=mat('alu',(.80,.81,.83),rough=.3,metal=1,rvar=.05); b=mat('wbface','#F3F5F6',rough=.14,coat=.5,rvar=.05)
    box((w,.014,h),b,p,(0,-.009,0),r=0)
    for z in(-h/2,h/2): box((w+.03,.026,.028),al,p,(0,-.013,z),r=.004)
    for x in(-w/2,w/2): box((.028,.026,h+.03),al,p,(x,-.013,0),r=.004)
    box((w*.6,.07,.012),al,p,(0,-.045,-h/2-.02),r=.004); box((w*.6,.008,.02),al,p,(0,-.078,-h/2-.014),r=.003)
    for i,c in enumerate(('red','blue','green')):
        x=-.32+i*.17; cyl(.0085,.105,pl('white'),p,(x,-.05,-h/2-.005),(0,math.pi/2,.05*i)); cyl(.0092,.04,pl(c),p,(x+.066,-.05+.003*i,-h/2-.005),(0,math.pi/2,.05*i))
    box((.13,.05,.032),pl('blue'),p,(.33,-.05,-h/2+.002),r=.006); box((.128,.048,.012),mat('felt',(.12,.12,.13),rough=1,sheen=.4),p,(.33,-.05,-h/2-.012),r=.002); return p
def magnet(ch,c,size,x,z,rz,parent=None):
    p=empty('mag',parent,(x,YB-.026,z),(math.pi/2,0,0)); q=empty('m2',p,rot=(0,0,rz)); o=text(ch,size,.017,pl(c),q,font='fredoka',bev=.0035,bres=4,off=.0015); meshed(o); return p
def foamword(s,cx,cz,size,y=None,font='baloo',cols=('red','yellow','blue','green','orange','pink','teal','purple'),gap=.62,arc=0,depth=.008):
    rnd=random.Random(1); W=[]; 
    from PIL import ImageFont
    f=ImageFont.truetype(A+font+'.ttf',1000); tot=0; k=size/1000
    for ch in s: a=f.getlength(ch)*k+size*.035; W.append(a); tot+=a
    x=cx-tot/2
    for i,ch in enumerate(s):
        if ch!=' ':
            u=(x+W[i]/2-cx)/(tot/2); r=rnd.uniform(-.05,.05)
            bk=text(ch,size,.005,foam('white'),None,(x+W[i]/2,(y or YB)-.004,cz+arc*(1-u*u)),(math.pi/2,r,0),font=font,bev=.0008,off=size*.028); meshed(bk)
            meshed(text(ch,size,depth,foam(cols[i%len(cols)]),None,(x+W[i]/2,(y or YB)-.009,cz+arc*(1-u*u)),(math.pi/2,r,0),font=font,bev=.0012))
        x+=W[i]
def deco(paths,c,size,x,z,rz=0,out=True,y=0):
    if out: o=shape(paths,.004,foam('white'),None,(x,YB-.003-y,z),(math.pi/2,rz,0),bev=.0008,scale=size*1.09); meshed(o)
    return meshed(shape(paths,.007,foam(c),None,(x,YB-.008-y,z),(math.pi/2,rz,0),bev=.0012,scale=size))
def disc(r=1,n=48): return [(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n)) for i in range(n)]
FLAGS=[]
def bunting(x0,x1,y,z,sag=.16,n=11,seed=1):
    cs=('red','yellow','sky','green','orange','pink','blue'); pts=[(x0+(x1-x0)*i/40,y,z-sag*(1-(2*i/40-1)**2)) for i in range(41)]; tube(pts,.0022,mat('string','#EDE8DD',rough=.9),fil=0,n=4)
    for i in range(n):
        u=(i+.5)/n; h=empty('fl',loc=(x0+(x1-x0)*u,y,z-sag*(1-(2*u-1)**2)-.002)); o=shape([roundpts([(-.085,0),(.085,0),(0,-.2)],.008)],.0016,foam(cs[(i+seed)%7]),h,rot=(math.pi/2,0,0),bev=.0003); meshed(o); FLAGS.append((h,i*.9+seed))
def flags(t):
    for h,ph in FLAGS: h.rotation_euler=(.10*math.sin(t*1.6+ph)+.05*math.sin(t*2.7+ph*1.7),0,.05*math.sin(t*1.1+ph))
def logo_paths():
    d=json.load(open(A+'logo.json')); P=[]
    for q in d['paths']:
        xs=[p[0] for p in q]; ys=[p[1] for p in q]
        if max(xs)-min(xs)>.99 and max(ys)-min(ys)>d['aspect']*.98: continue
        P.append(q)
    return P,d['aspect']
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); link(co); sc.camera=co; cam.dof.use_dof=True; cam.clip_start=.02; cam.sensor_width=36; cam.dof.aperture_blades=9
def look(loc,tgt,lens,foc,f,roll=0):
    co.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); co.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler(); cam.lens=lens; cam.dof.focus_distance=(Vector(foc)-Vector(loc)).length if not isinstance(foc,(int,float)) else foc; cam.dof.aperture_fstop=f
ease=lambda t:t*t*(3-2*t); lerp=lambda a,b,t:tuple(x+(y-x)*t for x,y in zip(a,b)); clamp=lambda x:max(0,min(1,x))
def wallset(full=True):
    foamword('BIENVENIDOS',.25,2.23,.23,arc=.05)
    deco([cloud()],'sky',.2,-1.55,2.2); deco([star(1,.5)],'yellow',.11,1.72,2.02,.2); deco([star(1,.5)],'pink',.075,1.95,1.72,-.2)
room(); exposure=dict(A=.5,B=.3,C=.12,D=.15,E=.28,F=.28)[SHOT]
# ------------------------------------------------ shots
if SHOT=='A':
    wallset(); whiteboard(.25,1.47); shelf((1.95,YB-.19,0)); plant((XL+.10,-1.1,.785),s=.8); plant((1.62,YB-.2,.991),s=.85,seed=8)
    for x,z,c,ch,r in((-.45,1.72,'red','1',.05),(-.33,1.70,'blue','2',-.08),(-.2,1.73,'green','3',.04)): magnet(ch,c,.12,x,z,r)
    paper((.95,YB-.018,1.62),(math.pi/2,-.04,0),w=.34,h=.25); paper((.95,YB-.018,1.28),(math.pi/2,.03,0),w=.34,h=.25,img='dibujo.png')
    table((-.35,.95,0),.03); table((.95,.35,0),-.06)
    for x,y,r in((-.68,.42,math.pi+.08),(-.06,.40,math.pi-.12),(-.62,1.45,.05),(.0,1.47,-.1),(.66,-.18,math.pi+.1),(1.24,-.20,math.pi-.06),(.72,.86,.1),(1.28,.84,-.05)): chair((x,y,0),r)
    paper((-.55,.86,.541),(0,0,.12)); paper((.80,.28,.541),(0,0,-.1)); cup((-.12,1.02,.54)); cup((1.18,.40,.54),c='#F4B31A'); rnd=random.Random(2); cs=['red','yellow','blue','green','orange','purple','pink','sky']
    for k,(bx,by) in enumerate(((-.12,1.02),(1.18,.40))):
        for i in range(8): a=i*.785+.3; pencil(cs[(i+k)%8],None,(bx+.012*math.cos(a),by+.012*math.sin(a),.549),(.15*math.sin(a)*-1,.15*math.cos(a),0))
    for i in range(7): crayon(cs[i],None,(-.35+rnd.uniform(-.07,.16),.74+rnd.uniform(-.03,.05),.546),(math.pi/2,0,rnd.uniform(0,6)))
    for i,(c,l) in enumerate(zip(('red','yellow','blue'),'CEI')): block(l,c,(.98+i*.068,.50,.572),(0,0,(-.08,.05,-.03)[i]))
    rug=mat('rug','#3E8FC4',rough=1,sheen=.6,bump=.9,bscale=260); cyl(.78,.014,rug,None,(.05,-1.15,.007),bev=.004,n=96); cyl(.62,.0152,mat('rug2','#F3EBDD',rough=1,sheen=.6,bump=.9,bscale=260),None,(.05,-1.15,.0076),bev=.004,n=96); cyl(.44,.0164,mat('rug3',YEL,rough=1,sheen=.6,bump=.9,bscale=260),None,(.05,-1.15,.0082),bev=.004,n=96)
    for i,(x,y,c,l,r) in enumerate(((-.22,-1.0,'green','A',.4),(-.13,-1.08,'red','B',-.3),(-.17,-1.03,'blue','C',.15))): block(l,c,(x,y,.047 if i<2 else .109),(0,0,r))
    backpack('#14284B','#4FB4E3',(.62,-1.0,.012),(math.radians(-7),0,.35))
    bunting(XL,.35,1.2,2.66,seed=1); bunting(.35,XR,1.2,2.66,seed=4); bunting(XL,XR,-.2,2.70,.2,n=19,seed=2)
    lv=leaves((-.1,-.3,.1),n=36,spread=.9)
    def upd(f):
        t=f/(LEN-1); s=ease(t)*.55+t*.45; look(lerp((.62,-3.25,.98),(.34,-2.35,1.06),s),lerp((-.02,1.2,1.10),(.02,1.4,1.17),s),31,(.0,.7,.7),2.8); flags(f/FPS); lv(f/FPS)
elif SHOT=='B':
    wallset(); whiteboard(.25,1.47); shelf((1.95,YB-.19,0)); T0=(0,0,0); table(T0); H=.541; table((.9,1.5,0)); chair((.6,1.0,0),math.pi); chair((-.35,.62,0),.1); chair((.3,.60,0),-.12)
    bunting(XL,XR,1.6,2.62,seed=3)
    paper((-.13,-.13,H),(0,0,.16),w=.30,h=.22); paper((.20,.10,H-.0002),(0,0,-.35),w=.30,h=.22,img='dibujo.png'); cs=['red','yellow','blue','green','orange','purple','pink','sky']; cup((-.17,.13,.54))
    for i in range(9): a=i*.70+.3; pencil(cs[i%8],None,(-.17+.013*math.cos(a),.13+.013*math.sin(a),.549),(-.17*math.sin(a),.17*math.cos(a),a),L=.175-.012*(i%3))
    for c,x,y,r in(('red',.115,-.205,1.2),('yellow',.145,-.165,.6),('green',.06,-.235,2.2),('purple',.21,-.12,-.4),('orange',.245,-.19,1.9),('pink',-.30,-.02,.3),('sky',-.02,-.262,1.45)): crayon(c,None,(x,y,H+.0048),(math.pi/2,0,r))
    pencil('blue',None,(-.24,-.235,H+.0036),(0,math.pi/2,.5)); s=.064; X,Y=.085,.045
    b1=block('I','blue',(X+.002,Y,H+s/2),(0,0,.10),s); b2=block('E','yellow',(X-.003,Y+.002,H+s*1.5),(0,0,-.07),s); b3=block('C','red',(X,Y,H+s*2.5),(0,0,.05),s)
    lv=leaves((0,0,.55),n=30,spread=.6,seed=9)
    def upd(f):
        t=f/(LEN-1); s=t; look(lerp((.30,-.62,.80),(.02,-.60,.755),s),lerp((.03,.02,.60),(.045,.03,.625),s),50,(X,Y-s*0-.03,.63),3.2)
        land=82; z0=H+.064*2.5; u=f/FPS; L=land/FPS
        if u<L: h=max(0,.5*3.2*((L-u)**2)); z=h; r=.35*(L-u)
        else: q=u-L; z=max(0,.011*math.sin(math.pi*q/.14)) if q<.14 else (max(0,.003*math.sin(math.pi*(q-.14)/.09)) if q<.23 else 0); r=.03*math.exp(-q*14)*math.sin(q*50)
        b3.location=(X,Y,z0+z); b3.rotation_euler=(r*.5,r*.35,.05+r); k=0 if u<L else math.exp(-(u-L)*13)*math.sin((u-L)*60); b2.rotation_euler=(0,0,-.07+.02*k); lv(u)
elif SHOT=='C':
    P,asp=logo_paths(); W=.92; zc=1.75; cx=.35; ac=mat('acrylic',LOGO,rough=.12,coat=.8,sss=.05,spec=.6); g=empty('sign',loc=(cx,YB-.052,zc),rot=(math.pi/2,0,0)); meshed(shape([rrect(1.16,1.06,.06,12)],.022,mat('lacquer','#F7F8F8',rough=.28,coat=.4,rvar=.05),g,(0,-.115,-.031),bev=.003,bres=3)); [cyl(.011,.006,mat('bolt2',(.7,.7,.72),rough=.22,metal=1),g,(sx*.545,-.115+sy*.495,-.018),bev=.0015,n=32) for sx in(-1,1) for sy in(-1,1)]; o=shape(P,.018,ac,g,bev=.0014,scale=W,bres=3); meshed(o)
    na=mat('acnavy',NAVY,rough=.16,coat=.7); 
    for s,z in(('Centro de',-.425),('Educación Integral',-.525)): meshed(text(s,.104,.014,na,g,(0,z,-.002),font='fredoka',bev=.0012,bres=3))
    shelf((.35,YB-.19,0),w=1.5,h=.78,gx=-.63); plant((.92,YB-.2,.792),s=.95,seed=8); p=plant((-.75,1.05,.62),s=1.5,seed=4)
    for i,(c,l) in enumerate(zip(('red','yellow','blue'),'CEI')): block(l,c,(.30+i*.072,YB-.25,.823),(0,0,(-.1,.06,-.04)[i]),.066)
    deco([star(1,.5)],'yellow',.08,-.42,2.18,.2); deco([star(1,.5)],'pink',.055,1.12,2.13,-.2); bunting(XL,XR,2.2,2.72,seed=3); lv=leaves((.35,YB,1.6),n=34,spread=.62,seed=12,size=.10)
    def upd(f):
        t=f/(LEN-1); look(lerp((-.12,-.28,1.40),(.38,-.22,1.48),ease(t)*.6+t*.4),lerp((.31,YB,1.47),(.35,YB,1.48),t),41,(cx,YB,1.7),2.0); flags(f/FPS); lv(f/FPS)
elif SHOT=='D':
    cz=1.40; cx=.2; whiteboard(cx,cz,1.9,1.16); chair((-.12,2.05,0),math.pi+.1); chair((.45,2.02,0),math.pi-.1); table((.2,1.55,0)); cup((-.05,1.6,.54)); block('A','red',(.35,1.55,.572),(0,0,.3)); block('B','green',(.43,1.57,.572),(0,0,-.2))
    cs=['red','yellow','blue','green','orange','purple','pink','teal']
    for i in range(8): a=i*.78; pencil(cs[i],None,(-.05+.012*math.cos(a),1.6+.012*math.sin(a),.549),(-.15*math.sin(a),.15*math.cos(a),0))
    from PIL import ImageFont
    F=ImageFont.truetype(A+'fredoka.ttf',1000); M=[]; rnd=random.Random(6); n=0
    for ln,(s,size,z,t0,dt) in enumerate((('MATRÍCULAS',.150,cz+.30,.18,.085),('ABIERTAS',.172,cz+.115,.95,.075),('2027',.36,cz-.19,1.62,.13))):
        w=[F.getlength(c)*size/1000+size*.05 for c in s]; x=cx-sum(w)/2
        for i,c in enumerate(s): m=magnet(c,cs[(n*3+ln)%8] if ln<2 else ('red','yellow','blue','green')[i],size,x+w[i]/2,z+rnd.uniform(-.005,.005),rnd.uniform(-.07,.07)); M.append((m,m.location.copy(),t0+i*dt,rnd.uniform(-1,1))); x+=w[i]; n+=1
    lv=leaves((.2,YB,1.4),n=26,spread=.7,seed=3)
    def upd(f):
        t=f/(LEN-1); look(lerp((.46,-.08,1.33),(.26,.16,1.36),ease(t)*.5+t*.5),lerp((.2,YB,1.38),(.2,YB,1.385),t),41,(cx,YB-.03,cz),2.8); u=f/FPS
        for m,l,t0,r in M:
            q=(u-t0)/.26; 
            if q<0: m.location=(l.x,l.y,-40)
            elif q<1: e=clamp(q)**2.0; m.location=(l.x+.10*r*(1-e),l.y-.55*(1-e),l.z-.12*(1-e)); m.rotation_euler=(math.pi/2+.5*(1-e),.5*r*(1-e),.6*r*(1-e))
            else: k=math.exp(-(u-t0-.26)*18)*math.sin((u-t0-.26)*70); m.location=l; m.rotation_euler=(math.pi/2,.10*r*k,0)
        lv(u)
elif SHOT in 'EF':
    xs=[-1.35,-.80,-.25,.30,.85]; cols=[('#D8322B','#F4B31A'),('#1F6FC4','#4FB4E3'),('#3C9B45','#F4B31A'),('#E8648F','#7A4BA8')]; y=YB-.36
    if SHOT=='F': xs=[-.25,.30,.85,]; 
    for i,x in enumerate(xs): chair((x,y+(.012,-.01,.006,-.008,0)[i],0),(.03,-.05,.04,-.02,.0)[i])
    bags=cols if SHOT=='E' else cols[2:]
    for i,(a,b) in enumerate(bags): backpack(a,b,(xs[i]+(.005,-.01,.008,0)[i],y-.005,.312),(math.radians(-9),0,(.06,-.1,.05,-.06)[i]),seed=i+(1 if SHOT=='E' else 3))
    ex=xs[-1]; hooks=[deco([star(1,.5)],c,.062,x,1.02,r) for x,c,r in zip(xs,('yellow','pink','sky','orange','yellow'),(.1,-.15,.1,-.1,.0))]
    if SHOT=='E':
        for i,(x,im) in enumerate(((-1.35,0),(-.80,1),(-.25,0),(.30,1))): paper((x,YB-.004,1.40),(math.pi/2,(.04,-.05,.03,-.04)[i],0),w=.36,h=.264)
        deco([cloud()],'white',.2,.86,1.52)
    foamword('1 2 3 4 5 6 7',-.1,1.86,.2) if SHOT=='E' else None
    block('C','red',(ex+.36,y+.10,.0315),(0,0,.3)); block('E','yellow',(ex+.43,y+.03,.0315),(0,0,-.25)); block('I','blue',(ex+.392,y+.07,.094),(0,0,.1))
    lv=leaves((ex,YB,.75 if SHOT=='E' else .95),n=40,spread=.8,seed=21,size=.095)
    def upd(f):
        t=f/(LEN-1)
        if SHOT=='E': s=ease(t)*.75+t*.25; x=-1.15+(ex-.06+1.15)*s; look((x-.10,YB-2.05,.72),(x+.06,YB-.2,.655),43,(x,y-.05,.5),2.4)
        else: s=ease(t)*.5+t*.5; look(lerp((ex-.34,YB-2.55,.80),(ex-.16,YB-2.18,.82),s),lerp((ex-.02,YB-.2,.93),(ex,YB-.2,.95),s),40,(ex,y,.45),2.4)
        lv(f/FPS+3)
# ------------------------------------------------ render
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=PCT; r.fps=FPS; r.use_persistent_data=True; r.threads_mode='AUTO'
cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=(os.environ.get('DN','1')=='1'); cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.denoising_prefilter='FAST'; cy.denoising_quality=os.environ.get('DQ','HIGH')
cy.max_bounces=4; cy.diffuse_bounces=int(os.environ.get('DB','2')); cy.glossy_bounces=2; cy.transmission_bounces=2; cy.sample_clamp_indirect=2.5; cy.sample_clamp_direct=12; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.blur_glossy=1; cy.use_light_tree=os.environ.get('LT','1')=='1'; cy.seed=0
sc.view_settings.view_transform='AgX'; 
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
sc.view_settings.exposure=float(os.environ.get('EXPO',exposure)); r.image_settings.file_format='JPEG' if OUT.endswith('j') else 'PNG'; r.image_settings.quality=96
os.makedirs(OUT,exist_ok=True)
if FR=='all': fr=range(LEN)
elif '-' in FR: a,b=map(int,FR.split('-')); fr=range(a,min(b,LEN-1)+1)
else: fr=[int(x) for x in FR.split(',')]
for f in fr:
    p=f'{OUT}/{SHOT}_{f:04d}'; ext='.jpg' if OUT.endswith('j') else '.png'
    if OUT=='r' and os.path.exists(p+ext): continue
    t0=time.time(); upd(f); cy.seed=f; r.filepath=p; bpy.ops.render.render(write_still=True); print(f'FRAME {SHOT} {f} {time.time()-t0:.1f}s',flush=True)
