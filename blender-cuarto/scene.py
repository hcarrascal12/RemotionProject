"""Escena del cuarto en primera persona. Uso: python scene.py <carpeta_tex> <salida.blend>"""
import sys, os, time; T0 = time.time(); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from people import *
from mathutils import noise as mn, Euler
TEX, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); FPS, N = 24, 240
S = bpy.context.scene; col = S.collection; R = np.random.default_rng(3)
S.render.fps = FPS; S.frame_start, S.frame_end = 1, N; S.frame_set(1)

# ============ utilidades ============
print('[%.0fs] utilidades' % (time.time()-T0), flush=True)
def tex(name, c=None, rough=.7, size=(1, 1), h=None, hs=.3, hd=.004, uv='UV', nc=False, rot=0, **k):
    m = mat(name+str(len(bpy.data.materials)), (.8,)*3, rough, **k); nt = m.node_tree; L = nt.links.new; X = nt.nodes
    tc = X.new('ShaderNodeTexCoord'); mp = X.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/size[0], 1/size[1], 1); mp.inputs['Rotation'].default_value[2] = rot; L(tc.outputs[uv], mp.inputs[0])
    def im(n, cs):
        i = X.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TEX}/{n}.png', check_existing=not cs); i.extension = 'REPEAT' if n == 'bedspread' else 'MIRROR'
        if cs: i.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    o = im(name, 0)
    if c:
        q = X.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; q.inputs[7].default_value = (*c, 1); L(o, q.inputs[6]); o = q.outputs[2]
    L(o, X['Principled BSDF'].inputs['Base Color'])
    if h: b = X.new('ShaderNodeBump'); b.inputs['Strength'].default_value = hs; b.inputs['Distance'].default_value = hd; L(im(h, 1), b.inputs['Height']); L(b.outputs[0], X['Principled BSDF'].inputs['Normal'])
    return m
def weave(m, sc=900, st=.25, kind='noise', dist=.001):
    X = m.node_tree.nodes; L = m.node_tree.links.new; tc = X.new('ShaderNodeTexCoord'); n = X.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 3
    L(tc.outputs['Object'], n.inputs['Vector']); b = X.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = dist; L(n.outputs[0], b.inputs['Height'])
    p = X['Principled BSDF'].inputs['Normal']
    if p.links: L(p.links[0].from_socket, b.inputs['Normal'])
    L(b.outputs[0], p); return m
def cloth(name, c, rough=.9, sc=700, st=.3, sheen=.08): return weave(mat(name, c, rough, Sheen_Weight=sheen, Sheen_Roughness=.4), sc, st)
def mesh(name, vs, fs, m, uv=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs); o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m)
    if uv is not None:
        l = me.uv_layers.new(); l.data.foreach_set('uv', np.array([uv[i] for p in me.polygons for i in p.vertices], 'f4').reshape(-1))
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def grid(name, P, m, uv, smooth=True):
    a, b = P.shape[:2]; f = [(i*b+j, (i+1)*b+j, (i+1)*b+j+1, i*b+j+1) for i in range(a-1) for j in range(b-1)]
    return mesh(name, P.reshape(-1, 3), f, m, np.asarray(uv).reshape(-1, 2), smooth)
def box(name, c, s, m, rot=(0, 0, 0), bev=.004, seg=3):
    x, y, z = [q/2 for q in s]; v = [(i*x, j*y, k*z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, [(a, c2) if abs(b) > 0 else (a, b) for a, b, c2 in v], False)
    o.location = c; o.rotation_euler = rot
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; o.data.polygons.foreach_set('use_smooth', [True]*6)
    return o
def lathe(name, prof, loc, m, rot=(0, 0, 0), n=40, sc=(1, 1, 1)):
    vs = [(r*math.cos(t), r*math.sin(t), z) for r, z in prof for t in np.linspace(0, 2*math.pi, n, endpoint=False)]; k = len(prof)
    o = mesh(name, vs, [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(k-1) for j in range(n)], m); o.location = loc; o.rotation_euler = rot; o.scale = sc
    q = o.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = .7; return o
def ball(name, c, s, m, rot=(0, 0, 0), wr=0., ws=.05, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    for v in o.data.vertices:
        d = v.co.copy(); v.co = V((d.x*s[0], d.y*s[1], d.z*s[2]))
        if wr: v.co += d*(mn.fractal(v.co/ws + V(c), .8, 2, 4)*wr)
    o.location = c; o.rotation_euler = rot; return o
def tube(name, pts, r, m, cyc=False, flat=None, res=6):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; s = c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_cyclic_u = cyc; s.use_endpoint_u = not cyc; s.order_u = 4; s.resolution_u = res
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    if flat: c.extrude = flat; c.bevel_depth = r
    else: c.bevel_depth = r; c.bevel_resolution = 4
    o = bpy.data.objects.new(name, c); col.objects.link(o); c.materials.append(m); return o
def pillow(name, c, s, m, rot=(0, 0, 0), wr=.012, n=44, uvs=1.):
    """cojin: dos caras infladas con costura y arrugas en las puntas"""
    P = []; g = np.linspace(-1, 1, n)
    for sg in (1, -1):
        a = np.zeros((n, n, 3))
        for i, u in enumerate(g):
            for j, v in enumerate(g):
                h = ((1-u**4)*(1-v**4))**.5; p = 1 - .07*(1-abs(v)**2)*abs(u)**3; q = 1 - .07*(1-abs(u)**2)*abs(v)**3
                x, y = u*p*s[0]/2, v*q*s[1]/2; z = sg*h*s[2]/2
                z += wr*mn.fractal(V((x*9, y*9, sg*3+c[0]*7)), .9, 2, 4)*min(1, h*2); a[i, j] = (x, y, z)
        P.append(a[:, ::sg])
    uv = np.stack(np.meshgrid(g*s[0]/2*uvs, g*s[1]/2*uvs, indexing='ij'), 2)
    o = grid(name, P[0], m, uv); o2 = grid(name+'b', P[1], m, uv[:, ::-1])
    for q in (o, o2): q.location = c; q.rotation_euler = rot
    return o

# ============ cuarto ============
print('[%.0fs] cuarto' % (time.time()-T0), flush=True)
XL, XB, YB, ZC = -1.12, 2.0, -3.3, 2.45; ZT = .98   # pared izq., pared de la cortina, fondo, techo, alto del enchape
def wall(name, o, u, w, mask, x0=0., side=1):
    """pared pintada: enchape abajo, pintura descascarada arriba"""
    m = mat(name, (.8,)*3, .75); nt = m.node_tree; X = nt.nodes; L = nt.links.new; B = X['Principled BSDF']
    tc = X.new('ShaderNodeTexCoord')
    def img(n, sz, off=(0, 0), nc=False, ext='REPEAT'):
        mp = X.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/sz[0], 1/sz[1], 1); mp.inputs['Location'].default_value = (-off[0]/sz[0], -off[1]/sz[1], 0); L(tc.outputs['UV'], mp.inputs[0])
        i = X.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TEX}/{n}.png', check_existing=not nc); i.extension = ext
        if nc: i.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    pe = img(mask, (3.4, .95), (x0, ZT-.02), True, 'EXTEND'); ce = img('cement', (1.3, 1.3), ext='MIRROR')
    n = X.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 6; L(tc.outputs['UV'], n.inputs[0])
    pa = X.new('ShaderNodeMix'); pa.data_type = 'RGBA'; pa.inputs[6].default_value = (.80, .82, .83, 1); pa.inputs[7].default_value = (.70, .72, .72, 1); L(n.outputs[0], pa.inputs[0])
    mx = X.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(pe, mx.inputs[0]); L(pa.outputs[2], mx.inputs[6]); L(ce, mx.inputs[7]); L(mx.outputs[2], B.inputs['Base Color'])
    inv = X.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L(pe, inv.inputs[1])
    b = X.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .004; L(inv.outputs[0], b.inputs['Height'])
    b2 = X.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .12; b2.inputs['Distance'].default_value = .006; n2 = X.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 45; n2.inputs['Detail'].default_value = 5; L(tc.outputs['UV'], n2.inputs[0]); L(n2.outputs[0], b2.inputs['Height']); L(b2.outputs[0], b.inputs['Normal']); L(b.outputs[0], B.inputs['Normal'])
    u, o = V(u), V(o); nrm = V((0, 0, 1)).cross(u)*side
    q = lambda z0, z1, off, mm, nme: mesh(nme, [o+nrm*off+V((0, 0, z0)), o+u*w+nrm*off+V((0, 0, z0)), o+u*w+nrm*off+V((0, 0, z1)), o+nrm*off+V((0, 0, z1))], [(0, 1, 2, 3)], mm, [(0, z0), (w, z0), (w, z1), (0, z1)], False)
    q(ZT-.01, ZC, 0, m, name); q(0, ZT, .008, BR, name+'-enchape')
    q2 = o + u*(w/2) + nrm*.004; box(name+'-filo', q2+V((0, 0, ZT)), (w if abs(u.x) > .5 else .012, w if abs(u.y) > .5 else .012, .006), GROUT, bev=0)
