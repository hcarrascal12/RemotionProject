import glob, json, numpy as np, cv2, random, math
from PIL import Image, ImageDraw, ImageFilter
from fontTools.ttLib import TTFont
for k,n in (('fredoka-latin-600','fredoka'),('baloo-2-latin-800','baloo')):
    f=TTFont(glob.glob(f'np/**/{k}-normal.woff2',recursive=True)[0]); f.flavor=None; f.save(f'assets/{n}.ttf')
    print(n,[c for c in 'MATRÍCULAS ABIERTAS2027' if ord(c) not in f.getBestCmap() and c!=' '])
# --- logo -> vector paths
import potrace
im=cv2.imread('/root/.claude/uploads/333def19-eff4-543a-bb67-5fb6f4eb2434/dbd0e11f-image.jpg').astype(np.float32)
a=np.clip((255-im[...,2])/(255-32),0,1)      # red channel: white 255, logo blue ~32
a=cv2.resize(a,None,fx=5,fy=5,interpolation=cv2.INTER_CUBIC); a=cv2.GaussianBlur(a,(0,0),3)
m=a>0.5
ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); m=m[y0-5:y1+6,x0-5:x1+6]
W=m.shape[1]; H=m.shape[0]
pl=potrace.Bitmap(m).trace(turdsize=120,alphamax=1.1,opttolerance=0.6)
out=[]
for c in pl:
    pts=[]; s=c.start_point; prev=(s.x,s.y)
    for seg in c.segments:
        if seg.is_corner: pts+= [(seg.c.x,seg.c.y),(seg.end_point.x,seg.end_point.y)]
        else:
            for t in np.linspace(0,1,7)[1:]:
                p=[prev,(seg.c1.x,seg.c1.y),(seg.c2.x,seg.c2.y),(seg.end_point.x,seg.end_point.y)]
                q=[(1-t)**3*p[0][i]+3*(1-t)**2*t*p[1][i]+3*(1-t)*t*t*p[2][i]+t**3*p[3][i] for i in (0,1)]; pts.append(tuple(q))
        prev=(seg.end_point.x,seg.end_point.y)
    out.append([((x-W/2)/W,(H/2-y)/W) for x,y in pts])
json.dump({'aspect':H/W,'paths':[[list(map(float,p)) for p in q] for q in out]},open('assets/logo.json','w')); print('paths',len(out),H/W)
im2=Image.new('RGB',(1200,int(1200*H/W)),'white'); d=ImageDraw.Draw(im2)
for q in out: d.line([(p[0]*1200+600,im2.height/2-p[1]*1200) for p in q]+[(q[0][0]*1200+600,im2.height/2-q[0][1]*1200)],fill=(0,120,200),width=2)
im2.save('assets/logo_trace.png')
# --- crayon drawing
random.seed(4); np.random.seed(4)
w,h=1500,1100
paper=np.ones((h,w,3),np.float32)*np.array([.965,.955,.93],np.float32)
grain=cv2.GaussianBlur(np.random.rand(h,w).astype(np.float32),(0,0),1.3); grain=(grain-grain.min())/(grain.max()-grain.min())
def stroke(pts,col,wd=13,dens=.62):
    m=np.zeros((h,w),np.float32); q=[]
    for i in range(len(pts)-1):
        (xa,ya),(xb,yb)=pts[i],pts[i+1]; n=max(2,int(math.hypot(xb-xa,yb-ya)/14))
        for k in range(n): t=k/n; q.append((xa+(xb-xa)*t+random.gauss(0,1.8),ya+(yb-ya)*t+random.gauss(0,1.8)))
    q.append(pts[-1]); cv2.polylines(m,[np.int32(q)],False,1,wd,cv2.LINE_AA)
    k=(m*np.clip((grain-(.5-dens*.35))*7,0,1)*.88)[...,None]; global paper; paper=paper*(1-k)+paper*np.array(col,np.float32)*k*.35+np.array(col,np.float32)*k*.65
