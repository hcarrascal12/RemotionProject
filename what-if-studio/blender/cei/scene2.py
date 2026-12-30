"""version 2 del comercial: 13 planos con un avioncito de papel como hilo. scene2.py PLANO CUADROS PORCENTAJE MUESTRAS CARPETA"""
import sys,time,os
import numpy as np
from scipy.interpolate import CubicSpline
import core; from core import *
argv=sys.argv[1:]; SHOT=int(argv[0]); FR=argv[1]; PCT=int(argv[2]); SPP=int(argv[3]); OUT=argv[4]
FPS=24; LENS=[62,70,38,36,44,48,74,30,52,38,30,59,139]; LEN=LENS[SHOT-1]
SUNS={1:(.80,.36,-.47),2:(.80,.30,-.36),3:(.80,.36,-.40),4:(.80,.36,-.40),5:(.80,.36,-.40),6:(.80,.42,-.15),7:(.80,.42,-.15),8:(.80,.42,-.19),9:(.80,.42,-.19)}
EXPO={1:.12,2:.45,3:.25,4:.3,5:.3,6:.1,7:.12,8:.15,9:.15,10:.25,11:.2,12:.25,13:.28}
sc=begin(SUNS.get(SHOT,(.80,.42,-.34))); core.room()
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); link(co); sc.camera=co; cam.dof.use_dof=True; cam.clip_start=.01; cam.sensor_width=36; cam.dof.aperture_blades=9; co.rotation_mode='QUATERNION'
ANIM=[]; UPD=[]
def track(o):
    if o not in ANIM: ANIM.append(o)
    return o
def spl(keys): t=[k[0] for k in keys]; return CubicSpline(t,np.array([np.atleast_1d(np.array(k[1],float)) for k in keys]),bc_type='natural') if len(keys)>2 else (lambda x,a=np.atleast_1d(np.array(keys[0][1],float)),b=np.atleast_1d(np.array(keys[-1][1],float)),t0=t[0],t1=t[-1]: a+(b-a)*(x-t0)/(t1-t0))
def wob(t,s): return math.sin(t*1.7+s)*.5+math.sin(t*3.1+s*2.3)*.3+math.sin(t*5.3+s*3.7)*.2
def camera(keys,shake=.004,rsh=.0025):
    """keys: (cuadro, posicion, objetivo, lente, foco, f, giro)"""
    S=[spl([(k[0],k[i]) for k in keys]) for i in range(1,7)]; last=[None]
    def u(f):
        t=f/FPS; loc=Vector(S[0](f)); loc+=Vector((wob(t,1),wob(t,2),wob(t,3)))*shake; tg=Vector(S[1](f)); q=(tg-loc).to_track_quat('-Z','Y')@Quaternion((0,0,1),float(S[5](f)[0])+wob(t,4)*rsh)@Quaternion((1,0,0),wob(t,5)*rsh)@Quaternion((0,1,0),wob(t,6)*rsh)
        if last[0] is not None and last[0].dot(q)<0: q.negate()
        last[0]=q.copy(); co.location=loc; co.rotation_quaternion=q; cam.lens=float(S[2](f)[0]); fw=q@Vector((0,0,-1)); cam.dof.focus_distance=max(.03,(Vector(S[3](f))-loc).dot(fw)); cam.dof.aperture_fstop=max(.7,float(S[4](f)[0]))
    UPD.append(u)
def fly(keys,land=None,roll=1.0,flut=.05):
    """avion por los puntos dados; se inclina en las curvas"""
    o=track(paperplane()); o.rotation_mode='QUATERNION'; S=spl(keys); last=[None]; h=.5
    def u(f):
        g=min(f,land[0]) if land else f; p=Vector(S(g)); v=(Vector(S(g+h))-Vector(S(g-h)))/(2*h); a=(Vector(S(g+h))+Vector(S(g-h))-2*p)/(h*h); 
        if v.length<1e-6: v=Vector((0,1,0))
        d=v.normalized(); side=d.cross(Vector((0,0,1))).normalized(); up=side.cross(d); bank=max(-1.1,min(1.1,a.dot(side)*FPS*FPS/9.8*roll*.55)); t=f/FPS
        q=Matrix((side,d,up)).transposed().to_quaternion()@Quaternion((0,1,0),bank+flut*math.sin(t*7))@Quaternion((1,0,0),flut*.7*math.sin(t*5.2+1))
        if land:
            L0,L1,LP,LQ=land; k=max(0,min(1,(f-L0)/(L1-L0))); k=k*k*(3-2*k); p=p.lerp(Vector(LP),k); q=q.slerp(LQ,k)
        if last[0] is not None and last[0].dot(q)<0: q.negate()
        last[0]=q.copy(); o.location=p; o.rotation_quaternion=q
    UPD.append(u); return o