GROUT = mat('boquilla', (.62, .6, .56), .9)
BR = tex('brick', rough=.38, size=(2.0, 1.0), h='brick_h', hs=.6, hd=.003)
wall('paredA', (XL, 0, 0), (1, 0, 0), XB-XL, 'peelA', side=-1); wall('paredB', (XB, 0, 0), (0, -1, 0), -YB, 'peelB', side=-1)
wall('paredI', (XL, YB, 0), (0, 1, 0), -YB, 'peelA', 1., side=-1); wall('paredF', (XB, YB, 0), (-1, 0, 0), XB-XL, 'peelB', side=-1)
fl = tex('floor', rough=.22, size=(.45, .45)); [setattr(n, 'extension', 'REPEAT') for n in fl.node_tree.nodes if n.type == 'TEX_IMAGE']
mesh('piso', [(XL, YB, 0), (XB, YB, 0), (XB, 0, 0), (XL, 0, 0)], [(0, 1, 2, 3)], fl, [(0, .2), (XB-XL, .2), (XB-XL, .2-YB), (0, .2-YB)], False)
mesh('techo', [(XL, YB, ZC), (XB, YB, ZC), (XB, 0, ZC), (XL, 0, ZC)], [(3, 2, 1, 0)], mat('techo', (.72, .73, .73), .9))
# puerta
X0, X1 = -1.04, -.2; dm = tex('door', rough=.33, size=(X1-X0, 2.08)); nt = dm.node_tree; i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(TEX+'/door_r.png'); i.image.colorspace_settings.name = 'Non-Color'
nt.links.new([n for n in nt.nodes if n.type == 'MAPPING'][0].outputs[0], i.inputs[0]); nt.links.new(i.outputs[0], nt.nodes['Principled BSDF'].inputs['Roughness'])
d = box('puerta', ((X0+X1)/2, -.022, 1.045), (X1-X0, .04, 2.08), dm, bev=.002); d.data.uv_layers[0].data.foreach_set('uv', np.array([((d.data.vertices[k].co.x-(X0-X1)/2), d.data.vertices[k].co.z+1.04) for p in d.data.polygons for k in p.vertices], 'f4').reshape(-1))
fr = mat('marco', (.05, .05, .055), .5)
for x in (X0-.02, X1+.015): box('marco', (x, -.02, 1.05), (.03, .06, 2.12), fr)
steel = mat('acero', (.62, .6, .57), .22, Metallic=1.)
lathe('manija', [(0, 0), (.034, 0), (.034, .006), (.014, .012), (.012, .03), (.02, .036), (.028, .05), (.027, .064), (.018, .072), (0, .073)], (X1-.07, -.042, .98), steel, (math.pi/2, 0, 0))

# ============ cama 1 (contra la pared A) ============
print('[%.0fs] cama 1 (contra la pared A)' % (time.time()-T0), flush=True)
H1, Y1, XA = .50, -.90, -.17
spread = weave(tex('bedspread', rough=.92, size=(1.0, 1.0), Sheen_Weight=.05), 500, .35)
box('base1', ((XA+XB)/2+.02, Y1/2, .22), (XB-XA-.05, -Y1-.06, .4), mat('base', (.12, .08, .05), .6))
nu, nv = 300, 150; P = np.zeros((nu, nv, 3)); U = np.zeros((nu, nv, 2)); ll = np.linspace(0, .9+.46, nv); r = .05
for a, x in enumerate(np.linspace(XA, XB-.012, nu)):
    for b, l in enumerate(ll):
        lt = .9 - r
        if l < lt: y, z, dr = -l, H1, 0
        elif l < lt + r*1.57: t = (l-lt)/r; y, z, dr = -lt - r*math.sin(t), H1 - r*(1-math.cos(t)), 0
        else: dr = l - lt - r*1.57; y, z = -.9, H1 - r - dr
        w = mn.fractal(V((x*3.1, l*3.1, 0)), .9, 2, 5); f = min(1, dr/.25)
        z += .008*w*(1-f) + .006*mn.noise(V((x*14+l*9, l*6, 5)))*(1-f); y += -f*(.018 + .02*math.sin(x*17+1.3*mn.noise(V((x*3, 0, 2)))*3) + .012*mn.noise(V((x*13, l*2, 1)))) - .006*w
        e = max(0, .06-(x-XA))/.06; P[a, b] = (x, min(y, -.01), z - .05*e**2); U[a, b] = (x, l)
grid('cubrecama', P, spread, U); q = P[0].copy(); Q = np.stack([q, q*[1, 1, 0] + [[.0, 0, .06]]*nv]); Q[1, :, 1] = np.minimum(Q[1, :, 1], -.0); grid('cubrecama-lado', np.stack([Q[0]*(1-t)+Q[1]*t for t in np.linspace(0, 1, 12)]), spread, np.stack([np.stack([ll*0-t*.45, ll], 1) for t in np.linspace(0, 1, 12)]))

# ============ cama 2 (la de la abuela) ============
print('[%.0fs] cama 2 (la de la abuela)' % (time.time()-T0), flush=True)
H2 = .62; XF = .42; YA2, YB2 = -1.12, -2.75
sheet = cloth('sabana', (.23, .37, .62), .85, 900, .2)
P = np.zeros((130, 130, 3)); U = np.zeros((130, 130, 2))
for a, x in enumerate(np.linspace(XF, XB-.45, 130)):
    for b, y in enumerate(np.linspace(YA2, YB2, 130)):
        e = min(x-XF, YA2-y, y-YB2); z = H2 - .06*max(0, 1-e/.06)**2 + .007*mn.fractal(V((x*4, y*4, 9)), .9, 2, 4); P[a, b] = (x, y, z); U[a, b] = (x, y)
bed2 = grid('sabana', P, sheet, U); box('colchon2', ((XF+XB-.45)/2, (YA2+YB2)/2, .31), (XB-.45-XF-.02, YA2-YB2-.02, .54), mat('col2', (.3, .4, .6), .9), bev=.04)

# ============ personas ============
print('[%.0fs] personas' % (time.time()-T0), flush=True)
eyec = [('eye-left-closure', .5), ('eye-right-closure', .5)]
black = mat('pelo-n', (.012, .009, .008), .32, Specular_IOR_Level=.6); grey = mat('pelo-c', (.5, .48, .45), .45); browm = mat('ceja', (.02, .013, .01), .6); browg = mat('ceja-c', (.33, .3, .27), .6)
A = Person('A', age=.5, weight=.40, muscle=.36, race=(.15, .35, .5), skin=(.36, .175, .1), scalp=(.02, .014, .012), targets=eyec)
B = Person('B', age=.74, weight=.72, race=(.2, .6, .2), skin=(.56, .32, .21), scalp=(.03, .02, .017), targets=[(a, .35) for a, _ in eyec])
C = Person('C', age=.98, weight=.38, race=(.1, .5, .4), skin=(.42, .235, .145), scalp=(.40, .33, .28), targets=[(a, .62) for a, _ in eyec]+[('mouth-depression', .5), ('l-eye-bag-incr', .6), ('r-eye-bag-incr', .6)])
def J(p, n): return p.rig.data.bones[n].head_local
def marks(p): return dict(hip=J(p, 'upperleg01.L').z, neck=J(p, 'neck01').z, sh=J(p, 'upperarm01.L'), knee=J(p, 'lowerleg01.L').z, ank=J(p, 'foot.L').z, el=J(p, 'lowerarm01.L'))
TI = (15328, 18001)

