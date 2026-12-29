"""toque de madera y clics de imanes, sincronizados con scene.py"""
import numpy as np, wave
sr=48000; o=np.zeros(sr*30); g=np.random.default_rng(3)
def add(t,s,a): i=int(t*sr); s=s[:len(o)-i]; o[i:i+len(s)]+=s*a
def hit(fs,ds,n=.12,nd=.004):
    t=np.arange(int(sr*.35))/sr; s=sum(np.sin(2*np.pi*f*t+g.random())*np.exp(-t/d)*(1/(k+1)) for k,(f,d) in enumerate(zip(fs,ds))); return (s+g.normal(0,1,len(t))*np.exp(-t/nd)*n*6)*np.minimum(1,t/.0006)
L=132/24+82/24
add(L,hit((390,870,1730,2650),(.045,.03,.016,.008)),.17); add(L+.14,hit((410,900,1800),(.03,.02,.01)),.05)
D=372/24
for n,t0,dt in((10,.18,.085),(8,.95,.075),(4,1.62,.13)):
    for i in range(n): k=1+g.uniform(-.09,.09); big=n==4; add(D+t0+i*dt+.26,hit(tuple(f*k*(.72 if big else 1) for f in(1450,2900,4700)),(.016,.009,.005),.1,.002),(.085 if big else .05)*g.uniform(.8,1.1))
w=wave.open('audio/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes()); w.close()