def gobo(*a,vis=False,**k):
    core.leaves(*a,**k); g=core.GOBO[-1][0].parent; track(g); 
    for o,_ in core.GOBO: o.visible_camera=vis
    UPD.append(lambda f:setattr(g,'rotation_euler',(.05*math.sin(f/FPS*1.6),.045*math.sin(f/FPS*1.2+1),.05*math.sin(f/FPS*2.1))))
def flagsup(gust=None):
    for h,_ in core.FLAGS: track(h)
    def u(f):
        t=f/FPS
        for h,ph in core.FLAGS:
            g=1+(gust[1]*math.exp(-((t-gust[0]-h.location.x*.12)/.5)**2) if gust else 0); h.rotation_euler=((.12*math.sin(t*2.6+ph)+.06*math.sin(t*4.3+ph*1.7))*g,0,.07*math.sin(t*1.9+ph)*g)
    UPD.append(u)
def beams(x0=XL+.02,ln=3.2,k=.05):
    """haces de luz suaves desde cada vidrio"""
    m=bpy.data.materials.new('beam'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=nt.nodes.new('ShaderNodeOutputMaterial'); mx=nt.nodes.new('ShaderNodeAddShader'); t=nt.nodes.new('ShaderNodeBsdfTransparent'); e=nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(1,.86,.62,1); uv=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); L(uv.outputs['UV'],sp.inputs[0])
    def mth(op,a,b=None):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=op
        for i,z in enumerate((a,b)):
            if z is None: continue
            if isinstance(z,(int,float)): n.inputs[i].default_value=z
            else: L(z,n.inputs[i])
        return n.outputs[0]
    ed=mth('MULTIPLY',mth('MULTIPLY',sp.outputs['Y'],mth('SUBTRACT',1,sp.outputs['Y'])),4); fall=mth('POWER',mth('SUBTRACT',1,sp.outputs['X']),1.4); st=mth('MULTIPLY',mth('MULTIPLY',mth('POWER',ed,1.5),fall),k); L(st,e.inputs['Strength']); L(t.outputs[0],mx.inputs[0]); L(e.outputs[0],mx.inputs[1]); L(mx.outputs[0],o.inputs['Surface'])
    S=core.SUN
    for a,b in((-1.75,-1.02),(-.98,-.25),(.25,.98),(1.02,1.75)):
        for y in np.linspace(a+.1,b-.1,3):
            bm=bmesh.new(); u=bm.loops.layers.uv.new(); z0,z1=.82,2.28; P=[Vector((x0,y,z0)),Vector((x0,y,z1))]; Q=[p+S*ln for p in P]; f=bm.faces.new([bm.verts.new(p) for p in(P[0],Q[0],Q[1],P[1])])
            for l,c in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[u].uv=c
            q=frombm(bm,'beam',m,sm=False); q.visible_shadow=False; q.visible_diffuse=False; q.visible_glossy=False
def tricol(z=None): pass
CS=['red','yellow','blue','green','orange','purple','pink','sky']; rnd=random.Random(2)
def pens(x,y,k=0,z=.54):
    cup((x,y,z),c=SKY if k==0 else '#F4B31A')
    for i in range(8): a=i*.785+.3; pencil(CS[(i+k)%8],None,(x+.012*math.cos(a),y+.012*math.sin(a),z+.009),(-.15*math.sin(a),.15*math.cos(a),0),L=.175-.012*(i%3))
