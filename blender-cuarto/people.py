"""Figuras humanas genericas (base MakeHuman/MPFB, CC0): cuerpo, pose, ropa y pelo."""
import bpy, bmesh, math, addon_utils, numpy as np
from mathutils import Vector as V, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
upd = lambda: bpy.context.view_layer.update()

def mat(name, color=(.8, .8, .8), rough=.6, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m

class Person:
    def __init__(s, name, age=.5, weight=.5, race=(.1, .4, .5), skin=(.4, .2, .12), height=.45, targets=(), muscle=.5, vein=.08, scalp=None):
        d = TargetService.get_default_macro_info_dict()
        d.update(gender=0., age=age, weight=weight, muscle=muscle, height=height, cupsize=.5)
        d['race'] = dict(asian=race[0], caucasian=race[1], african=race[2])
        s.name = name; b = s.body = HumanService.create_human(macro_detail_dict=d); b.name = name
        for t, w in targets:
            p = TargetService.target_full_path(t)
            if p: TargetService.load_target(b, p, weight=w)
            else: print('sin target', t)
        TargetService.bake_targets(b)
        s.rig = HumanService.add_builtin_rig(b, 'default')
        for bn in s.rig.pose.bones: bn.rotation_mode = 'QUATERNION'
        s.rest = np.array([v.co[:] for v in b.data.vertices])
        s._skin(skin, age, vein, scalp)
        s.hide = np.zeros(len(b.data.vertices), bool); s.parts = []
        s._eyes()

    def _skin(s, c, age, vein, scalp):
        b = s.body; me = b.data
        for g in ('lips', 'fingernails', 'toenails'):
            i = b.vertex_groups[g].index; a = me.attributes.new('m_'+g, 'FLOAT', 'POINT')
            a.data.foreach_set('value', [max([w.weight for w in v.groups if w.group == i] or [0.]) for v in me.vertices])
        a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', s.rest.reshape(-1).astype('f4'))
        m = mat(s.name+'-piel', c, .5); nt = m.node_tree; N = nt.nodes; L = nt.links.new; B = N['Principled BSDF']
        A = lambda n: (lambda x: (setattr(x, 'attribute_name', n), x)[1])(N.new('ShaderNodeAttribute'))
        co = A('rest').outputs['Vector']
        def noise(sc, det=3, src=co, dis=0.):
            x = N.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = sc; x.inputs['Detail'].default_value = det; x.inputs['Distortion'].default_value = dis; L(src, x.inputs['Vector']); return x.outputs[0]
        def ramp(f, p0, p1, c0=0., c1=1.):
            x = N.new('ShaderNodeMapRange'); [setattr(x.inputs[i], 'default_value', v) for i, v in ((1, p0), (2, p1), (3, c0), (4, c1))]; L(f, x.inputs[0]); return x.outputs[0]
        def mix(f, x, y):
            q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; L(f, q.inputs[0])
            for v, i in ((x, 6), (y, 7)):
                if isinstance(v, tuple): q.inputs[i].default_value = (*v, 1)
                else: L(v, q.inputs[i])
            return q.outputs[2]
        k = lambda *f: tuple(min(1, x*y) for x, y in zip(c, f))
        col = mix(ramp(noise(14), .35, .65), k(1.1, 1.08, 1.05), k(.88, .82, .8)); col = mix(ramp(noise(55, 4), .4, .7, 0, .35), col, k(1.12, .82, .75))
        col = mix(ramp(noise(75, 2), .69 - .06*age, .75, 0, .25 + .5*max(0, age-.5)), col, k(.45, .38, .35))
        for g, q in (('lips', k(.98, .72, .8)), ('fingernails', k(1.5, 1.7, 1.75)), ('toenails', k(1.7, 1.75, 1.75))): col = mix(A('m_'+g).outputs['Fac'], col, q)
        L(col, B.inputs['Base Color']); L(ramp(noise(35), .3, .7, .4, .56), B.inputs['Roughness'])
        B.inputs['Subsurface Weight'].default_value = .22; B.inputs['Subsurface Radius'].default_value = (1, .35, .2); B.inputs['Subsurface Scale'].default_value = .006; B.inputs['Specular IOR Level'].default_value = .4
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 900; L(co, vo.inputs['Vector'])
        b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .18; b1.inputs['Distance'].default_value = .0005; L(vo.outputs[0], b1.inputs['Height'])
        b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .25 + .5*max(0, age-.6); b2.inputs['Distance'].default_value = .002 + .012*max(0, age-.75)
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.45, .45, 1.5); L(co, mp.inputs[0])
        L(noise(38 if age > .8 else 60, 4, mp.outputs[0], 1.2 if age > .8 else 0.), b2.inputs['Height']); L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], B.inputs['Normal'])
        if scalp:
            i = b.vertex_groups['scalp'].index; E = (s.rest[14598:14670].mean(0) + s.rest[14670:14742].mean(0))/2; a = me.attributes.new('m_scalp', 'FLOAT', 'POINT')
            a.data.foreach_set('value', [float(any(w.group == i and w.weight > .1 for w in v.groups))*min(1, max(0, max((q[2]-E[2]-.048)/.012, (q[1]-E[1]-.075)/.012))) for v, q in zip(me.vertices, s.rest)])
            L(mix(A('m_scalp').outputs['Fac'], col, scalp), B.inputs['Base Color'])
        me.materials.clear(); me.materials.append(m)

    # ---- huesos ----
    def W(s, bone): return s.rig.matrix_world @ s.rig.pose.bones[bone].matrix
    def head(s, bone): return s.W(bone).translation.copy()
    def tail(s, bone): return s.rig.matrix_world @ s.rig.pose.bones[bone].tail
    def rotq(s, bone, q):
        pb = s.rig.pose.bones[bone]; M = s.W(bone); t = M.translation.copy()
        pb.matrix = s.rig.matrix_world.inverted() @ (Matrix.Translation(t) @ q.to_matrix().to_4x4() @ Matrix.Translation(-t) @ M); upd()
    def rot(s, bone, axis, deg): s.rotq(bone, Quaternion(V(axis), math.radians(deg)))
    def aim(s, bone, d): s.rotq(bone, (s.W(bone).to_3x3() @ V((0, 1, 0))).normalized().rotation_difference(V(d).normalized()))
    def side(s, bone, rest):  # vector en reposo -> actual
        return (s.W(bone).to_3x3() @ s.rig.data.bones[bone].matrix_local.to_3x3().inverted() @ V(rest)).normalized()
    def orient(s, bone, d, rest, want, f=1.):
        """apunta el hueso a d y lo gira sobre su eje para que `rest` mire a `want`"""
        if d is not None: s.aim(bone, d)
        ax = (s.W(bone).to_3x3() @ V((0, 1, 0))).normalized()
        a = s.side(bone, rest); a = (a - ax*a.dot(ax)).normalized(); w = V(want); w = (w - ax*w.dot(ax)).normalized()
        s.rotq(bone, Quaternion(ax, f*math.atan2(ax.dot(a.cross(w)), a.dot(w))))
    def place(s, hip, up=(0, 0, 1), front=(0, -1, 0)):
        u = V(up).normalized(); f = V(front); f = (f - u*f.dot(u)).normalized(); x = u.cross(-f) * -1
        x = (-f).cross(u); R = Matrix((x, -f, u)).transposed()
        r = s.rig.data.bones; h = (r['upperleg01.L'].head_local + r['upperleg01.R'].head_local)/2
        s.rig.matrix_world = Matrix.Translation(V(hip) - R @ h) @ R.to_4x4(); upd()
    def limb(s, side, kind, target, pole):
        A, B, C = (('upperarm01', 'lowerarm01', 'wrist') if kind == 'arm' else ('upperleg01', 'lowerleg01', 'foot'))
        a, b, c = [s.head(x + '.' + side) for x in (A, B, C)]; la, lb = (b-a).length, (c-b).length
        t = V(target) - a; D = min(t.length, (la+lb)*.995); t.normalize(); p = V(pole); p = (p - t*p.dot(t)).normalized()
        x = (la*la - lb*lb + D*D)/(2*D); k = a + t*x + p*math.sqrt(max(0, la*la - x*x)); e = a + t*D
        rf = (0, 1, 0) if kind == 'arm' else (0, -1, 0)
        for i, (n, d) in enumerate(((A, k-a), (A[:-2]+'02', k-a), (B, e-k), (B[:-2]+'02', e-k))):
            s.orient(f'{n}.{side}', d, rf, p)
        return k, e
    def palm(s, sd):
        r = s.rig.data.bones; w = r['wrist.'+sd].head_local; a = r['finger2-1.'+sd].head_local; b = r['finger5-1.'+sd].head_local
        n = (a-w).cross(b-w).normalized(); return n if n.dot(r['finger1-3.'+sd].tail_local - (a+b)/2) > 0 else -n
    def hand(s, sd, d, normal):
        n = s.palm(sd); s.orient('lowerarm02.'+sd, None, n, normal, .55)
        r = s.rig.data.bones; rd = (r['finger3-1.'+sd].head_local - r['wrist.'+sd].head_local).normalized()
        s.rotq('wrist.'+sd, s.side('wrist.'+sd, rd).rotation_difference(V(d).normalized())); D = V(d).normalized()
        a = s.side('wrist.'+sd, n); w = V(normal); a = (a - D*a.dot(D)).normalized(); w = (w - D*w.dot(D)).normalized()
        s.rotq('wrist.'+sd, Quaternion(D, math.atan2(D.dot(a.cross(w)), a.dot(w))))
    def curl(s, sd, f, angs):
        n = s.palm(sd)
        for j, a in enumerate(angs):
            b = f'finger{f}-{j+1}.{sd}'; d = (s.W(b).to_3x3() @ V((0, 1, 0))).normalized(); p = s.side(b, n); s.rotq(b, Quaternion(d.cross(p).normalized(), math.radians(a)))
    def key(s, bones, f):
        for b in bones: s.rig.pose.bones[b].keyframe_insert('rotation_quaternion', frame=f)

    # ---- piezas ----
    def piece(s, name, rng, m, sub=2, keep=None, off=0., thick=0., wr=0., wscale=.09, smooth=4, grav=None):
        ob = s.body.copy(); ob.data = s.body.data.copy(); ob.name = f'{s.name}-{name}'; bpy.context.collection.objects.link(ob)
        ob.modifiers.clear(); ob.data.materials.clear(); ob.data.materials.append(m)
        bm = bmesh.new(); bm.from_mesh(ob.data); lo, hi = rng
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not lo <= v.index <= hi], context='VERTS')
        bm.to_mesh(ob.data); bm.free()
        if sub:
            md = ob.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = sub
            dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
            ob.modifiers.clear(); ob.data = me
        bm = bmesh.new(); bm.from_mesh(ob.data)
        if keep:
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context='FACES')
            for _ in range(8):  # alisa el borde del corte
                N = {}
                for v in bm.verts:
                    if v.is_boundary:
                        q = [e.other_vert(v).co for e in v.link_edges if e.is_boundary]
                        if len(q) == 2: N[v] = (v.co*2 + q[0] + q[1])/4
                for v, c in N.items(): v.co = c
        for _ in range(smooth): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.normal_update(); nn = {v: v.normal.copy() for v in bm.verts}
        for v, n in nn.items(): v.co += n*(off(v.co) if callable(off) else off)
        for f in bm.faces: f.smooth = True
        bm.to_mesh(ob.data); bm.free()
        md = ob.modifiers.new('arm', 'ARMATURE'); md.object = s.rig; md.use_deform_preserve_volume = True
        ob.parent = s.rig; ob.matrix_parent_inverse = Matrix()
        if wr:
            for i, (sc, k) in enumerate(((wscale, wr), (wscale*.4, wr*.4))):
                t = bpy.data.textures.new('w', 'CLOUDS'); t.noise_scale = sc; t.noise_depth = 2
                d = ob.modifiers.new('wr', 'DISPLACE'); d.texture = t; d.strength = k; d.mid_level = .45; d.texture_coords = 'LOCAL'
        if thick: q = ob.modifiers.new('sol', 'SOLIDIFY'); q.thickness = thick; q.offset = 1
        s.parts.append(ob); return ob
    def cover(s, pred):
        s.hide |= np.array([i < 13380 and pred(V(c)) for i, c in enumerate(s.rest)])
    def finish(s):
        b = s.body; g = b.vertex_groups.new(name='vis'); g.add([int(i) for i in np.where(~s.hide[:13380])[0]], 1, 'REPLACE')
        for m in b.modifiers:
            if m.type == 'MASK': m.vertex_group = 'vis'
            if m.type == 'ARMATURE': m.use_deform_preserve_volume = True
        q = b.modifiers.new('ss', 'SUBSURF'); q.levels = 1; q.render_levels = 1
        for p in b.data.polygons: p.use_smooth = True
    def _eyes(s):
        m = mat('ojo', (.75, .7, .66), .12, Coat_Weight=1., Coat_Roughness=.02); nt = m.node_tree; N = nt.nodes
        tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); vl = N.new('ShaderNodeVectorMath'); vl.operation = 'LENGTH'
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 0, 1); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].color = (.004, .003, .003, 1); e[0].position = .17; e[1].color = (.62, .55, .5, 1); e[1].position = .5
        for p, c in ((.2, (.05, .02, .01, 1)), (.43, (.07, .03, .015, 1)), (.47, (.02, .01, .01, 1))): e.new(p).color = c
        nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], vl.inputs[0]); nt.links.new(vl.outputs['Value'], r.inputs[0]); nt.links.new(r.outputs[0], N['Principled BSDF'].inputs['Base Color'])
        s.eyes = []; s.eyec = []
        for lo in (14598, 14670):
            c = s.rest[lo:lo+72]; mid = (c.max(0) + c.min(0))/2; r = (c.max(0) - c.min(0))[0]/2
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
            o.name = s.name + '-ojo'; s.attach(o, 'head', Matrix.Translation(V(mid)) @ Matrix.Scale(r*.985, 4), rest=True); s.eyes.append(o); s.eyec.append((V(mid), r))
        lash = mat('pestanas', (.01, .008, .008), .6, Alpha=.75)
        for lo, hi in ((14742, 14991),): s.piece('pestanas', (lo, hi), lash, 1, smooth=0)
    def attach(s, o, bone, M, rest=False):
        """emparenta o al hueso; M = matriz de mundo (o en espacio de reposo si rest)"""
        if rest: M = s.W(bone) @ s.rig.data.bones[bone].matrix_local.inverted() @ M
        c = o.constraints.new('CHILD_OF'); c.target = s.rig; c.subtarget = bone; c.inverse_matrix = s.W(bone).inverted(); o.matrix_world = Matrix.Identity(4); o.matrix_basis = M; upd()

    # ---- pelo ----
    def mesh_eval(s, obs):
        dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
        for o in obs:
            e = o.evaluated_get(dg); me = e.to_mesh(); n = len(vs); vs += [o.matrix_world @ v.co for v in me.vertices]; fs += [[i+n for i in p.vertices] for p in me.polygons]; e.to_mesh_clear()
        return BVHTree.FromPolygons(vs, fs)
    def strands(s, name, P, rad, m, tip=.35):
        """P: (hebras, puntos, 3) en mundo"""
        h = bpy.data.hair_curves.new(name); n, k = P.shape[:2]; h.add_curves([k]*n)
        h.points.foreach_set('position', P.reshape(-1).astype('f4')); a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')
        a.data.foreach_set('value', np.tile(np.linspace(1, tip, k), n).astype('f4')*rad)
        o = bpy.data.objects.new(f'{s.name}-{name}', h); bpy.context.collection.objects.link(o); h.materials.append(m); s.attach(o, 'head', Matrix.Identity(4)); return o
    def scalp(s, n, seed, pred):
        """puntos y normales sobre el cuero cabelludo, en mundo; pred usa coordenadas de reposo relativas al centro de la cabeza"""
        r = np.random.default_rng(seed); gi = s.body.vertex_groups['scalp'].index; inn = {v.index for v in s.body.data.vertices if any(g.group == gi and g.weight > .1 for g in v.groups)}
        E = sum((c for c, _ in s.eyec), V())/2; F = [p for p in s.body.data.polygons if all(i in inn for i in p.vertices) and pred(p.center - E)]
        a = np.array([p.area for p in F]); M = s.W('head') @ s.rig.data.bones['head'].matrix_local.inverted(); R3 = M.to_3x3(); P, N = [], []
        for i in r.choice(len(F), n, p=a/a.sum()):
            c = [V(s.rest[j]) for j in F[i].vertices]; w = r.dirichlet([1]*len(c)); P.append(M @ sum((q*float(x) for q, x in zip(c, w)), V())); N.append((R3 @ F[i].normal).normalized())
        return P, N, M, E
    def brows(s, m, n=230, dens=1.):
        bv = s.mesh_eval([s.body]); M = s.W('head') @ s.rig.data.bones['head'].matrix_local.inverted(); R3 = M.to_3x3(); r = np.random.default_rng(1); out = []
        for (c, rad), sg in zip(s.eyec, (1, -1)):
            sg = 1 if c.x > 0 else -1
            for _ in range(int(n*dens)):
                u = r.random(); x = -.017 + .042*u; z = .0225 + .006*math.sin(u*2.4) - .004*max(0, u-.6)*3 + r.normal()*.0021*(1.1-u*.8)
                o = M @ (c + V((sg*x, -.06, z))); h = bv.ray_cast(o, R3 @ V((0, 1, 0)))
                if h[0] is None: continue
                d = (R3 @ V((sg*(.6+.4*u), 0, .75-.95*u))).normalized(); q = h[0]; nn = h[1]; d = (d - nn*d.dot(nn)).normalized()
                out.append([q + d*t*.0085 + nn*(.0004+.0012*math.sin(t*2.6)) for t in np.linspace(0, 1, 5)])
        s.strands('cejas', np.array(out), .00007, m)
