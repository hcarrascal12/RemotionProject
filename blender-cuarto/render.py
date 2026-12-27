"""python render.py escena.blend carpeta 'inicio-fin' o '1,50,90' [porcentaje] [muestras]"""
import bpy, sys, os, time
b, out, fr = sys.argv[1:4]; pct = int(sys.argv[4]) if len(sys.argv) > 4 else 100
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(b)); S = bpy.context.scene; S.render.resolution_percentage = pct
if len(sys.argv) > 5: S.cycles.samples = int(sys.argv[5])
F = range(int(fr.split('-')[0]), int(fr.split('-')[1])+1) if '-' in fr else [int(x) for x in fr.split(',')]; os.makedirs(out, exist_ok=True)
for f in F:
    p = os.path.abspath(f'{out}/{f:04d}.png')
    if os.path.exists(p): continue
    t = time.time(); S.frame_set(f); S.render.filepath = p; bpy.ops.render.render(write_still=True); print('CUADRO', f, round(time.time()-t, 1), flush=True)