def classroom():
    core.wallset(); core.whiteboard(.25,1.47); shelf((1.95,YB-.19,0)); plant((XL+.10,-1.1,.785),s=.8) if SHOT!=1 else None; plant((1.62,YB-.2,.991),s=.85,seed=8)
    for x,z,c,ch,r in((-.45,1.72,'red','1',.05),(-.33,1.70,'blue','2',-.08),(-.2,1.73,'green','3',.04)): core.magnet(ch,c,.12,x,z,r)
    core.paper((.95,YB-.018,1.62),(math.pi/2,-.04,0),w=.34,h=.25); core.paper((.95,YB-.018,1.28),(math.pi/2,.03,0),w=.34,h=.25)
    table((-.35,.95,0),.03); table((.95,.35,0),-.06)
    for x,y,r in((-.68,.42,math.pi+.08),(-.06,.40,math.pi-.12),(-.62,1.45,.05),(.0,1.47,-.1),(.66,-.18,math.pi+.1),(1.24,-.20,math.pi-.06),(.72,.86,.1),(1.28,.84,-.05)): chair((x,y,0),r)
    core.paper((-.55,.86,.541),(0,0,.12)); core.paper((.80,.28,.541),(0,0,-.1)); pens(-.12,1.02); pens(1.18,.40,1)
    for i in range(7): crayon(CS[i],None,(-.35+rnd.uniform(-.07,.16),.74+rnd.uniform(-.03,.05),.546),(math.pi/2,0,rnd.uniform(0,6)))
    for i,(c,l) in enumerate(zip(('red','yellow','blue'),'CEI')): block(l,c,(.98+i*.068,.50,.572),(0,0,(-.08,.05,-.03)[i]))
    for r,h,n,c in((.78,.014,'rug','#3E8FC4'),(.62,.0152,'rug2','#F3EBDD'),(.44,.0164,'rug3',YEL)): cyl(r,h,mat(n,c,rough=1,sheen=.6,bump=.9,bscale=260),None,(.05,-1.15,h/2),bev=.004,n=96)
    for i,(x,y,c,l,r) in enumerate(((-.22,-1.0,'green','A',.4),(-.13,-1.08,'red','B',-.3),(-.17,-1.03,'blue','C',.15))): block(l,c,(x,y,.047 if i<2 else .109),(0,0,r))
    backpack('#14284B','#4FB4E3',(.62,-1.0,.012),(math.radians(-7),0,.35),v2=True,bottle=True)
    bunting(XL,.35,1.2,2.66,seed=1); bunting(.35,XR,1.2,2.66,seed=4); bunting(XL,XR,-.2,2.70,.2,n=19,seed=2)
bunting=core.bunting
def desk(papers=True):
    core.wallset(); core.whiteboard(.25,1.47); shelf((1.95,YB-.19,0)); table((0,0,0)); table((.9,1.5,0)); chair((.6,1.0,0),math.pi); chair((-.35,.62,0),.1); chair((.3,.60,0),-.12); bunting(XL,XR,1.6,2.62,seed=3)
def chairrow():
    xs=[-1.35,-.80,-.25,.30,.85]; y=YB-.36; cols=[('#D8322B','#F4B31A'),('#1F6FC4','#4FB4E3'),('#3C9B45','#F4B31A'),('#E8648F','#7A4BA8')]
    for i,x in enumerate(xs): chair((x,y+(.012,-.01,.006,-.008,0)[i],0),(.03,-.05,.04,-.02,0)[i])
    for i,(a,b) in enumerate(cols): backpack(a,b,(xs[i]+(.005,-.01,.008,0)[i],y-.005,.312),(math.radians(-9),0,(.06,-.1,.05,-.06)[i]),seed=i+1,v2=True,bottle=i in(1,3))
    for x,c,r in list(zip(xs,('yellow','pink','sky','orange','yellow'),(.1,-.15,.1,-.1,0)))[:4 if SHOT==13 else 5]:   # en el cierre la ultima estrella quedaba detras del texto
        core.deco([star(1,.5)],c,.062,x,1.02,r)
    for i,x in enumerate(xs[:4]): core.paper((x,YB-.004,1.40),(math.pi/2,(.04,-.05,.03,-.04)[i],0),w=.36,h=.264)
    ex=xs[-1]; block('C','red',(ex+.36,y+.10,.0315),(0,0,.3)); block('E','yellow',(ex+.43,y+.03,.0315),(0,0,-.25)); block('I','blue',(ex+.392,y+.07,.094),(0,0,.1)); return xs,y
