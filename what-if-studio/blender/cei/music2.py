"""repite un compas en el punto donde el empalme suena mas parecido"""
import subprocess,numpy as np,wave
sr=48000; a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/musica2.mp3','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2); m=a.mean(1)
def sp(i,n=16384): 
    x=m[i:i+n*3]; return np.concatenate([np.log1p(np.abs(np.fft.rfft(x[k*n:(k+1)*n]*np.hanning(n)))[:3000]) for k in range(3)])
h=48; e=np.array([np.abs(m[k:k+480]).mean() for k in range(0,int(25.6*sr),h)]); d=np.maximum(0,e[20:]-e[:-20]); d=d-d.mean(); ks=np.arange(2080,2230); ac=[float(np.dot(d[:-k],d[k:])) for k in ks]; BAR=ks[int(np.argmax(ac))]/1000; print('compas',BAR)
best=(-9,)
for t in np.arange(6,21,.02):
    i=int(t*sr); j=i+int(BAR*sr); u,v=sp(i-24000),sp(j-24000); q=np.corrcoef(u,v)[0,1]
    if q>best[0]: best=(q,i,j)
c,i,j=best; w=2400; seg=m[i-w:i+w]; o=max(range(-240,241,2),key=lambda d:float(np.dot(seg,m[j+d-w:j+d+w]))); j+=o; X=1440; f=np.sqrt(np.linspace(0,1,X))[:,None]
out=np.concatenate([a[:j-X//2],a[j-X//2:j+X//2]*f[::-1]+a[i-X//2:i+X//2]*f,a[i+X//2:]])[:30*sr]; print('empalme',i/sr,j/sr,'parecido',round(c,3),'dur',len(out)/sr)
q=wave.open('audio/musica2_x.wav','wb'); q.setnchannels(2); q.setsampwidth(2); q.setframerate(sr); q.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); q.close()
