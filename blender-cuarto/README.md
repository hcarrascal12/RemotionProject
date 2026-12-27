# Cuarto en primera persona (Blender)

Plano de 10 s (1080x1920, 24 fps) hecho entero en Blender: recorrido de cámara en primera persona por un cuarto. Las personas son figuras genéricas (base MakeHuman/MPFB, CC0), no retratos.

```
python3 -m venv ven && ven/bin/pip install bpy==5.3.1 pillow scipy     # Python 3.13
git clone --depth 1 https://github.com/makehumancommunity/mpfb2         # enlazar mpfb2/src/mpfb en ~/.config/blender/5.3/extensions/user_default/mpfb
mkdir tex && ven/bin/python textures.py tex       # texturas
ven/bin/python scene.py tex cuarto.blend          # escena (~1 min)
ven/bin/python render.py cuarto.blend final 1-240 67   # ~18 s por cuadro en 4 núcleos; se puede reanudar
ven/bin/pip install opencv-python-headless && ven/bin/python blur.py final blur   # desenfoque de movimiento
bash post.sh blur salida.mp4 [video_con_audio]
```
