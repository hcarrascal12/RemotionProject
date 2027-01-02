import numpy as np, wave
from scipy.signal import butter,sosfilt
exec(open('sfx.py').read().split("L=132/24")[0])
def whoosh(t,d,a,lo=350,hi=2600,pk=.5):
    n=int(d*sr); x=g.normal(0,1,n); u=np.linspace(0,1,n); env=np.where(u<pk,(u/pk)**2.2,((1-u)/(1-pk))**1.6); y=np.zeros(n); B=6
    for b in range(B):
        c=lo*(hi/lo)**((b+.5)/B); w=np.exp(-((np.log(c/lo)/np.log(hi/lo)-(1-np.abs(u-pk)/max(pk,1-pk))*.85)/.28)**2); y+=sosfilt(butter(2,[c*.75,c*1.35],'band',fs=sr,output='sos'),x)*w
    add(t-d*pk,y*env,a)
F=lambda n:n/24
# vuelos del avion, cortes, bandas que entran y golpes del tablero (mismos de la version 2)
whoosh(F(20),1.3,.10); whoosh(F(46),1.1,.09); whoosh(F(77),.4,.04); whoosh(F(116),.9,.08); whoosh(F(154),.4,.04); whoosh(F(180),.4,.035); whoosh(F(206),.45,.035)
for a in(246,251,256): whoosh(F(a),.38,.06,300,1900)
whoosh(F(283),.4,.05); whoosh(F(309),.4,.03); whoosh(F(334),1.1,.06); whoosh(F(372),.5,.07); whoosh(F(454),.5,.05); whoosh(F(489),.4,.035); whoosh(F(524),.9,.09); whoosh(F(550),1.0,.06,250,1500)
for i in range(11): k=g.uniform(.85,1.25); add(F(130)+g.uniform(0,.95),hit((1250*k,2600*k,4300*k),(.012,.008,.004),.1,.002),g.uniform(.02,.05))
for n,t in((10,[F(372)+.06+.085*i+.24 for i in range(10)]),(8,[F(402)+.02+.055*i+.24 for i in range(8)]),(4,[F(402)+.62+.15*i+.30 for i in range(4)])):
    for x in t: k=1+g.uniform(-.09,.09); b=n==4; add(x,hit(tuple(f*k*(.62 if b else 1) for f in(1450,2900,4700)),(.018,.009,.005),.1,.002),(.13 if b else .055)*g.uniform(.8,1.1))
p=g.normal(0,1,int(.09*sr)); add(F(571),sosfilt(butter(2,[900,5200],'band',fs=sr,output='sos'),p)*np.exp(-np.arange(len(p))/sr/.018),.07)
w=wave.open('audio/sfx3.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes()); w.close()
