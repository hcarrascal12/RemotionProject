import bpy, bmesh, math, random, json, os
from mathutils import Vector, Matrix, Euler, Quaternion
R=os.path.dirname(os.path.abspath(__file__)); T=R+'/tex/'; A=R+'/assets/'
def link(o,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def empty(name,parent=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,None); link(o,parent); o.location=loc; o.rotation_euler=rot; return o
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
_m={}
def mat(name,color=(.8,.8,.8),rough=.5,metal=0,coat=0,sheen=0,sss=0,bump=0,bscale=200,rvar=0,trans=0,spec=.5,emit=0):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; I=b.inputs
    if isinstance(color,str): color=srgb(color)
    I['Base Color'].default_value=(*color,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12; I['Sheen Weight'].default_value=sheen; I['Specular IOR Level'].default_value=spec
    I['Transmission Weight'].default_value=trans
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.01,.006,.004)
    if emit: I['Emission Color'].default_value=(*color,1); I['Emission Strength'].default_value=emit
    if bump or rvar:
        tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=4
        nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.002
            nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],I['Normal'])
        if rvar:
            n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=9; n2.inputs['Detail'].default_value=6; nt.links.new(tc.outputs['Object'],n2.inputs['Vector'])
            mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(0,rough-rvar); mr.inputs['To Max'].default_value=rough+rvar
            nt.links.new(n2.outputs['Fac'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],I['Roughness'])
    _m[name]=m; return m
def texmat(name,tex,size=1.0,rot=0,tint=None,tintfac=1,gain=1,rough=None,bump=.3,coat=0,sat=1,axis='Z',dist=.003,flat=None):
    """photo texture, box projected in metres"""
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; L=nt.links.new; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/size,)*3
    mp.inputs['Rotation'].default_value={'Z':(0,0,rot),'X':(rot,0,0),'Y':(0,rot,0)}[axis]
    L(tc.outputs['Object'],mp.inputs['Vector'])
    def img(k,cs):
        i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{T}{tex}_{k}_1k.jpg',check_existing=True); i.image.colorspace_settings.name=cs
        i.projection='BOX'; i.projection_blend=.1; L(mp.outputs['Vector'],i.inputs['Vector']); return i
    d=img('diff','sRGB'); r=img('rough','Non-Color')
    h=nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=gain; L(d.outputs['Color'],h.inputs['Color'])
    out=h.outputs['Color']
    if tint:
        c=srgb(tint) if isinstance(tint,str) else tint
        bw=nt.nodes.new('ShaderNodeRGBToBW'); L(h.outputs['Color'],bw.inputs['Color'])
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=tintfac
        v=bw.outputs['Val']
        if flat:
            ma=nt.nodes.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=flat[0]; ma.inputs[2].default_value=flat[1]*(1-flat[0]); L(v,ma.inputs[0]); v=ma.outputs[0]
        mx.inputs[6].default_value=(*c,1); L(v,mx.inputs[7]); out=mx.outputs[2]
    L(out,b.inputs['Base Color'])
    if rough is None: L(r.outputs['Color'],b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value=rough
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=dist
    L(d.outputs['Color'],bp.inputs['Height']); L(bp.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    _m[name]=m; return m
def imgmat(name,path,rough=.8,trans=0):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(path)
    nt.links.new(i.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; _m[name]=m; return m
def setm(o,m):
    o.data.materials.clear(); o.data.materials.append(m); return o
def smooth(o,angle=40):
    for p in o.data.polygons: p.use_smooth=True
    try: o.data.set_sharp_from_angle(angle=math.radians(angle))
    except Exception: pass
    return o
def frombm(bm,name,m=None,parent=None,loc=(0,0,0),rot=(0,0,0),sm=True):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); link(o,parent); o.location=loc; o.rotation_euler=rot
    if m: setm(o,m)
    if sm: smooth(o)
    return o
def box(size,m,parent=None,loc=(0,0,0),rot=(0,0,0),r=.004,seg=2,name='box'):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    if r>0: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,min(size)*.49),segments=seg,profile=.5,affect='EDGES')
    return frombm(bm,name,m,parent,loc,rot,r>0)
