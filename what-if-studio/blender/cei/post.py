"""PNG por plano -> interpola los cuadros que faltan, quita parpadeo del ruido, escala a 1080x1920, da color y escribe plate.mp4"""
import sys,os,cv2,numpy as np,subprocess
from interp import flow,warp,mid
cv2.setNumThreads(4)
N=dict(A=132,B=118,C=122,D=82,E=127,F=139); order=sys.argv[2] if len(sys.argv)>2 else 'ABCDEF'; out=sys.argv[1]
W,H=1080,1920
y,x=np.mgrid[0:H,0:W].astype(np.float32); d=np.sqrt(((x-W/2)/(W*.78))**2+((y-H/2)/(H*.70))**2); vig=(1-.20*np.clip(d-.45,0,1)**1.6)[...,None]
rng=np.random.default_rng(1)
def grade(im):
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32); im+= .55*(im-cv2.GaussianBlur(im,(0,0),1.5))
    v=np.clip(im/255,0,1); hi=np.clip((v.mean(2,keepdims=True)-.72)/.28,0,1)*v
    s=cv2.resize(hi,(W//4,H//4),interpolation=cv2.INTER_AREA); g=cv2.resize(cv2.GaussianBlur(s,(0,0),11),(W,H)); v=1-(1-v)*(1-g*.16*np.array([.75,.92,1.0],np.float32))
    l=(v@np.array([.114,.587,.299],np.float32))[...,None]; v=l+(v-l)*1.16; c=v*v*(3-2*v); v=v*.76+c*.24
    t=np.clip(np.minimum(v[...,0],v[...,1])-v[...,2],0,1); v[...,1]-=.11*t; v[...,0]+=.09*t   # celeste de la marca, no turquesa
    v=v*np.array([.985,1.0,1.012],np.float32)*vig
    n=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),.7)[...,None]; v=v+n*.010*(1-.5*l); return (np.clip(v,0,1)*255+.5).astype(np.uint8)
def tfilt(p,c,n):
    acc=c.astype(np.float32)*1.0; w=np.ones(c.shape[:2],np.float32)
    for o in(p,n):
        if o is None: continue
        q=warp(o,flow(c,o)); e=cv2.GaussianBlur(np.abs(q.astype(np.float32)-c).max(2),(0,0),1.2); k=.8*np.exp(-(e/7)**2); acc+=q*k[...,None]; w+=k
    return acc/w[...,None]
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',out],stdin=subprocess.PIPE)
for s in order:
    p=lambda i:f'r/{s}_{i:04d}.png'; F={}
    def get(i):
        if i<0 or i>=N[s]: return None
        if i not in F:
            if os.path.exists(p(i)): F[i]=cv2.imread(p(i))
            else: F[i]=mid(get(i-1),cv2.imread(p(i+1)))
            for k in [k for k in F if k<i-4]: del F[k]
        return F[i]
    for i in range(N[s]): 
        a,b,c=get(i-1),get(i),get(i+1); ff.stdin.write(grade(tfilt(a,b,c)).tobytes())
    print(s,'ok',flush=True)
ff.stdin.close(); ff.wait()
