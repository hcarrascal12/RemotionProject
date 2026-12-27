"""Desenfoque de movimiento por flujo optico. python blur.py <cuadros> <salida>"""
import sys, os, glob, cv2, numpy as np
from multiprocessing import Pool
a, b = sys.argv[1:3]; os.makedirs(b, exist_ok=True); F = sorted(glob.glob(a+'/*.png')); SH, K = .4, 7   # obturador, muestras
def go(i):
    cv2.setNumThreads(1); im = cv2.imread(F[i]); j = i+1 if i+1 < len(F) else i-1; g = lambda p: cv2.cvtColor(p, cv2.COLOR_BGR2GRAY)
    fl = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(g(im), g(cv2.imread(F[j])), None); fl = cv2.GaussianBlur(fl, (0, 0), 6)
    h, w = im.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4')); s = np.zeros(im.shape, 'f4')
    for t in np.linspace(-SH/2, SH/2, K): s += (cv2.remap(im, X+fl[..., 0]*float(t), Y+fl[..., 1]*float(t), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype('f4')/255)**2.2
    cv2.imwrite(f'{b}/{i+1:04d}.png', np.clip((s/K)**(1/2.2)*255+.5, 0, 255).astype('u1'))
if __name__ == '__main__':
    with Pool(4) as p: p.map(go, range(len(F)))
