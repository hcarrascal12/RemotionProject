"""avioncito con fondo transparente, para volar sobre las fotos reales. avion.py VUELO(1-3) cuadros|all PCT SPP CARPETA"""
import sys,time,os
V=int(sys.argv[1]); FR=sys.argv[2]; PCT=int(sys.argv[3]); SPP=int(sys.argv[4]); OUT=sys.argv[5]; FPS=24
import core; from core import *
from props import *
from scipy.interpolate import CubicSpline
import numpy as np
sc=core.begin((-.5,-.6,.8)); UPD=[]; ANIM=[]
src=open('scene2.py').read(); i=src.index('def fly('); j=src.index('def gobo(')
def track(o): ANIM.append(o); return o
def spl(k): c=CubicSpline([a for a,_ in k],np.array([b for _,b in k],float)); return lambda f:c(f)
exec(src[i:j])
LEN={1:38,2:26,3:26}[V]
# espacio de camara: +Y se aleja, Z arriba
K={1:[(-4,(-.42,.30,-.30)),(8,(-.10,.95,-.16)),(20,(.16,1.7,.18)),(38,(.62,3.3,1.05))],
   2:[(-3,(.75,1.7,.16)),(8,(.24,1.35,.30)),(17,(-.18,1.10,.40)),(29,(-.75,.95,.36))],
   3:[(-3,(-.62,1.25,-.42)),(8,(-.20,1.05,-.02)),(17,(.10,.95,.30)),(28,(.50,1.15,.85))]}[V]
fly(K,roll=.9)
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co; co.rotation_euler=(math.pi/2,0,0); c.lens=35; c.clip_start=.01
s=bpy.data.lights.new('s','SUN'); s.energy=3.2; s.angle=.06; s.color=(1,.93,.82); so=bpy.data.objects.new('s',s); sc.collection.objects.link(so); so.rotation_euler=(.75,-.5,0)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.82,.9,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=1.15
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=PCT; r.fps=FPS; r.film_transparent=True; r.use_persistent_data=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=3; r.use_motion_blur=True; r.motion_blur_shutter=.5; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.55
for f in range(-1,LEN+1):
    for u in UPD: u(f)
    for o in ANIM: o.keyframe_insert('location',frame=f+100); o.keyframe_insert('rotation_quaternion',frame=f+100)
os.makedirs(OUT,exist_ok=True); t=time.time()
for f in (range(LEN) if FR=='all' else map(int,FR.split(','))):
    sc.frame_set(f+100); r.filepath=f'{OUT}/{V}_{f:04d}'; bpy.ops.render.render(write_still=True)
print('VUELO',V,round(time.time()-t,1),'s')