def rq(yaw,roll,pitch=0): return Quaternion((0,0,1),yaw)@Quaternion((1,0,0),pitch)@Quaternion((0,1,0),roll)
G=lambda k:(LEN-1)*k
if SHOT==1:      # entra volando por la ventana detras del avion
    classroom(); beams(k=.012); flagsup((1.3,2.2)); gobo((-.1,-.3,.1),n=40,spread=.95,vis=True)
    fly([(0,(-3.0,-.98,1.56)),(16,(-2.25,-.64,1.38)),(30,(-1.28,.18,1.42)),(46,(-.62,1.05,1.52)),(62,(-.18,1.75,1.72))],roll=1.2)
    camera([(0,(-3.95,-1.42,1.60),(-2.2,-.60,1.40),24,(-3.0,-.98,1.56),4,-.10),(22,(-2.42,-.62,1.33),(-.6,.5,1.32),23,(-1.8,-.45,1.4),4,.02),(40,(-1.62,-.52,1.26),(.0,1.7,1.24),23,(-.6,.1,1.5),4,.06),(61,(-1.05,-.62,1.18),(.20,2.4,1.30),24,(.2,1.6,1.4),4,.0)],shake=.006)
elif SHOT==2:    # a ras de piso, contraluz hacia las ventanas, y sube
    classroom(); beams(k=.018); flagsup(); gobo((.3,-.6,.1),n=30,spread=.9)
    fly([(0,(-1.9,.9,1.45)),(18,(-.9,.35,1.12)),(36,(.1,-.55,.98)),(52,(1.0,-1.1,.92)),(66,(2.0,-1.5,1.05)),(76,(2.8,-1.7,1.2))],roll=1.0)
    camera([(0,(2.42,-.62,.17),(-2.2,.55,1.02),24,(1.2,-.2,.35),2.4,.05),(34,(1.92,-.95,.24),(-2.2,.45,1.02),24,(.66,-.2,.4),2.6,-.02),(69,(1.30,-1.62,.98),(-1.6,.75,.92),25,(-.2,.4,.6),3.2,.0)],shake=.005)
elif SHOT==3:    # crayones que caen en camara lenta
    desk(); gobo((0,0,.55),n=26,spread=.6,seed=9); core.paper((.02,.02,.541),(0,0,.16)); core.paper((-.24,.16,.5408),(0,0,-.4)); pens(-.13,.20); block('I','blue',(.19,.17,.573),(0,0,.3),.064); block('E','yellow',(.27,.13,.573),(0,0,-.2),.064)
    K=10.; sl=.25; sc.gravity=(0,0,-9.81*K*sl*sl); bpy.ops.rigidbody.world_add(); rb=sc.rigidbody_world; rb.substeps_per_frame=40; rb.solver_iterations=40; rb.point_cache.frame_end=90; Z0=-60.
    def rbd(o,kind,**kw):
        bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=kind)
        for a,b in kw.items(): setattr(o.rigid_body,a,b)
        return o
    fl=rbd(box((14,9,2),None,None,(0,0,Z0-1),r=0),'PASSIVE',collision_shape='BOX',friction=.7,restitution=.45); prox=[]; r3=random.Random(11); N=26
    for i in range(N):
        o=cyl(.049,.9,None,None,(r3.uniform(-1.15,1.15),r3.uniform(-2.0,.7),Z0+.8+i*.17+r3.uniform(0,.2)),(r3.uniform(.6,2.4),r3.uniform(-.8,.8),r3.uniform(0,6.3)),bev=.004,n=20); prox.append(rbd(o,'ACTIVE',collision_shape='CONVEX_HULL',friction=.55,restitution=.38,mass=.06,use_margin=True,collision_margin=.002,linear_damping=.02,angular_damping=.04))
    REC=[]
    for f in range(1,80): sc.frame_set(f); REC.append([(o.matrix_world.translation.copy(),o.matrix_world.to_quaternion()) for o in prox])
    sc.frame_set(1); [bpy.data.objects.remove(o) for o in prox+[fl]]; bpy.ops.rigidbody.world_remove(); cr=[]
    for i in range(N): c=track(crayon(CS[i%8])); c.rotation_mode='QUATERNION'; cr.append(c)
    def u(f):
        g=max(0,min(len(REC)-1.001,f+9)); a=int(g); k=g-a
        for c,(p,q),(p2,q2) in zip(cr,REC[a],REC[a+1]):
            if q.dot(q2)<0: q2=-q2
            w=q.slerp(q2,k); P=p.lerp(p2,k); P=Vector((P.x/K,P.y/K,(P.z-Z0)/K+.5415)); c.rotation_quaternion=w; c.location=P-w@Vector((0,0,.045))
    UPD.append(u); camera([(0,(-.12,-.40,.605),(.0,-.02,.585),46,(-.02,-.12,.56),2.8,-.05),(37,(.09,-.36,.640),(.01,-.04,.562),46,(.02,-.11,.55),2.8,.04)],shake=.0015)