# --- A: ropa ---
k = marks(A); arm = lambda c, k: abs(c.x) > .27 or (abs(c.x) > k['sh'].x - .012 and c.z > k['hip'] + .12)
def topA(c, g=0.):
    if arm(c, k): return False
    zt = k['sh'].z - .055 - g - (.02 if c.y < 0 else 0) + .35*max(0, abs(c.x)-.075)
    return k['hip']+.06 < c.z < zt or (abs(abs(c.x)-.092) < .009 - g*.4 and c.z > k['hip']+.2)
def jeans(c, g=0.): return k['ank']+.035+g < c.z < k['hip']+.115-g and abs(c.x) < .34 and not arm(c, k)
tank = cloth('top', (.008, .008, .01), .85, 900, .2); den = weave(mat('jean', (.017, .021, .028), .82, Sheen_Weight=.05), 1300, .5)
X = den.node_tree.nodes; L = den.node_tree.links.new; n = X.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 7; tc = X.new('ShaderNodeTexCoord'); L(tc.outputs['Object'], n.inputs[0]); rp = X.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .4; rp.color_ramp.elements[1].position = .72; rp.color_ramp.elements[0].color = (.013, .016, .022, 1); rp.color_ramp.elements[1].color = (.06, .07, .085, 1); L(n.outputs[0], rp.inputs[0]); L(rp.outputs[0], X['Principled BSDF'].inputs[0])
A.piece('top', TI, tank, 2, topA, .003, .0015, .004); A.piece('jean', TI, den, 2, jeans, .004, .002, .009, .07)
A.piece('tira', TI, cloth('tira', (.75, .68, .55), .8), 3, lambda c: abs(abs(c.x)-.113) < .0055 and c.z > k['sh'].z-.09 and not arm(c, k), .005, .001)
A.cover(lambda c: topA(c, .022) or jeans(c, .03)); A.finish()
# --- A: pose ---
hipA = V((.20, -.40, H1+.115)); A.place(hipA)
for b, q in (('spine05', -5), ('spine04', -4), ('spine03', 2), ('spine02', 5), ('spine01', 7), ('neck01', 8), ('neck02', 8), ('neck03', 7), ('head', 9)): A.rot(b, (1, 0, 0), q)
A.rot('head', (0, 0, 1), 6)
kr, _ = A.limb('R', 'leg', (.33, -.985, .40), (-.15, -.45, 1)); kl, _ = A.limb('L', 'leg', (-.17, -.78, .50), (.9, -.45, .5))
A.orient('foot.R', (.12, -.80, -.58), (0, 0, -1), (0, .5, -1)); A.orient('foot.L', (-.35, -.55, -.75), (0, 0, -1), (-.3, .7, -.6))
ph = V((.225, -.825, .93))
A.limb('R', 'arm', ph+V((-.105, .035, -.02)), (-.8, .45, -.6)); A.limb('L', 'arm', ph+V((.085, .06, -.035)), (.8, .45, -.6))
A.hand('L', (-.62, -.52, .42), (-.35, .15, .9)); A.hand('R', (.72, -.42, .22), (.35, .35, -.75))
for f in (2, 3, 4, 5): A.curl('L', f, (18+3*f, 34, 22)); A.curl('R', f, (22+6*(f-2), 30, 18))
A.curl('L', 1, (6, 14, 10)); A.curl('R', 1, (4, 14, 8))
def phone(p, sd, c, n, up, cm, s=(.075, .155, .009), glow=.0):
    z = V(n).normalized(); y = V(up); y = (y - z*y.dot(z)).normalized(); M = Matrix((y.cross(z), y, z)).transposed().to_4x4(); M.translation = c
    o = box('celular', (0, 0, 0), s, cm, bev=.006, seg=4); p.attach(o, 'wrist.'+sd, M); g = mat('pantalla', (.02, .02, .025), .08, Emission_Strength=glow); g.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.7, .85, 1, 1)
    q = box('pantalla', (0, 0, 0), (s[0]*.92, s[1]*.95, .001), g, bev=0); p.attach(q, 'wrist.'+sd, M @ Matrix.Translation((0, 0, s[2]/2+.0004))); return M
hl = (A.head('finger2-1.L')+A.head('finger5-1.L'))/2; pn = A.side('wrist.L', A.palm('L')); fd = (A.head('finger3-1.L')-A.head('wrist.L')).normalized()
phone(A, 'L', hl + pn*.022 + fd*.03, pn, fd.lerp(V((0, -.6, .5)), .4), mat('funda', (.10, .05, .06), .35), glow=1.2)
# sandalias
def sandal(p, sd):
    r = p.rig.data.bones; m = mat('sandalia', (.012, .011, .012), .42); sg = 1 if sd == 'L' else -1; ii = [i for i in range(13380) if p.rest[i][2] < .11 and p.rest[i][0]*sg > 0]; F = p.rest[ii]
    lo, hi = F[:, 1].min(), F[:, 1].max(); zz = F[:, 2].min(); ys = np.linspace(lo-.006, hi+.004, 26); Lx, Rx = [], []
    for y in ys:
        q = F[np.abs(F[:, 1]-y) < .014]; Lx.append(q[:, 0].min()-.004); Rx.append(q[:, 0].max()+.004)
    f = lambda a: np.convolve(np.pad(a, 2, 'edge'), np.ones(5)/5, 'valid')
    Lx, Rx = f(np.array(Lx)), f(np.array(Rx)); cx = (Lx+Rx)/2; w = (Rx-Lx)/2*np.array([(1-abs(t)**5)**.5 if abs(t) < 1 else .15 for t in np.linspace(-1, 1, 26)]); w = np.maximum(w, .008)
    out = [(cx[i]-w[i], ys[i]) for i in range(26)] + [(cx[i]+w[i], ys[i]) for i in range(25, -1, -1)]; n = len(out)
    vs = [(x, y, zz-.001) for x, y in out]+[(x, y, zz-.014) for x, y in out]; o = mesh('suela', vs, [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)], m, smooth=False)
    o.modifiers.new('b', 'BEVEL').width = .002; p.attach(o, 'foot.'+sd, Matrix(), rest=True)
    bv = BVHTree.FromPolygons([V(c) for c in p.rest], [list(q.vertices) for q in p.body.data.polygons if max(q.vertices) < 13380])
    def strap(a, b, hh, rr=.0032):  # arco sobre el empeine
        a, b = V(a), V(b); pts = []
        for t in np.linspace(0, 1, 15):
            c = a.lerp(b, t); u = V(((t-.5)*1.6*(b.x-a.x)/max(1e-3, abs(b.x-a.x)), 0, 1)) ; h = bv.ray_cast(c + V((0, 0, .13)) + V((u.x*.05, 0, 0)), V((-u.x*.38, 0, -1)).normalized()); q = h[0] if h[0] else c
            pts.append(q + V((0, 0, .002)) if 0 < t < 1 else c)
        o = tube('tira-s', pts, rr, m); p.attach(o, 'foot.'+sd, Matrix(), rest=True); return pts[7]
    y = lambda t: lo+(hi-lo)*t; at = lambda t: (np.interp(y(t), ys, cx-w), np.interp(y(t), ys, cx+w)); z = zz+.002
    a, b = at(.30), at(.42); c = strap((a[0], y(.30), z), (b[1], y(.46), z), .06); a = at(.46); strap((a[0], y(.46), z), (at(.3)[1], y(.30), z), .06)
    strap((np.interp(y(.12), ys, cx)-.012*sg, y(.13), z), (cx[10], y(.42), z+.05), .05)
    g = mat('oro', (.8, .5, .2), .25, Metallic=1.); o = ball('dije', (0, 0, 0), (.007, .007, .004), g, sub=3); p.attach(o, 'foot.'+sd, Matrix.Translation(c+V((0, 0, .004))), rest=True)
    an = r['foot.'+sd].head_local; pts = []
    for t in np.linspace(0, 2*math.pi, 18, endpoint=False):
        d = V((math.cos(t), math.sin(t), 0)); h = bv.ray_cast(an + V((0, .005, .012 + .012*math.sin(t))) + d*.12, -d); pts.append(h[0] + d*.0025)
    o = tube('tobillera', pts, .0034, m, True); p.attach(o, 'foot.'+sd, Matrix(), rest=True)
