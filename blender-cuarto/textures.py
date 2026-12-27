"""Texturas del cuarto. Uso: python textures.py <carpeta_salida>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, zoom
out = sys.argv[1]
R = np.random.default_rng(7)

def fbm(h, w, base=4, octv=6, seed=0, stretch=(1, 1)):
    r = np.random.default_rng(seed); a = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(octv):
        gy = max(2, int(base * 2**o * stretch[0])); gx = max(2, int(base * 2**o * stretch[1]))
        n = r.random((min(gy, h) + 3, min(gx, w) + 3))
        z = zoom(n, ((h + 8) / (n.shape[0] - 2), (w + 8) / (n.shape[1] - 2)), order=3 if o < 4 else 1)[:h, :w]
        a += z * amp; tot += amp; amp *= .55
    a /= tot; return (a - a.min()) / (a.max() - a.min())

def save(a, n): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{out}/{n}.png')

# --- cortina: discos marron / azul y mandalas -------------------------------
W, H = 2048, 2048; SS = 1
im = Image.new('RGB', (W, H), (214, 205, 192)); d = ImageDraw.Draw(im); pts = []
def blob(x, y, r, col):
    a = np.linspace(0, 2*np.pi, 40); k = 1 + .06*np.sin(2*a + x) + .04*np.sin(3*a + y)
    d.polygon([(x + r*q*np.cos(t), y + r*q*np.sin(t)) for t, q in zip(a, k)], fill=col)
def mandala(x, y, r, col):
    for k in range(5):
        q = r*(1 - k*.2); n = 22 - 3*k
        for i in range(n):
            t = 2*np.pi*i/n + k; e = q*.13 + 1
            cx, cy = x + (q - e)*np.cos(t), y + (q - e)*np.sin(t)
            d.ellipse([cx - e, cy - e, cx + e, cy + e], outline=col, width=6)
        d.ellipse([x - q*.8, y - q*.8, x + q*.8, y + q*.8], outline=col, width=6)
def ring(x, y, r):
    d.ellipse([x - r, y - r, x + r, y + r], fill=(92, 92, 92))
    for i in range(26):
        t = i/26*2*np.pi; d.line([x + r*.66*np.cos(t), y + r*.66*np.sin(t), x + r*np.cos(t), y + r*np.sin(t)], fill=(150, 146, 140), width=3)
    d.ellipse([x - r*.64, y - r*.64, x + r*.64, y + r*.64], fill=(226, 219, 208))
for _ in range(9000):
    x, y = R.random(2)*[W, H]; r = R.choice([92, 84, 74, 52, 30])
    if all((x - a)**2 + (y - b)**2 > (r + c + 12)**2 for a, b, c in pts):
        pts.append((x, y, r)); k = R.random()
        if r < 35: (blob(x, y, r, (112, 50, 32)) if k < .4 else mandala(x, y, r, (150, 148, 146)))
        elif k < .3: blob(x, y, r, (112, 50, 32))
        elif k < .52: blob(x, y, r, (30, 38, 92))
        elif k < .68: ring(x, y, r*.8)
        elif k < .88: mandala(x, y, r, (104, 112, 124))
        else: mandala(x, y, r, (150, 132, 116))
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1)), float)
a *= (.95 + .05*R.random((H, W)))[..., None]; save(a, 'curtain')

# --- cubrecama: selva (helechos grises, hojas amarillas, manchas de leopardo) ---
T = 2048; im = Image.new('RGB', (T, T), (58, 20, 22)); d = ImageDraw.Draw(im)
def wrap(pts, col):
    X = [p[0] for p in pts]; Y = [p[1] for p in pts]
    for ox in (-T, 0, T):
        for oy in (-T, 0, T):
            if max(X)+ox > 0 and min(X)+ox < T and max(Y)+oy > 0 and min(Y)+oy < T: d.polygon([(x+ox, y+oy) for x, y in pts], fill=col)
def leaf(x, y, L, w, t, col, n=14):
    u = np.linspace(0, 1, n); h = w*np.sin(np.pi*u**.8); c, q = np.cos(t), np.sin(t); up = [(x + L*a*c - b*q, y + L*a*q + b*c) for a, b in zip(u, h)]; dn = [(x + L*a*c + b*q, y + L*a*q - b*c) for a, b in zip(u, h)]
    wrap(up + dn[::-1], col)
J = lambda c, k=14: tuple(int(np.clip(v + R.integers(-k, k+1), 0, 255)) for v in c)
def fern(x, y, L, t, c1, c2, k=11, w=.075):
    leaf(x, y, L, L*.02, t, c2)
    for i in range(k):
        f = (i+1)/(k+1); px, py = x + L*f*np.cos(t), y + L*f*np.sin(t); l = L*.42*(1-f*.75)
        for sg in (-1, 1): leaf(px, py, l, L*w*(1-f*.5), t + sg*(1.0 - .35*f), J(c1)); leaf(px, py, l*.8, L*.012, t + sg*(1.0 - .35*f), c2)
def cat(x, y, r):
    t0 = R.random()*6; wrap([(x + r*(1+.2*np.sin(3*t+t0))*np.cos(t), y + r*.75*(1+.2*np.cos(2*t))*np.sin(t)) for t in np.linspace(0, 6.28, 30)], J((190, 165, 62)))
    for _ in range(int(r*r/75)):
        a, q = R.random()*6.28, r*.95*R.random()**.5; cx, cy = x + q*np.cos(a), y + .75*q*np.sin(a); e = R.uniform(5, 9)
        wrap([(cx + e*np.cos(t), cy + e*.8*np.sin(t)) for t in np.linspace(0, 6.28, 8)], (52, 38, 18)); wrap([(cx + e*.45*np.cos(t), cy + e*.4*np.sin(t)) for t in np.linspace(0, 6.28, 7)], (150, 112, 38))
def rosette(x, y, r, c1, c2):
    for k in range(6):
        q = r*(1-k*.16); n = 11
        for i in range(n): leaf(x, y, q, q*.2, i/n*6.283 + k*.3, J(c1 if k % 2 else c2, 10))
for k in range(520):
    x, y = R.random(2)*T; u = R.random(); t = R.random()*6.28
    if u < .24: fern(x, y, R.uniform(170, 290), t, (142, 154, 158), (74, 84, 92))
    elif u < .42: fern(x, y, R.uniform(150, 260), t, (186, 172, 74), (92, 84, 24))
    elif u < .60: cat(x, y, R.uniform(60, 105))
    elif u < .80: rosette(x, y, R.uniform(65, 115), (66, 80, 34), (168, 164, 72))
    elif u < .91: fern(x, y, R.uniform(120, 220), t, (92, 28, 30), (40, 12, 16), w=.09)
    else: fern(x, y, R.uniform(120, 200), t, (30, 34, 22), (96, 100, 50))
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)), float); a *= (.9 + .2*fbm(T, T, 4, 6, 77))[..., None]; save(a, 'bedspread')

# --- enchape tipo ladrillo (2 m x 1 m) con mapa de altura ---------------------
W, H = 3072, 1536; img = np.zeros((H, W, 3)); hgt = np.ones((H, W)); img[:] = (176, 170, 160)
rows, bw = 12, W//9; rh = H//rows
pal = [(150, 128, 108), (128, 102, 82), (176, 162, 144), (192, 187, 178), (200, 198, 194), (172, 165, 154), (182, 172, 156), (158, 132, 108), (188, 180, 168)]
veins = fbm(H, W, 3, 7, 3, (5, 1)); fine = fbm(H, W, 20, 5, 4, (4, .5))
for r in range(rows):
    for c in range(-1, 10):
        x0 = c*bw + (r % 2)*bw//2 ; y0 = r*rh; xs = slice(max(0, x0+4), max(0, min(W, x0+bw-4))); ys = slice(y0+4, y0+rh-4)
        if xs.stop <= xs.start: continue
        sh = np.roll(veins, R.integers(0, 999), 1)[ys, xs]; f = np.roll(fine, R.integers(0, 999), 1)[ys, xs]
        img[ys, xs] = np.array(pal[R.integers(len(pal))])*(.70 + .42*sh + .16*f)[..., None]
hgt = (img.sum(2) != 506).astype(float); hgt = gaussian_filter(hgt, 2.5)*.8 + .2*fine
save(img, 'brick'); save(hgt*255, 'brick_h')

# --- puerta (melamina gris veteada) ------------------------------------------
v = fbm(2048, 1024, 2, 8, 9, (14, .6)); st = fbm(2048, 1024, 3, 5, 10)
b = 38 + 34*v; a = np.stack([b, b*1.02, b*1.07], 2)
yy, xx = np.mgrid[0:2048, 0:1024]
def smudge(cx, cy, s, k): return np.clip(np.exp(-(((xx-cx)/s)**2 + ((yy-cy)/(s*1.5))**2))*k*(.3 + 1.2*st), 0, 1)[..., None]
for s in (smudge(640, 700, 230, .34), smudge(900, 1000, 100, .3)): a = a*(1-s) + np.array([84, 74, 56])*s
save(a, 'door'); save(255*(.35 + .3*st + .15*v), 'door_r')

# --- pared pintada con humedad: mascara de descascarado (4 m x 1.6 m) ---------
for name, seed, topo in (('peelA', 21, .28), ('peelB', 33, .40)):
    H, W = 1229, 3072; n1 = fbm(H, W, 3, 8, seed, (1, 2.6)); n2 = fbm(H, W, 2, 5, seed+1, (.5, 2))
    y = np.linspace(1, 0, H)[:, None]
    m = ((n1*.55 + .45*n2 - .5)*1.9 + (topo + .06 - y)*1.25) > 0
    m = gaussian_filter(m.astype(float), 1.2); save(m*255, name)
c = fbm(1024, 1024, 4, 8, 50); f = fbm(1024, 1024, 60, 4, 51); g = 128 + 44*c + 26*f
save(np.stack([g*1.0, g*.985, g*.94], 2), 'cement')

# --- baldosa del piso -------------------------------------------------------
c = fbm(1024, 1024, 2, 8, 60); v = np.exp(-(np.abs(fbm(1024, 1024, 2, 6, 61) - .5)*26))
a = np.stack([196 + 18*c - 22*v, 190 + 18*c - 22*v, 178 + 18*c - 22*v], 2); a[:5] = a[-5:] = 118; a[:, :5] = a[:, -5:] = 118; save(a, 'floor')

# --- telas estampadas ---------------------------------------------------------
def petals(name, bg, cols, n, r0, leaf, S=1024):
    im = Image.new('RGB', (S, S), bg); d = ImageDraw.Draw(im)
    for i in range(n):
        x, y = R.random(2)*S; r = r0*(.7 + .6*R.random()); c = cols[R.integers(len(cols))]; t0 = R.random()*6
        for l in range(3):
            t = R.random()*6; e = [(x + r*1.7*np.cos(t) + r*.4*np.cos(u), y + r*1.7*np.sin(t) + r*.4*np.sin(u)) for u in np.linspace(0, 6.3, 12)]
            d.polygon(e, fill=leaf)
        for p in range(5):
            t = t0 + p*1.2566; cx, cy = x + r*.62*np.cos(t), y + r*.62*np.sin(t); d.ellipse([cx-r*.52, cy-r*.52, cx+r*.52, cy+r*.52], fill=c)
        d.ellipse([x-r*.22, y-r*.22, x+r*.22, y+r*.22], fill=tuple(int(q*.6) for q in c))
    save(np.asarray(im.filter(ImageFilter.GaussianBlur(1.3)), float), name)
petals('skirt', (232, 226, 226), [(214, 40, 112), (226, 84, 146), (200, 24, 96)], 26, 95, (44, 110, 74))
petals('mint', (132, 208, 184), [(70, 150, 150), (196, 226, 208), (60, 120, 110)], 80, 34, (96, 176, 150))

# --- cobija negra con parches blancos ------------------------------------------
im = Image.new('RGB', (2048, 2048), (9, 9, 11)); d = ImageDraw.Draw(im); pts = []
for _ in range(4000):
    x, y = R.random(2)*2048; r = R.uniform(105, 165)
    if all((x-a)**2 + (y-b)**2 > (r + c + 110)**2 for a, b, c in pts):
        pts.append((x, y, r)); t0 = R.random()*6; T = np.linspace(0, 2*np.pi, 60)
        hx, hy = 16*np.sin(T)**3, 13*np.cos(T) - 5*np.cos(2*T) - 2*np.cos(3*T) - np.cos(4*T)
        X, Y = hx*r/16, hy*r/13; d.polygon([(x + a*np.cos(t0) - b*np.sin(t0), y + a*np.sin(t0) + b*np.cos(t0)) for a, b in zip(X, Y)], fill=(222, 220, 216))
save(np.asarray(im.filter(ImageFilter.GaussianBlur(3)), float), 'blanket')