elif SHOT==4:    # cenital que gira; el avion cruza
    desk(); chair((-.28,-.58,0),math.pi+.1); chair((.30,-.56,0),math.pi-.15); gobo((0,0,.55),n=34,spread=.6,seed=9)
    core.paper((-.30,-.10,.541),(0,0,.22)); core.paper((.06,.10,.5412),(0,0,-.18)); core.paper((.36,-.12,.541),(0,0,.45)); pens(.42,.17); pens(-.47,.19,1)
    for i in range(18): crayon(CS[i%8],None,(rnd.uniform(-.46,.46),rnd.uniform(-.25,.24),.5465+.0002*i),(math.pi/2,0,rnd.uniform(0,6.3)))
    for i,(c,l) in enumerate(zip(('red','yellow','blue'),'CEI')): block(l,c,(-.09+i*.07,-.19,.572),(0,0,(-.1,.07,-.05)[i]))
    fly([(-4,(-1.0,-.75,1.02)),(16,(-.02,.02,.94)),(38,(1.15,.55,1.05))],roll=.6)
    camera([(0,(.05,-.10,2.02),(.05,.02,.54),30,(0,0,.6),4,-.62),(35,(.0,-.08,1.50),(.0,.02,.54),30,(0,0,.56),4,.18)],shake=.003)
elif SHOT==5:    # torre C-E-I, orbita baja
    desk(); gobo((0,0,.55),n=30,spread=.6,seed=9); H=.541; core.paper((-.14,-.10,H),(0,0,.16)); core.paper((.22,.12,H-.0002),(0,0,-.35)); pens(-.21,.17)
    for c,x,y,r in(('red',.10,-.17,1.2),('yellow',.16,-.13,.6),('green',-.02,-.20,2.2),('purple',.24,-.08,-.4),('orange',-.20,-.16,1.9)): crayon(c,None,(x,y,H+.0048),(math.pi/2,0,r))
    s=.064; X,Y=.03,.0; block('I','blue',(X+.002,Y,H+s/2),(0,0,.08),s); b2=track(block('E','yellow',(X-.003,Y+.002,H+s*1.5),(0,0,-.07),s)); b3=track(block('C','red',(X,Y,H+s*2.5),(0,0,.04),s)); LND=17
    def u(f):
        t=f/FPS; L=LND/FPS; z0=H+s*2.5
        if t<L: z=.5*2.6*(L-t)**2; r=.5*(L-t)
        else: q=t-L; z=max(0,.010*math.sin(math.pi*q/.13)) if q<.13 else (max(0,.003*math.sin(math.pi*(q-.13)/.08)) if q<.21 else 0); r=.035*math.exp(-q*13)*math.sin(q*50)
        b3.location=(X,Y,z0+z); b3.rotation_euler=(r*.5,r*.35,.04+r); k=0 if t<L else math.exp(-(t-L)*12)*math.sin((t-L)*60); b2.rotation_euler=(0,0,-.07+.025*k)
    UPD.append(u); fly([(18,(-1.4,1.2,.95)),(30,(-.3,.95,.86)),(46,(1.0,1.05,1.05))],roll=.8)
    camera([(0,(-.27,-.36,.60),(X,Y,.655),36,(X,Y-.032,.62),2.4,-.09),(LND,(-.08,-.45,.575),(X,Y,.655),36,(X,Y-.032,.65),2.4,-.03),(43,(.21,-.40,.60),(X,Y,.645),38,(X,Y-.032,.66),2.4,.05)],shake=.0015)