sandal(A, 'L'); sandal(A, 'R')

# --- B: ropa y pose ---
k2 = marks(B); sl = k2['sh'].lerp(k2['el'], .55)
def shirt(c, g=0.): return k2['hip']+.02+g < c.z < k2['neck']-.005-g+.1*max(0, abs(c.x)-.07) and abs(c.x) < sl.x-g and (abs(c.x) < .2 or c.z > sl.z-.1)
def skirt(c, g=0.): return k2['hip']-.24+g < c.z < k2['hip']+.13-g and abs(c.x) < .3
B.piece('blusa', TI, cloth('blusa', (.56, .20, .58), .85, 700, .25), 2, shirt, .009, .002, .016)
sk = weave(tex('skirt', rough=.85, size=(.42, .42), uv='Object'), 900, .2); B.piece('falda', TI, sk, 2, skirt, .014, .002, .022, .08); B.cover(lambda c: shirt(c, .035) or skirt(c, .05)); B.finish()
hB = V((1.02, -.42, H1+.14)); B.place(hB, up=(.93, .22, .16), front=(-.1, -.38, 1))
for b in ('spine02', 'spine01', 'neck01', 'neck02'): B.rot(b, (.22, -.93, 0), 7)
B.limb('L', 'leg', (.66, -.62, H1+.06), (.1, -.1, 1)); B.limb('R', 'leg', (.72, -.80, H1+.075), (.3, -.45, 1))
side = [sd for sd in 'LR' if B.head('upperleg01.'+sd).y == min(B.head('upperleg01.L').y, B.head('upperleg01.R').y)][0]; far = 'L' if side == 'R' else 'R'
B.limb(side, 'leg', (.73, -.83, H1+.06), (.25, -.35, 1)); B.limb(far, 'leg', (.70, -.50, H1+.07), (.1, .1, 1))
B.orient('foot.'+side, (-.92, .05, .30), (0, 0, -1), (-.15, -1, -.12)); B.orient('foot.'+far, (-.8, -.1, .3), (0, 0, -1), (-.3, -.6, -.5))
pb = V((1.10, -.52, 1.17)); tw = (B.head('head')-pb).normalized()
B.limb(side, 'arm', pb+V((.05, -.035, -.115)), (.3, -.8, -.6)); B.limb(far, 'arm', pb+V((.04, .06, -.13)), (.3, .7, -.6))
B.hand(side, (-.25, .22, 1), (-.2, .85, .05)); B.hand(far, (-.25, -.12, 1), (-.2, -.85, .05))
for sd in 'LR':
    for f in (2, 3, 4, 5): B.curl(sd, f, (24, 38, 24))
    B.curl(sd, 1, (4, 16, 10))
hp = sum(((B.head('finger2-2.'+sd)+B.head('finger5-2.'+sd))/2 for sd in 'LR'), V())/2
yel = mat('funda-a', (.72, .66, .03), .4); Mp = phone(B, side, hp+V((-.012, 0, .06))-tw*.012, tw, (-.2, 0, 1), yel, (.078, .165, .012), glow=1.5)
blk = mat('negro', (.01, .01, .012), .3)
for i, (x, y, r) in enumerate(((-.02, .058, .009), (-.02, .034, .009), (-.02, .010, .009), (.008, .046, .007))): B.attach(lathe('camara', [(0, .002), (r*.7, .002), (r, 0), (r, -.004)], (0, 0, 0), blk), 'wrist.'+side, Mp @ Matrix.Translation((x, y, -.0065)) @ Matrix.Rotation(math.pi, 4, 'X'))

# --- C: ropa y pose ---
k3 = marks(C)
def gown(c, g=0.): return k3['hip']-.02+g < c.z < k3['neck']-.02-g+.12*max(0, abs(c.x)-.08) and abs(c.x) < k3['sh'].x+.02-g and (abs(c.x) < .19 or c.z > k3['sh'].z-.09)
C.piece('bata', TI, weave(tex('mint', rough=.85, size=(.3, .3), uv='Object'), 900, .2), 2, gown, .008, .002, .014, .06); C.cover(lambda c: gown(c, .035) or c.z < k3['hip']-.12); C.finish()
C.place((.86, -1.72, H2+.115), up=(.90, .0, .36), front=(-.36, 0, .9))
for b in ('spine02', 'spine01', 'neck01'): C.rot(b, (0, -1, 0), 5)
for b, q in (('neck02', 7), ('neck03', 7), ('head', 9)): C.rot(b, (0, -1, 0), q)
C.rot('neck03', (1, 0, .3), 5); C.rot('head', (.8, 0, .6), 8)
for sd, y in (('L', 1), ('R', -1)):
    C.limb(sd, 'leg', (.56, -1.72+y*.1, H2+.07), (0, 0, 1)); C.limb(sd, 'arm', (.93, -1.72+y*(.13), H2+.27), (.1, y, -.2)); C.hand(sd, (-.5, -y*.7, -.2), (-.2, 0, -1))
print('cabezas', A.head('head'), B.head('head'), C.head('head'))

# ============ pelo ============
print('[%.0fs] pelo' % (time.time()-T0), flush=True)
def groom(p, name, n, seed, L, m, rad, g=1., out=.02, curl=0., cf=60, part=0., pred=lambda q: True, back=.25, clump=.0, stiff=.35, lift=.5, extra=()):
    bv = p.mesh_eval([p.body]+[x for x in p.parts if 'pestanas' not in x.name]+list(extra)); Pt, Nn, M, E = p.scalp(n, seed, pred); r = np.random.default_rng(seed+1); K = 22; T = []
    R3 = M.to_3x3(); bk = R3 @ V((0, 1, 0)); sd = R3 @ V((1, 0, 0)); top = R3 @ V((0, 0, 1)); Mi = M.inverted(); ctr = M @ (E + V((0, .095, .02)))
    for a, nn in zip(Pt, Nn):
        lx = (Mi @ a).x - part; ln = (L if not callable(L) else L((Mi @ a) - E))*(.86+.2*r.random()); st = ln/(K-1); d = (sd*(1 if lx > 0 else -1)*.8 + bk*back*1.4 + top*.15 + nn*lift).normalized(); q = a - nn*.001; pts = [q.copy()]; ph = r.random()*6.28; vel = d; lay = .003 + out*r.random()**1.5
        fz = V(r.normal(size=3))*.05
        for i in range(1, K):
            t = i/K; vel = (vel*(1-stiff*g) + V((0, 0, -1))*stiff*g + fz*.25).normalized(); q = q + vel*st
            loc, no, _, di = bv.find_nearest(q)
            if loc is not None:
                sgn = (q-loc).dot(no); need = lay*min(1, i/5)
                if di < need or sgn < 0:
                    if di < .09: q = loc + no*need; vel = (vel - no*min(0, vel.dot(no))).normalized()
            pts.append(q.copy())
        if curl:
            ax = [(pts[min(i+1, K-1)]-pts[max(i-1, 0)]).normalized() for i in range(K)]
            for i in range(K): u = ax[i].orthogonal().normalized(); w = ax[i].cross(u); c = curl*min(1, i/6); pts[i] = pts[i] + u*c*math.cos(cf*i*st+ph) + w*c*math.sin(cf*i*st+ph)
        T.append(pts)
    return p.strands(name, np.array(T), rad, m)
