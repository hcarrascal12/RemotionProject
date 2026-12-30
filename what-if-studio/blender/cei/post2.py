"""version 2: interpola, quita parpadeo, color de cine, polvo en la luz, halo, aberracion leve. post2.py salida.mp4 plano"""
import math
import sys
_a=sys.argv; out=_a[1]; S=int(_a[2]); sys.argv=['x','/dev/null','']
exec(open('post.py').read().split("ff=subprocess")[0]); from interp import mid; out=_a[1]; S=int(_a[2])
N=[62,70,38,36,44,48,74,30,52,38,30,59,139][S-1]; DUST={1:.5,2:1.,4:.35,5:.6,7:.5,10:.5,11:1.,12:.8,13:.9}.get(S,0); FPS=24
R=np.random.default_rng(S); n=int(85*DUST); px=R.uniform(-.1,1.1,(n,2))*[W,H]; vv=R.normal(0,1,(n,2))*[9,7]+[5,-5]; dp=R.uniform(0,1,n)**2; ph=R.uniform(0,6.3,n); rad=2.0+dp*13; al=(.42-.33*dp)*R.uniform(.5,1,n)
mx=((x-W/2)*1.0013+W/2),((y-H/2)*1.0013+H/2); mn=((x-W/2)*.9987+W/2),((y-H/2)*.9987+H/2)
def dust(im,f):
    if not n: return im
    lay=np.zeros((H//2,W//2),np.float32); t=f/FPS
    for i in range(n):
        p=px[i]+vv[i]*t*(1+2*dp[i])+np.array([14*math.sin(t*.9+ph[i]),10*math.sin(t*.7+ph[i]*2)]); a=al[i]*(.55+.45*math.sin(t*1.8+ph[i])); cx,cy,r=p[0]/2,p[1]/2,rad[i]/2
        if a>0 and -20<cx<W/2+20 and -20<cy<H/2+20: l=np.zeros_like(lay[:1]); cv2.circle(lay,(int(cx*16),int(cy*16)),int(r*16),float(a),-1,cv2.LINE_AA,4)
    lay=cv2.resize(cv2.GaussianBlur(lay,(0,0),.8),(W,H))[...,None]; v=im.astype(np.float32)/255; lit=cv2.GaussianBlur(v.mean(2),(0,0),40)[...,None]; v=1-(1-v)*(1-lay*np.clip(lit*1.1-.18,0,.8)*np.array([.70,.88,1.],np.float32)); return (np.clip(v,0,1)*255).astype(np.uint8)
def finish(im,f):
    im=dust(im,f); b=cv2.remap(im[...,0],mx[0],mx[1],1,borderMode=1); r=cv2.remap(im[...,2],mn[0],mn[1],1,borderMode=1); im=np.dstack([b,im[...,1],r])
    if S==1:   # destello al cruzar la ventana
        k=math.exp(-((f-19)/6.5)**2)*.34; v=im.astype(np.float32)/255; gl=(1-np.clip(np.hypot((x-W*.75)/(W*1.1),(y-H*.18)/(H*.75)),0,1))[...,None]; im=((1-(1-v)*(1-k*gl*np.array([.62,.85,1.],np.float32)))*255).astype(np.uint8)
    return im
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
p=lambda i:f'r2/{S:02d}_{i:04d}.png'; C={}
def get(i):
    if i<0 or i>=N: return None
    if i not in C:
        C[i]=cv2.imread(p(i)) if os.path.exists(p(i)) else mid(get(i-1),cv2.imread(p(i+1)))
        for k in [k for k in C if k<i-4]: del C[k]
    return C[i]
I0,I1=(int(_a[3]),int(_a[4])) if len(_a)>4 else (0,N)   # tramo opcional, para repartir un plano largo
for i in range(I0,I1): a_,b_,c_=get(i-1),get(i),get(i+1); ff.stdin.write(finish(grade(tfilt(a_,b_,c_)),i).tobytes())
ff.stdin.close(); ff.wait(); print(S,'ok',flush=True)