elif SHOT in(6,7):
    P,asp=core.logo_paths(); W=.92; zc=1.75; cx=.35; ac=mat('acrylic',LOGO,rough=.12,coat=.8,sss=.05,spec=.6); g=empty('sign',loc=(cx,YB-.052,zc),rot=(math.pi/2,0,0))
    meshed(shape([rrect(1.16,1.06,.06,12)],.022,mat('lacquer','#F7F8F8',rough=.28,coat=.4,rvar=.05),g,(0,-.115,-.031),bev=.003,bres=3))
    for sx in(-1,1):
        for sy in(-1,1): cyl(.011,.006,mat('bolt2',(.7,.7,.72),rough=.22,metal=1),g,(sx*.545,-.115+sy*.495,-.018),bev=.0015,n=32)
    meshed(shape(P,.018,ac,g,bev=.0014,scale=W,bres=3)); na=mat('acnavy',NAVY,rough=.16,coat=.7)
    for s_,z in(('Centro de',-.425),('Educación Integral',-.525)): meshed(text(s_,.104,.014,na,g,(0,z,-.002),font='fredoka',bev=.0012,bres=3))
    shelf((.35,YB-.19,0),w=1.5,h=.78,gx=-.63); plant((.92,YB-.2,.792),s=.95,seed=8)
    for i,(c,l) in enumerate(zip(('red','yellow','blue'),'CEI')): block(l,c,(.30+i*.072,YB-.25,.823),(0,0,(-.1,.06,-.04)[i]),.066)
    core.deco([star(1,.5)],'yellow',.08,-.42,2.18,.2); core.deco([star(1,.5)],'pink',.055,1.12,2.13,-.2); bunting(XL,XR,2.2,2.72,seed=3); flagsup(); gobo((.35,YB,1.6),n=30,spread=.62,seed=12,size=.10); Yf=YB-.07
    if SHOT==6:
        lt=track(light('AREA',(-.3,1.7,2.1),(.35,YB,1.7),3.5,(1,.93,.82),.25,.6)); UPD.append(lambda f:setattr(lt,'location',(-.45+1.5*f/47,1.75,2.15)))
        camera([(0,(-.24,Yf-.44,1.60),(.06,Yf,1.80),40,(.02,Yf,1.80),1.8,-.08),(24,(.02,Yf-.40,1.62),(.34,Yf,1.76),40,(.30,Yf,1.77),1.8,-.02),(47,(.26,Yf-.48,1.66),(.52,Yf,1.73),40,(.50,Yf,1.75),1.8,.04)],shake=.0015)
    else:
        fly([(8,(-.95,1.0,1.18)),(24,(-.12,1.42,1.32)),(38,(.48,1.58,1.50)),(54,(1.0,1.5,1.88)),(74,(1.9,1.0,2.1))],roll=1.0)
        camera([(0,(1.10,1.50,1.22),(.42,YB,1.66),34,(.5,Yf,1.7),2.2,.10),(34,(.62,.55,1.34),(.36,YB,1.55),36,(.35,Yf,1.7),2.4,.02),(73,(.20,-.18,1.46),(.35,YB,1.50),40,(.35,Yf,1.7),2.4,.0)],shake=.004)