face = lambda q: q.z > .045 + max(0, .02-q.y*.2) or q.y > .085
groom(A, 'pelo', 14000, 5, lambda e: .20+.05*max(0, e.z)*8*.5, black, .00011, 1, .009, 0, part=.014, pred=face, back=.95, stiff=.30, lift=.08)
groom(B, 'pelo', 7000, 6, .17, black, .00012, 1, .02, .002, pred=face, back=1.2, stiff=.3)
groom(C, 'pelo', 9500, 7, lambda e: .075+.05*max(0, min(1, (e.y-.03)*9)), grey, .00010, .6, .024, .006, 95, pred=lambda q: q.z > .050 or q.y > .075, back=1.4, stiff=.14, lift=.35)
A.brows(browm); B.brows(browm); C.brows(browg, dens=.6)
bow = cloth('mona', (.015, .015, .02), .95); M3 = C.W('head') @ C.rig.data.bones['head'].matrix_local.inverted(); ce = sum((c for c, _ in C.eyec), V())/2
yy = 1 if (M3.to_3x3() @ V((1, 0, 0))).y > 0 else -1; C.attach(ball('mona', (0, 0, 0), (.02, .02, .03), bow, wr=.012, ws=.015), 'head', Matrix.Translation(M3 @ (ce+V((yy*.083, .08, .075)))))

# ============ cobija (membrana sobre el cuerpo + pliegues) ============
print('[%.0fs] cobija (membrana sobre el cuerpo + pliegues)' % (time.time()-T0), flush=True)
wed = cloth('cuna', (.33, .32, .32), .95, 400, .3)
P0 = [(1.0, H2), (1.72, H2+.42), (1.80, H2+.42), (1.80, H2)]
w = mesh('cuna', [(x-.02, y, z-.035) for y in (-1.40, -2.02) for x, z in P0], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3)], wed, smooth=False); w.modifiers.new('b', 'BEVEL').width = .02
bl = tex('blanket', rough=.95, size=(1.3, 1.3), Sheen_Weight=.03, Sheen_Roughness=.5); weave(bl, 260, .6, dist=.003)
from scipy.ndimage import gaussian_filter
n1, n2 = 220, 230; bv = C.mesh_eval([C.body]+[q for q in C.parts if 'bata' in q.name]+[bed2, w]); G = np.zeros((n1, n2)); XY = np.zeros((n1, n2, 2))
for a, u in enumerate(np.linspace(0, 1, n1)):
    for b, v in enumerate(np.linspace(0, 1, n2)):
        x = .43+u*(.82+.05*math.sin(v*9)+.03*mn.noise(V((v*7, 1, 0)))); y = -1.16-v*1.06; h = bv.ray_cast(V((x, y, 1.9)), V((0, 0, -1))); XY[a, b] = x, y; G[a, b] = h[0].z if h[0] else H2-.02
        if x < .95: G[a, b] = max(G[a, b], H2 + (.13-.05*(.95-x))*max(math.exp(-((y+1.63)/.075)**2), math.exp(-((y+1.83)/.075)**2))*min(1, (.98-x)/.1+.5))
G = np.maximum(gaussian_filter(G, 1.2), G) + .032; Hh = np.full_like(G, G.max()+.1)
for i in range(260): Hh = np.maximum(G, gaussian_filter(Hh, 3.0) - .0016)   # la tela cae hasta apoyarse
Hh = np.maximum(G, gaussian_filter(Hh, 1.6)); P = np.zeros((n1, n2, 3)); U = XY*[1.02, 1.05]; air = np.clip((Hh-G)/.05, 0, 1)
for a in range(n1):
    for b in range(n2):
        x, y = XY[a, b]; q = V((x*2.1+y*1.3, y*2.6-x*.8, 0)); wv = mn.fractal(q*1.4, .8, 2, 3)
        f1 = (1-abs(mn.noise(V((x*3.2+wv*.5, y*7.5+wv, 3)))*2))**3; f2 = (1-abs(mn.noise(V((x*9+wv, y*5.5-wv, 8)))*2))**4; k = .55+.45*air[a, b]
        e = max(0, 1-(n1-1-a)/9); P[a, b] = (x+.012*wv, y+.012*mn.noise(q*2), Hh[a, b] + k*(.030*max(0, f1)+.013*max(0, f2)) + .010*wv*k + .022*math.sin(e*math.pi/1.3))
P[..., 2] = np.maximum(P[..., 2], G+.004); cob = grid('cobija', P, bl, U); me = cob.data
q = cob.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; q.offset = 1; q = cob.modifiers.new('ss', 'SUBSURF'); q.levels = 1; q.render_levels = 1; me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))

# ============ objetos ============
print('[%.0fs] objetos' % (time.time()-T0), flush=True)
foam = weave(mat('espuma', (.80, .43, .36), .95, Subsurface_Weight=.1, Subsurface_Scale=.01), 330, .5, dist=.003)
# cuna rosada de espuma
pts = [(.50, -1.36, H2-.01), (.92, -1.36, H2-.01), (.60, -1.36, H2+.36), (.92, -1.36, H2+.36)]; o = mesh('espuma', [(x, y+dy, z) for dy in (0, .30) for x, y, z in pts], [(0, 1, 3, 2), (5, 4, 6, 7), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], foam, smooth=False); o.rotation_euler = (0, 0, 0)
o.modifiers.new('b', 'BEVEL').width = .008; q = o.modifiers.new('s', 'SUBSURF'); q.subdivision_type = 'SIMPLE'; q.levels = q.render_levels = 5; t = bpy.data.textures.new('e', 'CLOUDS'); t.noise_scale = .05; q = o.modifiers.new('d', 'DISPLACE'); q.texture = t; q.strength = .0025
pad = weave(mat('panito', (.20, .36, .66), .95, Sheen_Weight=.4), 420, .5, dist=.002); pillow('panito', (.80, -1.375, H2+.14), (.30, .26, .03), pad, (math.pi/2-.05, .25, 0), .006)
# cojines
pillow('cojin-azul', (-.02, -.13, H1+.24), (.42, .42, .15), cloth('c1', (.30, .52, .62)), (1.25, .55, .1))
teal = cloth('c2', (.01, .30, .40)); pillow('cojin-teal', (1.22, -.17, H1+.17), (.46, .42, .15), teal, (1.1, .25, .05)); pillow('cojin-teal2', (1.40, -.30, H1+.10), (.45, .40, .16), teal, (.2, -.1, .2))
pillow('almohada-b', (1.72, -.30, H1+.13), (.46, .60, .19), weave(tex('mint', (.95, .8, .55), rough=.9, size=(.5, .5)), 700, .3), (.0, -.25, .1))
# bolsas con munecas
plastic = mat('plastico', (1, 1, 1), .12, Transmission_Weight=1., IOR=1.12, Alpha=.45)
hot = cloth('fucsia', (.80, .05, .24), .9, 120, 1.); peach = cloth('salmon', (.78, .30, .26), .9, 160, 1.)
for i in range(7): ball('tul', (.47+R.uniform(-.1, .1), -.43+R.uniform(-.07, .07), H1+.06+R.uniform(0, .05)), (.06, .05, .04), hot if i < 5 else peach, (R.random(), R.random(), 0), .016, .022)
for i in range(4): ball('muneca', (.52+R.uniform(-.05, .06), -.60+R.uniform(-.02, .04), H1+.10+R.uniform(0, .05)), (.035, .03, .035), peach, wr=.012, ws=.013)
ball('bolsa', (.48, -.46, H1+.075), (.17, .12, .085), plastic, wr=.05, ws=.05)
def label(w=512, h=256):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (w, h), (96, 92, 190)); d = ImageDraw.Draw(im)
    for i, c in enumerate(((230, 60, 80), (240, 150, 50), (245, 220, 80), (90, 190, 110), (70, 140, 220))): d.ellipse([20+i*9, 140+i*9, w-20-i*9, 420-i*9], fill=c)
    d.ellipse([75, 195, w-75, 400], fill=(120, 130, 215))
    for i in range(6): x = 85+i*58; d.ellipse([x, 30, x+52, 100], fill=[(255, 170, 60), (255, 120, 170), (255, 230, 110)][i % 3], outline=(255, 255, 255), width=5)
    d.rectangle([400, 110, 480, 190], fill=(245, 245, 245)); [d.line([408, 122+i*12, 470, 122+i*12], fill=(60, 60, 60), width=3) for i in range(5)]
    im.save(TEX+'/label.png')
