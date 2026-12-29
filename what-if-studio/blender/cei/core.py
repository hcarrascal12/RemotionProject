"""salon del CEI: cuarto, tablero, letras, imanes, logo. Lo usan scene2.py y los planos nuevos"""
import os
from props import *
sc=None; SUN=Vector((.80,.36,-.47)).normalized(); XL,XR,YB,YF,ZC=-2.2,2.7,2.5,-3.4,2.75
def begin(sun):
    global sc,SUN
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; random.seed(7); SUN=Vector(sun).normalized(); bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'; return sc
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
        for z in(z0+.02,z0+(z1-z0)*.68,z1-.02): box((.044,b-a,.041),white,None,(XL-.08,m,z),r=.004)
        box((.24,b-a+.08,.03),white,None,(XL-.03,m,z0-.012),r=.006)
        for y in(a-.03,b+.03): box((.02,.06,z1-z0+.12),white,None,(XL+.008,y,(z0+z1)/2),r=.004)
        box((.024,b-a+.128,.066),white,None,(XL+.008,m,z1+.032),r=.004)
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
    for x in(-w/2,w/2): box((.026,.0235,h+.026),al,p,(x,-.013,0),r=.004)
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
ease=lambda t:t*t*(3-2*t); lerp=lambda a,b,t:tuple(x+(y-x)*t for x,y in zip(a,b)); clamp=lambda x:max(0,min(1,x))
def wallset(full=True):
    foamword('BIENVENIDOS',.25,2.23,.23,arc=.05)
    deco([cloud()],'sky',.2,-1.55,2.2); deco([star(1,.5)],'yellow',.11,1.72,2.02,.2); deco([star(1,.5)],'pink',.075,1.95,1.72,-.2)