elif SHOT in(8,9):
    cz=1.40; cx=.2; core.whiteboard(cx,cz,1.9,1.16); chair((-.12,2.05,0),math.pi+.1); chair((.45,2.02,0),math.pi-.1); table((.2,1.55,0)); pens(-.05,1.6); block('A','red',(.35,1.55,.572),(0,0,.3)); block('B','green',(.43,1.57,.572),(0,0,-.2)); gobo((.2,YB,1.4),n=24,spread=.7,seed=3)
    from PIL import ImageFont
    F=ImageFont.truetype(A+'fredoka.ttf',1000); cs=['red','yellow','blue','green','orange','purple','pink','teal']; r6=random.Random(6); n=0
    T8=[(0,.06,.085),(1,99,0),(2,99,0)]; T9=[(0,-9,0),(1,.02,.055),(2,.62,.15)]; TT=T8 if SHOT==8 else T9; M=[]
    for (ln,t0,dt),(s_,size,z) in zip(TT,(('MATRÍCULAS',.150,cz+.30),('ABIERTAS',.172,cz+.115),('2027',.36,cz-.19))):
        w=[F.getlength(c)*size/1000+size*.05 for c in s_]; x=cx-sum(w)/2
        for i,c in enumerate(s_): m=track(core.magnet(c,cs[(n*3+ln)%8] if ln<2 else ('red','yellow','blue','green')[i],size,x+w[i]/2,z+r6.uniform(-.005,.005),r6.uniform(-.07,.07))); M.append((m,m.location.copy(),t0+i*dt,r6.uniform(-1,1),ln)); x+=w[i]; n+=1
    def u(f):
        t=f/FPS
        for m,l,t0,r_,ln in M:
            D=.24 if ln<2 else .30; q=(t-t0)/D
            if q<-.6: m.location=(l.x,l.y,-40); continue
            if q<1: e=max(0,q)**1.8 if q>0 else 0; b=1-e+max(0,-q)*1.2; m.location=(l.x+.35*r_*b,l.y-1.5*b,l.z-.30*b); m.rotation_euler=(math.pi/2+1.4*b,1.8*r_*b,2.0*r_*b)
            else: k=math.exp(-(t-t0-D)*17)*math.sin((t-t0-D)*70); m.location=l; m.rotation_euler=(math.pi/2,.13*r_*k,0)
    UPD.append(u); Ym=YB-.03
    if SHOT==8: camera([(0,(-.80,Ym-.52,1.56),(-.44,Ym,1.68),30,(-.40,Ym,1.69),2.2,-.12),(29,(.34,Ym-.62,1.58),(.58,Ym,1.66),30,(.55,Ym,1.68),2.4,.05)],shake=.004)
    else:
        camera([(0,(.50,.80,1.20),(.22,YB,1.46),33,(.2,Ym,1.5),2.6,.07),(20,(.32,.38,1.28),(.2,YB,1.40),36,(.2,Ym,1.4),2.8,.02),(51,(.20,.18,1.37),(.2,YB,1.385),40,(.2,Ym,1.4),2.8,-.01)],shake=.003); base=UPD.pop()
        def u2(f):
            base(f); t=f/FPS
            for i in range(4):
                h=t-(.62+.15*i+.30)
                if h>0: co.location+=Vector((.4*(-1)**i,.6,1))*(.010*math.exp(-h*16)*math.sin(h*75))
        UPD.append(u2)