label(); lm = tex('label', rough=.25, size=(1, 1)); o = box('caja-muneca', (.47, -.66, H1+.055), (.22, .035, .10), lm, (-.25, 0, .08), .002); o.data.uv_layers[0].data.foreach_set('uv', np.array([(o.data.vertices[k].co.x/.22+.5, o.data.vertices[k].co.z/.10+.5) for p in o.data.polygons for k in p.vertices], 'f4').reshape(-1))
ball('bolsa-negra', (.74, -.30, H1+.09), (.13, .11, .09), mat('bolsa-n', (.008, .008, .009), .25), wr=.03, ws=.06)

# repisa con frascos
ZS = 1.52; box('repisa', (1.18, -.10, ZS), (1.12, .20, .035), mat('repisa', (.012, .011, .011), .4), bev=.003); br = mat('blanco', (.75, .76, .77), .5); box('soporte', (1.40, -.012, ZS-.17), (.025, .012, .3), br); box('soporte2', (1.40, -.09, ZS-.022), (.025, .16, .01), br)
sat = lambda n, c, r=.3, **k: mat(n, c, r, **k); Z = ZS+.018; colr = lambda *c: sat('f', c, .28, Coat_Weight=.4)
def bottle(x, y, r, h, body, cap, kind='b'):
    if kind == 'tube':  # tubo de crema parado sobre la tapa
        n = 28; vs = []
        for z, a, b in ((0, r*.8, r*.8), (.02, r*.8, r*.8), (.022, r, r*.9), (h*.6, r*1.12, r*.5), (h, r*1.2, .002)): vs += [(a*math.cos(t), b*math.sin(t), z) for t in np.linspace(0, 2*math.pi, n, endpoint=False)]
        o = mesh('tubo', vs, [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(4) for j in range(n)], body); o.data.materials.append(cap); [setattr(p, 'material_index', 1) for p in list(o.data.polygons)[:n]]; o.location = (x, y, Z); o.rotation_euler = (0, 0, R.uniform(-.3, .3)); return
    if kind == 'jar': lathe('tarro', [(0, 0), (r, 0), (r, h*.68), (r*.95, h*.7)], (x, y, Z), body); lathe('tapa', [(r*1.03, h*.7), (r*1.03, h*.98), (r*.97, h), (0, h)], (x, y, Z), cap); return
    lathe('frasco', [(0, 0), (r*.95, 0), (r, .004), (r, h*.68), (r*.85, h*.75), (r*.4, h*.79), (r*.4, h*.81)], (x, y, Z), body); lathe('tapa', [(r*.5, h*.8), (r*.5, h*.97), (r*.42, h), (0, h)], (x, y, Z), cap)
    lathe('etq', [(r*1.012, h*.18), (r*1.012, h*.55)], (x, y, Z), colr(*R.choice([(.8, .8, .8), (.5, .4, .65), (.75, .6, .3), (.2, .4, .3)])))
wht, red, pnk, grn, gold, blk2, blu = colr(.8, .8, .8), colr(.6, .02, .03), colr(.75, .2, .32), colr(.0, .28, .13), sat('oro2', (.85, .55, .15), .25, Metallic=.9), colr(.015, .015, .015), colr(.05, .2, .5)
clr = sat('vidrio', (.85, .9, .95), .05, Transmission_Weight=.9)
for a in ((.66, -.10, .024, .19, pnk, pnk, 'tube'), (.72, -.08, .026, .22, colr(.62, .55, .72), blk2), (.765, -.13, .018, .17, colr(.7, .6, .4), wht), (.82, -.09, .034, .20, gold, gold, 'tube'), (.875, -.11, .026, .15, pnk, wht), (.935, -.08, .042, .13, wht, red, 'jar'), (.925, -.155, .036, .07, wht, wht, 'jar'), (1.0, -.10, .02, .12, blu, wht), (1.03, -.14, .017, .10, wht, wht), (1.045, -.07, .02, .13, wht, blu), (1.085, -.10, .024, .18, grn, grn), (1.125, -.06, .02, .15, wht, wht), (1.16, -.14, .02, .10, clr, wht), (1.20, -.08, .022, .09, pnk, wht), (1.24, -.15, .015, .07, wht, red)): bottle(*a)
bottle(1.27, -.08, .028, .15, sat('plata', (.6, .6, .6), .2, Metallic=1.), sat('plata2', (.6, .6, .6), .2, Metallic=1.)); ball('bombillo', (1.27, -.08, Z+.185), (.028, .028, .036), clr, sub=4)
for x, y, s, c in ((1.28, -.16, (.11, .04, .025), red), (1.36, -.10, (.09, .06, .05), colr(.15, .07, .04)), (1.42, -.16, (.06, .03, .02), red), (1.47, -.12, (.10, .05, .035), wht), (1.60, -.14, (.09, .05, .02), wht), (1.55, -.16, (.04, .03, .03), pnk)): box('cajita', (x, y, Z+s[2]/2), s, c, (0, 0, R.uniform(-.2, .2)), .002)
fw = sat('marco-foto', (.28, .13, .04), .35)
for a, b, s in ((0, .078, (.13, .015, .016)), (0, -.078, (.13, .015, .016)), (-.058, 0, (.016, .015, .16)), (.058, 0, (.016, .015, .16))): box('portarretrato', V((1.50, -.065, Z+.092))+Euler((-.18, 0, -.12)).to_matrix() @ V((a, 0, b)), s, fw, (-.18, 0, -.12), .004)
box('foto', (1.50, -.062, Z+.092), (.11, .004, .15), tex('cement', (.5, .55, .5), size=(.1, .1)), (-.18, 0, -.12), 0)

# perchero, bolsos, sombrero
ZH = 1.93; box('perchero', (.32, -.012, ZH), (.52, .012, .022), blk)
for x in np.linspace(.09, .55, 6): tube('gancho', [(x, -.015, ZH), (x, -.05, ZH-.01), (x, -.06, ZH+.025), (x, -.055, ZH+.045)], .005, blk); ball('g', (x, -.055, ZH+.048), (.009,)*3, blk, sub=2)
lea = weave(mat('cuero', (.012, .012, .013), .45), 300, .4); strapm = cloth('correa', (.012, .012, .013), .8)
def bag(c, s, m, hook, rot=(0, 0, 0), w=.012, sm=None, wr=.006):
    o = ball('bolso', c, s, m, rot, 0)
    for v in o.data.vertices:
        q = V((v.co.x/s[0], v.co.y/s[1], v.co.z/s[2])); k = (abs(q.x)**4+abs(q.y)**2.5+abs(q.z)**4)**-.25; w2 = 1-.22*max(0, q.z); v.co = V((q.x*k*s[0]*w2, q.y*k*s[1]*(1-.45*max(0, q.z)), q.z*k*s[2])); v.co += q*(wr*mn.fractal(V((v.co.x*13, v.co.y*13, v.co.z*7))+V(c)*9, .7, 2, 3))
    tube('borde', [M2 for M2 in [V(c)+Euler(rot).to_matrix() @ V((s[0]*.74*math.cos(t), s[1]*.5*math.sin(t), s[2]*.9)) for t in np.linspace(0, 6.283, 14)[:-1]]], .004, sm or strapm, True); [tube('correa', [(c[0]+q*s[0]*.8, c[1], c[2]+s[2]*.5), (c[0]+q*s[0]*.85, c[1]-.01, c[2]+s[2]*1.3), (hook+q*.012, -.055, ZH-.06), (hook, -.052, ZH+.012)], .0015, sm or strapm, flat=w) for q in (-1, 1)]
