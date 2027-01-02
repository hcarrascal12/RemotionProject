"""version 3: planos reales (fotos y videos del CEI) -> seg3/NOMBRE.mp4. real3.py NOMBRE [cuadros sueltos -> jpg]"""
import sys,os,cv2,math,numpy as np,subprocess
from interp import flow,warp
cv2.setNumThreads(2)
S='../real2/in/'; U='/root/.claude/uploads/333def19-eff4-543a-bb67-5fb6f4eb2434/'; W,H=1080,1920; FPS=24
VID=dict(brocha='690ef432-1000482640',mami='55961554-1000482658',espumav='d212d0d1-1000482638',pizza='78fcd078-1000482641',llanta='f9d36174-1000482673',escudo='9a56e82d-1000482660',maestra='33d1fafd-1000482670')
# nombres escritos en los dibujos: se tapan con el papel de alrededor (x0,y0,x1,y1)
TAPA=dict(creativa=[(70,953,112,967),(362,955,402,968),(116,1115,168,1137),(384,1084,422,1102),(484,873,519,887),(541,942,569,953),(836,1038,882,1064),(890,1038,930,1058),(1078,1112,1134,1146),(1272,1115,1308,1136),(968,866,996,881)],
          arcoiris=[(914,1050,982,1084),(1218,720,1262,752),(744,455,776,477)])