def cyl(r,h,m,parent=None,loc=(0,0,0),rot=(0,0,0),r2=None,n=40,bev=.0015,name='cyl'):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev: 
        e=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)]
        bmesh.ops.bevel(bm,geom=e,offset=bev,segments=2,profile=.5,affect='EDGES')
    return frombm(bm,name,m,parent,loc,rot)
def lathe(prof,m,parent=None,loc=(0,0,0),n=64,name='lathe'):
    bm=bmesh.new(); rows=[[bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z)) for i in range(n)] for r,z in prof]
    for a,b in zip(rows,rows[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return frombm(bm,name,m,parent,loc)
def fillet(pts,r,n=6,cyclic=False):
    out=[]; P=[Vector(p) for p in pts]; N=len(P)
    for i in range(N):
        if not cyclic and i in (0,N-1): out.append(P[i]); continue
        a,b,c=P[i-1],P[i],P[(i+1)%N]; u=(a-b); v=(c-b); rr=min(r,u.length*.49,v.length*.49); p=b+u.normalized()*rr; q=b+v.normalized()*rr
        for k in range(n+1): t=k/n; out.append((1-t)**2*p+2*(1-t)*t*b+t*t*q)
    return out
def tube(pts,r,m,parent=None,fil=.05,cyclic=False,name='tube',loc=(0,0,0),rot=(0,0,0),res=4,n=6):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    q=fillet(pts,fil,n,cyclic) if fil else [Vector(p) for p in pts]
    s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=cyclic; s.use_smooth=True
    for p,v in zip(s.points,q): p.co=(*v,1)
    o=bpy.data.objects.new(name,c); link(o,parent); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def shape(paths,depth,m,parent=None,loc=(0,0,0),rot=(0,0,0),bev=.001,scale=1,name='shape',smoothp=False,bres=2):
    """filled 2D outline(s) extruded; lies in XY, thickness along Z"""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(depth/2-bev,0); c.bevel_depth=bev; c.bevel_resolution=bres; c.offset=-bev
    for q in paths:
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for p,v in zip(s.points,q): p.co=(v[0]*scale,v[1]*scale,0,1)
    o=bpy.data.objects.new(name,c); link(o,parent); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def text(s,size,depth,m,parent=None,loc=(0,0,0),rot=(0,0,0),font='fredoka',bev=.0015,off=0,name='text',bres=2):
    c=bpy.data.curves.new(name,'FONT'); c.body=s; c.font=bpy.data.fonts.load(A+font+'.ttf',check_existing=True); c.size=size; c.align_x='CENTER'; c.align_y='CENTER'
    c.extrude=max(depth/2-bev,0); c.bevel_depth=bev; c.bevel_resolution=bres; c.offset=off; c.resolution_u=8
    o=bpy.data.objects.new(name,c); link(o,parent); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def rrect(w,h,r,n=8):
    p=[]
    for cx,cy,a in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(n+1): t=math.radians(a+90*k/n); p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def subsurf(o,l=2):
    s=o.modifiers.new('s','SUBSURF'); s.levels=l; s.render_levels=l; return o
def meshed(o):
    """curve/text -> mesh copy, cheaper per frame"""
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new(o.name+'_m',me); link(n,o.parent); n.matrix_local=o.matrix_local.copy(); bpy.data.objects.remove(o); return n
def light(kind,loc,target,energy,color=(1,1,1),size=1,sizey=None,angle=None,cam=False):
    d=bpy.data.lights.new('L',kind); d.energy=energy; d.color=color; o=bpy.data.objects.new('L',d); link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if kind=='AREA': d.shape='RECTANGLE'; d.size=size; d.size_y=sizey or size
    if angle is not None: d.angle=angle
    o.visible_camera=cam; return o