bag((.02, -.10, 1.33), (.13, .055, .10), lea, .15, (0, .35, 0)); bag((.10, -.12, 1.16), (.15, .07, .12), strapm, .17, (0, .1, 0)); bag((.31, -.09, 1.38), (.11, .04, .10), lea, .28)
bag((.50, -.09, 1.32), (.095, .045, .13), weave(mat('verde', (.018, .05, .035), .5), 300, .3), .40, (0, -.3, 0)); ora = cloth('mochila', (.50, .17, .015), .95, 200, .8); bag((.37, -.15, 1.14), (.125, .085, .15), ora, .36, sm=ora)
for q in (-1, 1): # correa tejida bicolor
    pts = [V((.37+q*.09, -.16, 1.24)), V((.36+q*.08, -.13, 1.5)), V((.36+q*.02, -.065, ZH-.05)), V((.36, -.06, ZH+.012))]
    for ph, m in ((0, cloth('hiloA', (.35, .12, .03))), (2.1, cloth('hiloB', (.7, .62, .45))), (4.2, strapm)):
        f = lambda t: (pts[0]*(1-t)**3+pts[1]*3*t*(1-t)**2+pts[2]*3*t*t*(1-t)+pts[3]*t**3); tube('trenza', [f(t)+V((math.cos(t*62+ph), .5*math.sin(t*62+ph), 0))*.0075 for t in np.linspace(0, 1, 130)], .0062, m, res=2)
for i in range(26): x = .44+R.normal()*.008; tube('borla', [(.44, -.235, 1.10), (x, -.24, 1.05), (x+R.normal()*.006, -.235, .97)], .0016, cloth('b', (.6, .5, .35)) if i % 2 else strapm, res=2)
ball('bolsa-rosa', (.16, -.13, 1.60), (.045, .035, .10), hot, wr=.014, ws=.035); [ball('papel', (.36+R.uniform(-.06, .06), -.15, 1.31+R.uniform(0, .05)), (.04, .035, .035), [wht, sat('pl', (.75, .5, .6), .3), blu][i % 3], wr=.012, ws=.025) for i in range(6)]
tube('bufanda', [(.24, -.07, ZH-.0), (.23, -.09, 1.8), (.25, -.08, 1.62)], .003, cloth('buf', (.3, .42, .2)), flat=.022)
straw = weave(mat('paja', (.62, .50, .33), .85), 160, 1., dist=.004); th = np.linspace(0, 2*math.pi, 60)
for i in range(17):  # visera de paja en espiral
    r = .045+i*.0056; z = .0 if i > 8 else (8-i)*.008; pts = [(.60+r*math.cos(t)*(1+.05*math.sin(3*t)), -.035-z-.012*math.sin(t*2+i*.05)-abs(i-8)*.001, 1.79+r*1.12*math.sin(t)-.0016*i + .003*math.sin(t*28+i*math.pi)) for t in th[:-1]]; tube('paja', pts,   .0058, straw, True, res=3)

# cortina
cur = weave(tex('curtain', rough=.9, size=(1.25, 1.25), Transmission_Weight=0.), 800, .25); ZR = 2.02; ZB = .90; Yc0, Yc1 = -.62, -1.62; nw = 420; P = np.zeros((nw, 60, 3)); U = np.zeros((nw, 60, 2))
for a, s in enumerate(np.linspace(0, 1, nw)):
    for b, t in enumerate(np.linspace(0, 1, 60)):
        y = Yc0+(Yc1-Yc0)*s; am = .014+.012*t; ph = s*62+1.7*mn.noise(V((s*5, t*.7, 0)))*2; x = XB-.075+am*min(1, .45+t*3)*math.sin(ph)*(.6+.6*mn.noise(V((s*8, 0, 4)))**2)+.012*mn.noise(V((s*9, t*3, 7)))
        P[a, b] = (x, y+.008*math.cos(ph)-.02*t*(s-.5), ZR+.02+(ZB-ZR)*t+.006*math.sin(ph*.5)*t); U[a, b] = (s*1.28, -t*1.12)
grid('cortina', P, cur, U); box('riel', (XB-.028, (Yc0+Yc1)/2, ZR), (.018, 1.14, .022), blk)
tube('cruz', [(XB-.01, -.10, 1.84), (XB-.012, -.10, 1.93)], .004, steel); tube('cruz', [(XB-.01, -.07, 1.90), (XB-.01, -.13, 1.90)], .004, steel); tube('rama', [(XB-.012, -.10, 1.88), (XB-.03, -.13, 1.86), (XB-.03, -.15, 1.88)], .0015, mat('hoja', (.2, .25, .1), .8))

# mesa de noche y objetos
wood = tex('door', (1.9, .8, .5), rough=.35, size=(1.2, 1.)); ZN = .84; box('mesa', (XB-.20, -2.20, ZN/2), (.36, .95, ZN), wood, bev=.008); box('mesa-t', (XB-.20, -2.20, ZN), (.40, 1.0, .03), wood, bev=.006)
for y in (-1.98, -2.43): box('cajon', (XB-.385, y, ZN-.16), (.012, .42, .2), wood, bev=.005); ball('tir', (XB-.40, y, ZN-.16), (.012,)*3, steel, sub=3)
Z = ZN+.015
def at(x, y, h=0): return (XB-x, y, Z+h)
def pump(x, y, r, h, m):
    lathe('dispensador', [(0, 0), (r, 0), (r*1.02, .005), (r, h*.72), (r*.7, h*.8), (r*.35, h*.83), (r*.35, h*.9), (r*.15, h*.9), (r*.15, h)], at(x, y), m); box('pico', at(x+.02, y, h), (.055, .014, .01), m)
cream = colr(.78, .72, .6); pump(.18, -1.86, .032, .23, cream); pump(.27, -1.82, .024, .15, wht)
# osito de peluche
tx, ty = .24, -2.02; fur = weave(mat('peluche', (.72, .56, .36), 1., Sheen_Weight=.6), 260, 1., dist=.006); pk = cloth('pk', (.75, .25, .35)); paw = cloth('pt', (.8, .68, .5))
bear = [((0, 0, .075), (.055, .058, .07)), ((.0, 0, .175), (.05, .056, .048)), ((0, .043, .215), (.014, .022, .022)), ((0, -.043, .215), (.014, .022, .022)), ((.035, .055, .03), (.05, .025, .027)), ((.035, -.055, .03), (.05, .025, .027)), ((.03, .062, .105), (.024, .02, .042)), ((.03, -.062, .105), (.024, .02, .042))]
bo = [ball('oso', at(tx+c[0], ty+c[1], c[2]), (s[0], s[1], s[2]), fur, wr=.003, ws=.02, sub=4) for c, s in bear]
ball('hocico', at(tx+.047, ty, .162), (.02, .025, .019), paw, sub=4); ball('nariz', at(tx+.067, ty, .170), (.005, .008, .006), blk, sub=3)
for q in (-1, 1): ball('ojo-oso', at(tx+.046, ty+q*.02, .188), (.005,)*3, blk, sub=3); ball('planta', at(tx+.082, ty+q*.055, .03), (.005, .017, .018), pk, sub=3)
ball('lazo', at(tx+.05, ty+.018, .128), (.008, .018, .012), pk, sub=3); ball('lazo', at(tx+.05, ty-.018, .128), (.008, .018, .012), pk, sub=3)
fm = mat('pelusa', (.75, .60, .40), .8); H = []
for o in bo:
    v = o.data.vertices; ii = R.choice(len(v), 1100)
    for i in ii: p0 = o.matrix_basis @ v[i].co; d = (v[i].normal+V(R.normal(size=3))*.55).normalized(); p0 = V(o.location)+v[i].co; H.append([p0, p0+d*.004, p0+d*.007+V((0, 0, -.001))])
