"""pega el pedazo de pared rehecho (t13/) sobre los cuadros del cierre, con borde difuminado; originales en r2_orig13/"""
import cv2,glob,os,shutil,numpy as np
os.makedirs('r2_orig13',exist_ok=True); m=0
for p in sorted(glob.glob('t13/*.png')):
    b=os.path.basename(p); o='r2_orig13/'+b
    if not os.path.exists(o): shutil.copy2('r2/'+b,o)
    a=cv2.imread(o).astype(np.float32); q=cv2.imread(p,-1); assert q.shape[2]==4
    k=(q[...,3]>250).astype(np.uint8); k[0]=k[-1]=0; d=cv2.distanceTransform(k,cv2.DIST_L2,5); w=np.clip((d-1)/14,0,1)[...,None]; w=w*w*(3-2*w)
    ring=(d>1)&(d<5); m=max(m,float(np.abs(a[ring].mean(0)-q[...,:3][ring].mean(0)).max()))
    cv2.imwrite('r2/'+b,(a*(1-w)+q[...,:3]*w+.5).astype(np.uint8))
print('cuadros',len(glob.glob('t13/*.png')),'diferencia maxima en el borde (de 255):',round(m,2))