else:
    xs,y=chairrow(); ex=xs[-1]; gobo((ex if SHOT>10 else 0,YB,.75),n=36,spread=.8,seed=21,size=.095); LQ=rq(math.radians(205),math.radians(24),math.radians(-2)); LP=(ex-.01,y-.02,.348)
    if SHOT==10:
        fly([(-6,(-2.0,YB-1.05,.98)),(10,(-1.05,YB-.95,.92)),(24,(-.15,YB-.98,.86)),(40,(.95,YB-.95,.95))],roll=.9)
        camera([(0,(-2.05,YB-1.62,.62),(-.95,YB-.55,.60),26,(-1.35,y,.5),2.8,-.07),(18,(-1.30,YB-1.55,.56),(-.25,YB-.55,.58),26,(-.6,y,.5),2.8,.0),(37,(-.45,YB-1.45,.60),(.55,YB-.55,.60),26,(.25,y,.5),2.8,.06)],shake=.004)
    elif SHOT==11: camera([(0,(.66,YB-1.30,.36),(-.62,YB-.44,.60),34,(-.05,y-.05,.48),2.2,.06),(29,(.18,YB-1.22,.50),(-.95,YB-.44,.58),34,(-.27,y-.05,.48),2.2,-.03)],shake=.003); beams(k=.012)
    elif SHOT==12:
        fly([(-4,(-.75,YB-1.05,1.05)),(14,(.10,YB-.98,.86)),(28,(.55,YB-.72,.66)),(42,(ex-.05,y-.12,.42)),(50,(ex-.01,y-.05,.36))],land=(36,49,LP,LQ),roll=.8)
        camera([(0,(.02,YB-1.02,.60),(.48,YB-.36,.62),34,(.32,y-.1,.5),2.0,-.05),(28,(.48,YB-1.22,.58),(.78,YB-.36,.56),36,(ex-.05,y-.05,.5),2.0,.0),(58,(.95,YB-1.18,.62),(ex,y,.47),40,LP,2.0,.03)],shake=.003)
    else:
        o=paperplane(); o.rotation_mode='QUATERNION'; o.location=LP; o.rotation_quaternion=LQ
        camera([(0,(ex-.42,YB-2.50,.72),(ex-.02,YB-.2,.93),40,LP,2.2,.0),(138,(ex-.02,YB-2.05,.80),(ex,YB-.2,.93),40,LP,2.2,.0)],shake=.002,rsh=.0012)
scuff(mat('chair_paint'),.5) if 'chair_paint' in bpy.data.materials else None
# ------------------------------------------------ render
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=PCT; r.fps=FPS; r.use_persistent_data=True
cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.denoising_prefilter='FAST'
cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.transparent_max_bounces=16; cy.sample_clamp_indirect=2.5; cy.sample_clamp_direct=12; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.blur_glossy=1; cy.use_light_tree=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=EXPO[SHOT]; r.image_settings.file_format='PNG'
r.use_motion_blur=True; r.motion_blur_shutter=.5
if FR=='all': fr=list(range(LEN))
elif FR=='half': fr=sorted(set(range(0,LEN,2))|{LEN-1})
elif '-' in FR: a,b=map(int,FR.split('-')); fr=list(range(a,min(b,LEN-1)+1))
else: fr=[int(x) for x in FR.split(',')]
os.makedirs(OUT,exist_ok=True); name=lambda f:f'{OUT}/{SHOT:02d}_{f:04d}'
if len(fr)>12: fr=[f for f in fr if not os.path.exists(name(f)+'.png')]
need=sorted({g for f in fr for g in(f-1,f,f+1)})
for f in need:      # se anima con claves para que el desenfoque de movimiento sea real
    for u in UPD: u(f)
    k=f+100
    for o in ANIM+[co]: o.keyframe_insert('location',frame=k); o.keyframe_insert('rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler',frame=k)
    cam.keyframe_insert('lens',frame=k); cam.dof.keyframe_insert('focus_distance',frame=k); cam.dof.keyframe_insert('aperture_fstop',frame=k)
for f in fr:
    t0=time.time(); sc.frame_set(f+100)
    if SHOT==1: e=max(0,min(1,(f-8)/20)); sc.view_settings.exposure=-1.0+1.2*e*e*(3-2*e)
    if os.environ.get('PARCHE'):   # solo la zona x,z,radio de la pared
        from bpy_extras.object_utils import world_to_camera_view as wv
        x,z,q=map(float,os.environ['PARCHE'].split(',')); P=[wv(sc,co,Vector((x+a*q,YB,z+b*q))) for a in(-1,1) for b in(-1,1)]
        r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x=min(p.x for p in P),max(p.x for p in P); r.border_min_y,r.border_max_y=min(p.y for p in P),max(p.y for p in P)
    cy.seed=f; r.filepath=name(f); bpy.ops.render.render(write_still=True); print(f'FRAME {SHOT} {f} {time.time()-t0:.1f}s',flush=True)