def circ(cx,cy,r,a0=0,a1=6.5,ry=None): return [(cx+r*math.cos(t)*(1+.03*math.sin(3*t)),cy+(ry or r)*math.sin(t)) for t in np.linspace(a0,a1,30)]
def fill(x0,y0,x1,y1,col,step=17,inside=lambda x,y:True):
    p=[]; up=False
    for x in np.arange(x0-(y1-y0)*.4,x1,step):
        l=[(x+(y1-y)*.4,y) for y in np.linspace(y0,y1,24)]; l=[(a,b) for a,b in l if x0<=a<=x1 and inside(a,b)]
        if len(l)>1: stroke(l[::-1] if up else l,col,13,.5); up=not up
Y=(.98,.76,.1);R=(.88,.2,.18);B=(.15,.42,.82);G=(.25,.62,.25);N=(.45,.27,.14);K=(.13,.13,.17);S=(.35,.7,.92);P=(.93,.45,.62);O=(.95,.5,.13)
fill(110,90,330,310,Y,16,lambda x,y:(x-220)**2+(y-200)**2<95**2); stroke(circ(220,200,100),Y,16)
for t in np.linspace(0,2*math.pi,13)[:-1]: stroke([(220+125*math.cos(t),200+125*math.sin(t)),(220+185*math.cos(t),200+185*math.sin(t))],O,14)
fill(20,960,1480,1080,G,20); stroke([(x,955+14*math.sin(x/60)) for x in range(20,1480,20)],G,16)
fill(860,560,1240,950,S,18); stroke([(860,560),(860,950),(1240,950),(1240,560),(860,560)],B,15)
fill(800,370,1300,560,R,17,lambda x,y:abs(x-1050)<(y-370)*1.3); stroke([(800,562),(1050,365),(1300,562),(800,562)],R,17)
fill(1000,740,1100,950,N,14); stroke([(1000,950),(1000,740),(1100,740),(1100,950)],N,14)
for x in (900,1140): stroke([(x,630),(x,710),(x+70,710),(x+70,630),(x,630)],K,10); stroke([(x+35,630),(x+35,710)],K,8); stroke([(x,670),(x+70,670)],K,8)
def kid(x,y,s,c,hair,skirt=False):
    fill(x-46*s,y-46*s,x+46*s,y+46*s,(.86,.6,.42),12,lambda a,b:(a-x)**2+(b-y)**2<(44*s)**2)
    stroke(circ(x,y,48*s),K,9); stroke(circ(x,y-6*s,46*s,3.3,6.1),hair,int(20*s))
    for dx in(-17,17): stroke([(x+dx*s,y-8*s),(x+dx*s+1,y-4*s)],K,12)
    stroke(circ(x,y+4*s,24*s,.35,2.8),R,8)
    b=y+50*s; e=b+130*s; wd=(60 if skirt else 42)*s
    fill(x-wd,b,x+wd,e,c,13,lambda a,d:abs(a-x)<(22*s+(wd-22*s)*(d-b)/(e-b))); stroke([(x-22*s,b),(x-wd,e),(x+wd,e),(x+22*s,b)],c,12)
    for dx in(-20,20): stroke([(x+dx*s,e),(x+dx*s,e+80*s)],K,10)
    stroke([(x-20*s,b+25*s),(x-85*s,b+75*s)],K,9); stroke([(x+20*s,b+25*s),(x+85*s,b+75*s)],K,9)
kid(170,640,1.05,B,K); kid(370,700,.85,P,N,True); kid(570,625,1.1,G,K)
for cx,cy in((520,170),(900,140),(1250,200)):
    for dx,r in((-60,42),(0,60),(62,44)): stroke(circ(cx+dx,cy,r,3.0,6.4),S,14)
    stroke([(cx-105,cy+8),(cx+108,cy+8)],S,14)
for x,c in((720,P),(780,Y),(1340,R),(1410,P)):
    stroke([(x,960),(x,880)],G,10)
    for t in np.linspace(0,6.28,6)[:-1]: stroke(circ(x+18*math.cos(t),865+18*math.sin(t),10),c,12)
    stroke(circ(x,865,6),O,12)
Image.fromarray((np.clip(paper,0,1)*255).astype(np.uint8)).save('assets/dibujo.png')