BORR=dict(frutas=[(858,868,958,914),(862,756,952,800)])   # carne con nombre completo: desenfoque
def foto(n):
    im=cv2.imread(S+n+'.jpg')
    for x0,y0,x1,y1 in TAPA.get(n,[]):
        r=im[y0:y1,x0:x1]; b=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY); bg=cv2.medianBlur(b,21 if min(b.shape)>21 else 2*(min(b.shape)//2)-1); m=((bg.astype(int)-b)>7).astype(np.uint8)*255; m=cv2.dilate(m,np.ones((5,5),np.uint8)); M=np.zeros(im.shape[:2],np.uint8); M[y0:y1,x0:x1]=m; im=cv2.inpaint(im,M,4,cv2.INPAINT_TELEA)
    for x0,y0,x1,y1 in BORR.get(n,[]):
        b=cv2.GaussianBlur(im,(0,0),9); M=np.zeros(im.shape[:2],np.float32); M[y0:y1,x0:x1]=1; M=cv2.GaussianBlur(M,(0,0),4)[...,None]; im=(im*(1-M)+b*M).astype(np.uint8)
    im=cv2.fastNlMeansDenoisingColored(im,None,2,4,5,15); im=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); im+=.5*(im-cv2.GaussianBlur(im,(0,0),2.2)); return np.clip(im,0,255).astype(np.uint8)
class Video:
    def __init__(s,n,t0,dur):
        c=cv2.VideoCapture(U+VID[n]+'.mp4'); s.f=[]; s.t=[]
        c.set(cv2.CAP_PROP_POS_MSEC,max(0,t0-.2)*1000)
        while True:
            t=c.get(cv2.CAP_PROP_POS_MSEC)/1000; ok,im=c.read()
            if not ok or t>t0+dur+.15: break
            s.f.append(im); s.t.append(t)
        s.t0=t0; s.c={}
    def den(s,i):
        if i not in s.c: s.c[i]=cv2.fastNlMeansDenoisingColored(s.f[i],None,3,5,5,13)
        return s.c[i]
    def at(s,t):
        t+=s.t0; i=max(0,min(len(s.t)-2,int(np.searchsorted(s.t,t))-1)); k=(t-s.t[i])/max(1e-6,s.t[i+1]-s.t[i]); k=min(1,max(0,k))
        if k<.12: return s.den(i)
        if k>.88: return s.den(i+1)
        a,b=s.den(i),s.den(i+1); fa=flow(a,b); fb=flow(b,a); A=warp(a,-fa*k).astype(np.float32); B=warp(b,-fb*(1-k)).astype(np.float32); return (A*(1-k)+B*k).clip(0,255).astype(np.uint8)
ease=lambda u:u*u*(3-2*u)
out3=lambda u:1-(1-min(1,max(0,u)))**3
def cam(a,b,u,e=None): u=(e or (lambda u:.35*u+.65*ease(u)))(u); return [p+(q-p)*u for p,q in zip(a,b)]
def view(im,c,w=W,h=H,sc=1.):
    """recorte centrado en (x,y), alto c[2] en pixeles de la foto, giro c[3] grados"""
    k=h/(c[2]*sc); ca,sa=math.cos(math.radians(c[3]))*k,math.sin(math.radians(c[3]))*k; x,y=c[0]*sc,c[1]*sc
    M=np.array([[ca,-sa,w/2-ca*x+sa*y],[sa,ca,h/2-sa*x-ca*y]],np.float32); return cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC if k>1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def sharp(v): v=v.astype(np.float32); return np.clip(v+.6*(v-cv2.GaussianBlur(v,(0,0),2.4)),0,255)
def move(im,a,b,f,n,sc=1.,w=W,h=H,punch=.05,S=6):
    acc=0
    for s in range(S):
        g=f+(s/S-.5)*.5; u=min(1,max(0,g/(n-1))); c=cam(a,b,u); z=1+punch*(1-out3(g/7)); c[2]/=z; acc=acc+view(im,c,w,h,sc).astype(np.float32)
    return acc/S
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); d=np.sqrt(((xx-W/2)/(W*.80))**2+((yy-H/2)/(H*.72))**2); VIG=(1-.22*np.clip(d-.42,0,1)**1.5)[...,None]
def grade(im,f,g,leak=(1.,.05),warm=1.,gain=1.):
    v=np.clip(im/255*gain,0,1)
    v=v*np.array([1-.035*warm,1.0,1+.035*warm],np.float32)
    hi=np.clip((v.mean(2,keepdims=True)-.70)/.30,0,1)*v; s=cv2.resize(hi,(W//4,H//4),interpolation=cv2.INTER_AREA); b=cv2.resize(cv2.GaussianBlur(s,(0,0),12),(W,H)); v=1-(1-v)*(1-b*.15*np.array([.75,.92,1.],np.float32))
    l=(v@np.array([.114,.587,.299],np.float32))[...,None]; v=l+(v-l)*1.08; v=np.clip(v,0,1); c=v*v*(3-2*v); v=v*.72+c*.28
    px=W*(leak[0]+leak[1]*f/24); r=np.exp(-(((xx-px)/(W*.55))**2+((yy-H*.02)/(H*.42))**2))[...,None]*.20; v=1-(1-v)*(1-r*np.array([.50,.80,1.],np.float32))   # sol que entra por arriba
    v=v*VIG; l=v.mean(2,keepdims=True); n=cv2.GaussianBlur(g.normal(0,1,(H,W)).astype(np.float32),(0,0),.8)[...,None]; return np.clip(v+n*.012*(1-.5*l),0,1)
def avion(v,k,f):
    p=f'av/{k}_{f:04d}.png'
    if not os.path.exists(p): return v
    q=cv2.resize(cv2.imread(p,-1),(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32).clip(0,255)/255; a=q[...,3:]; s=cv2.GaussianBlur(np.roll(a[...,0],(70,24),(0,1)),(0,0),26)[...,None]; v=v*(1-.22*s); return v*(1-a)+np.minimum(1,q[...,:3]*np.array([.97,1,1.03],np.float32))*a
# nombre: (cuadros, ...)
P=dict(
 creativa=dict(n=38,src='creativa',a=(392,590,1000,-1.0),b=(740,575,960,.6),av=1),
 espuma=dict(n=26,src='espuma',a=(560,800,1560,0),b=(600,720,1270,1.5)),
 letra=dict(n=26,src='letra',a=(420,600,1140,1.0),b=(840,585,1060,-1.0),av=2),
 brocha=dict(n=26,vid='brocha',t=.30,sp=1.,a=(240,432,850,0),b=(262,380,740,-1)),
 chefs=dict(n=26,src='chefs',a=(560,570,1120,1.2),b=(950,520,1000,-.8)),
 mami=dict(n=50,vid='mami',t=8.0,sp=1.,a=(240,432,856,0),b=(250,400,760,0)),
 escudo=dict(n=25,vid='escudo',t=.3,sp=1.,a=(262,420,830,0),b=(318,330,620,0)),
 llanta=dict(n=26,vid='llanta',t=.0,sp=.78,a=(240,432,856,0),b=(235,425,820,-1.5)),
 arcoiris=dict(n=35,src='arcoiris',a=(800,595,1180,1.0),b=(990,500,975,-.6)),
 frutas=dict(n=25,src='frutas',a=(905,735,1060,0),b=(905,680,880,.8),g=dict(gain=1.13)),
 creativb=dict(n=26,src='creativa',a=(1240,700,960,.8),b=(1278,735,780,-.8),av=3),
)
def maker(name):
    g=np.random.default_rng(abs(hash(name))%999 if 0 else sum(map(ord,name)))
    if name=='tres':   # tres videos apilados que entran por los lados; debajo sigue el plano anterior
        n=39; A=Video('maestra',20.35,2); B=Video('espumav',4.6,2); C=Video('pizza',.5,2); M=Video('mami',8.0+38/24,1); hs=(512,884,512); gp=6
        def fr(f):
            acc=0; t=f/FPS; u=f/(n-1)
            bands=[(B,(430,262,410,0),(440,255,372,0),hs[0],0,5,-1),(A,(548,240,478,0),(545,222,420,0),hs[1],hs[0]+gp,0,1),(C,(424,240,402,0),(430,250,372,0),hs[2],hs[0]+hs[1]+2*gp,10,-1)]
            im=[sharp(view(v.at(t),cam(a,b,u),W,h)) for v,a,b,h,*_ in bands]; base=sharp(view(M.at(t),P['mami']['b'],W,H)) if f<22 else np.zeros((H,W,3),np.float32)
            for s in range(12):
                o=base.copy()
                for (v,a,b,h,y,t0,dr),q in zip(bands,im):
                    k=1-(1-min(1,max(0,(f+(s/12-.5)*.5-t0)/9)))**4; dx=int(round(dr*(1-k)*W))
                    if k<=0: continue
                    y0,y1=max(0,y-gp),min(H,y+h+gp); o[y0:y1,max(0,dx):min(W,W+dx)]=255
                    o[y:y+h,max(0,dx):min(W,W+dx)]=q[:,max(0,-dx):min(W,W-dx)]
                acc=acc+o
            return grade(acc/12,f,g,warm=.8)
        return n,fr
    p=P[name]; n=p['n']
    if 'src' in p:
        im=foto(p['src']); base=lambda f:move(im,p['a'],p['b'],f,n,2.)
    else:
        v=Video(p['vid'],p['t'],n/FPS*p['sp']); m=38 if name=='mami' else n; base=lambda f:sharp(move(v.at(f/FPS*p['sp']),p['a'],p['b'],f,m,S=1,punch=.04))
    def fr(f):
        o=grade(base(f),f,g,**p.get('g',{}))
        return avion(o,p['av'],f) if 'av' in p else o
    return n,fr
if __name__=='__main__':
    for name in sys.argv[1].split(','):
        n,fr=maker(name)
        if len(sys.argv)>2:
            os.makedirs('p3',exist_ok=True)
            for f in map(int,sys.argv[2].split(',')):
                if f<n: cv2.imwrite(f'p3/{name}_{f:02d}.jpg',cv2.resize((fr(f)*255).astype(np.uint8),(432,768),interpolation=cv2.INTER_AREA))
            continue
        os.makedirs('seg3',exist_ok=True); n=38 if name=='mami' else n
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'seg3/{name}.mp4'],stdin=subprocess.PIPE)
        for f in range(n): ff.stdin.write((fr(f)*255+.5).astype(np.uint8).tobytes())
        ff.stdin.close(); ff.wait(); print(name,n,'ok',flush=True)