h = bpy.data.hair_curves.new('pelusa'); h.add_curves([3]*len(H)); h.points.foreach_set('position', np.array(H, 'f4').reshape(-1)); (h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', np.tile([.00028, .0002, .00008], len(H)).astype('f4')); h.materials.append(fm); col.objects.link(bpy.data.objects.new('pelusa', h))
box('panuelos', at(.22, -2.145, .03), (.10, .15, .06), tex('cement', (.9, .95, 1), rough=.6, size=(.05, .05)), bev=.004); ball('pa', at(.22, -2.145, .075), (.04, .06, .022), tex('blanket', (1, 1, 1), size=(.12, .12), uv='Object'), wr=.025, ws=.025)
ros = colr(.85, .16, .26); fy = -2.245; ball('rana', at(.24, fy, .045), (.028, .032, .04), ros, sub=4); ball('rana-c', at(.24, fy, .10), (.03, .037, .028), ros, sub=4)
for q in (-1, 1): ball('rana-o', at(.255, fy+q*.021, .13), (.012,)*3, ros, sub=3); ball('rana-p', at(.268, fy+q*.021, .133), (.005,)*3, blk, sub=3)
tube('rana-t', [at(.22, fy, .13), at(.21, fy, .2), at(.22, fy, .24)], .004, wht); ball('rana-l', at(.24, fy+.01, .265), (.028, .028, .036), ros, (0, .4, 0), sub=4)
ly = -2.35; lathe('lampara-b', [(0, 0), (.045, 0), (.05, .01), (.055, .04), (.03, .08), (.012, .10), (.012, .13)], at(.2, ly), colr(.03, .018, .015)); sh = mat('pantalla-l', (.80, .80, .80), .8, Transmission_Weight=.1); lathe('lampara-p', [(.066, .12), (.062, .27), (.0615, .27), (.0655, .12)], at(.2, ly), sh)
ball('bolso-n', at(.24, -2.50, .07), (.07, .10, .08), strapm, wr=.012, ws=.07); tube('cable', [at(.36, -2.25, 0), at(.41, -2.24, -.02), at(.415, -2.28, -.2), at(.41, -2.26, -.4)], .003, blk)
# almohadas de la cama 2
pillow('alm-rosa', (1.50, -2.06, H2+.17), (.42, .34, .13), cloth('ar', (.66, .15, .42)), (1.15, .1, 1.25), .012); pillow('alm-crema', (1.53, -2.14, H2+.13), (.40, .30, .10), cloth('ac', (.72, .66, .55)), (1.05, .05, 1.3), .012); pillow('alm-azul', (1.42, -2.22, H2+.075), (.44, .36, .15), cloth('aa', (.22, .38, .68)), (.35, .1, 1.2), .014)

# ============ luz ============
print('[%.0fs] luz' % (time.time()-T0), flush=True)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
def light(n, loc, e, r, c, kind='POINT'):
    l = bpy.data.lights.new(n, kind); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new(n, l); o.location = loc; col.objects.link(o); return o
light('bombillo-techo', (-.12, -1.75, 2.28), 44, .055, (1., .97, .92))
light('relleno', (.3, -2.9, 1.9), 4, .4, (.85, .93, 1))

# ============ animacion ============
print('[%.0fs] animacion' % (time.time()-T0), flush=True)
def wob(p, bone, ax, amp, per, ph=0., step=6):
    q0 = p.rig.pose.bones[bone].rotation_quaternion.copy(); R3 = (p.W(bone).to_3x3()).normalized().inverted(); a = R3 @ V(ax)
    for f in range(1, N+step, step): p.rig.pose.bones[bone].rotation_quaternion = q0 @ Quaternion(a, math.radians(amp*(math.sin(f/FPS*6.283/per+ph)+.35*math.sin(f/FPS*6.283/per*2.3+ph*2)))); p.rig.pose.bones[bone].keyframe_insert('rotation_quaternion', frame=f)
    p.rig.pose.bones[bone].rotation_quaternion = q0
for p, ax, a in ((A, (1, 0, 0), .5), (B, (0, 1, 0), .5), (C, (0, 1, 0), .35)): wob(p, 'spine02', ax, a, 3.6)
wob(A, 'head', (1, 0, 0), .9, 4.6, 1); wob(A, 'head', (0, 0, 1), 0, 4) if 0 else None
wob(A, 'finger1-1.R', (1, .3, 0), 7, 1.15, step=3); wob(A, 'finger2-1.R', (1, 0, .3), 6, 1.15, .6, step=3)
wob(B, 'finger1-2.'+side, (1, 0, 0), 6, 1.4, step=3); wob(B, 'lowerarm01.'+side, (0, 1, 0), .5, 3.1); wob(C, 'head', (0, .4, 1), 1.3, 5.2, .5); wob(B, 'foot.'+side, (0, 1, 0), 1.6, 3.3)

# ============ camara en primera persona ============
print('[%.0fs] camara en primera persona' % (time.time()-T0), flush=True)
cd = bpy.data.cameras.new('ojos'); cam = bpy.data.objects.new('ojos', cd); col.objects.link(cam); S.camera = cam; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.lens = 18/math.tan(math.radians(22.5)); cd.clip_start = .02
#        t(s)  x     y      z     guinada  cabeceo
KEY = [(0.0, .16, -1.95, 1.47, -21, -15), (.6, .16, -1.95, 1.47, -19, -15), (1.7, .18, -1.94, 1.46, -1, -17), (2.9, .19, -1.93, 1.46, 4, -17.5), (4.2, .20, -1.92, 1.46, 26, -17), (5.2, .20, -1.90, 1.46, 42, -15), (6.6, .22, -1.88, 1.45, 68, -11), (7.6, .25, -1.85, 1.44, 82, -10), (8.7, .27, -1.83, 1.43, 87, -11), (10., .28, -1.83, 1.43, 95, -12)]
from scipy.interpolate import PchipInterpolator
K = np.array(KEY); F = PchipInterpolator(K[:, 0], K[:, 1:])
def nz(t, s, f): return mn.noise(V((t*f, s*7.3, 1.1)))
for f in range(1, N+1):
    t = (f-1)/FPS; x, y, z, yaw, pit = np.mean([F(min(10, max(0, t+d))) for d in np.linspace(-.25, .25, 7)], 0); br = math.sin(t*6.283/3.4)
    cam.location = (x+.012*nz(t, 1, .7), y+.012*nz(t, 2, .7), z+.007*br+.006*nz(t, 3, 1.1))
    cam.rotation_mode = 'QUATERNION'; q = Euler((math.radians(90+pit+.35*br+.9*nz(t, 4, .9)+.18*nz(t, 5, 4)), math.radians(1.1*nz(t, 6, .6)+1.2*math.sin(t*.5)), math.radians(-(yaw+1.1*nz(t, 7, .8)+.2*nz(t, 8, 4)))), 'XYZ').to_quaternion()
    if f > 1 and q.dot(qp) < 0: q.negate()
    qp = q.copy(); cam.rotation_quaternion = q; cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)

# ============ render ============
print('[%.0fs] render' % (time.time()-T0), flush=True)
S.render.engine = 'CYCLES'; c = S.cycles; c.samples = 12; c.use_adaptive_sampling = False; c.use_light_tree = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'BALANCED'; c.denoising_prefilter = 'FAST'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1; S.world.light_settings.distance = 1.0; S.world.node_tree.nodes['Background'].inputs[0].default_value = (.36, .37, .37, 1)
S.render.use_persistent_data = True; S.render.use_motion_blur = False; S.render.motion_blur_shutter = .35; S.render.resolution_x, S.render.resolution_y = 1080, 1920
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .55
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True); print('GUARDADO', OUT)
