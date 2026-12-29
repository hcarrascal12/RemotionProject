import cv2, numpy as np
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(0)
def flow(a,b): return D.calc(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),cv2.cvtColor(b,cv2.COLOR_BGR2GRAY),None)
def warp(im,f):
    h,w=f.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); return cv2.remap(im,x+f[...,0],y+f[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
def mid(a,b):
    """motion compensated middle frame with occlusion-aware blend"""
    fab=flow(a,b); fba=flow(b,a); 
    # flow at the middle position, refined once
    fa=warp(fba*.5,-fab*.0+fab*0) ; fm=warp(fab,-fab*.5); fn=warp(fba,-fba*.5)
    A=warp(a,-fm*.5).astype(np.float32); B=warp(b,-fn*.5).astype(np.float32)
    ca=np.linalg.norm(fm+warp(fba,fm*.5),axis=2); cb=np.linalg.norm(fn+warp(fab,fn*.5),axis=2)
    wa=np.exp(-ca*.8)+1e-3; wb=np.exp(-cb*.8)+1e-3; wa=cv2.GaussianBlur(wa,(0,0),1); wb=cv2.GaussianBlur(wb,(0,0),1)
    w=(wa/(wa+wb))[...,None]; return np.clip(A*w+B*(1-w),0,255).astype(np.uint8)
if __name__=='__main__':
    a,t,b=[cv2.imread(f't5/A_{i:04d}.png') for i in(60,61,62)]; m=mid(a,b)
    print('PSNR interp',cv2.PSNR(m,t),'avg',cv2.PSNR(((a.astype(int)+b)//2).astype(np.uint8),t)); cv2.imwrite('mid.png',m)
    c=lambda i:i[880:1240,380:720]; cv2.imwrite('cmp.png',cv2.resize(np.hstack([c(t),c(m),np.clip(np.abs(c(t).astype(int)-c(m))*5,0,255).astype(np.uint8)]),None,fx=1.5,fy=1.5))
