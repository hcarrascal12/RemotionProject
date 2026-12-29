# Comercial de matrículas 2027 (CEI, Fundación Transformando mi Realidad)

Escena 3D con Blender 5.3 como módulo de Python (`pip install bpy`, trae el quitarruido OpenImageDenoise).

1. `prep.py`: logo vectorizado, dibujo a crayón y fuentes, en `assets/`.
2. `scene.py PLANO CUADROS PORCENTAJE MUESTRAS CARPETA`: por ejemplo `scene.py C 60 67 8 prueba`. Planos A a F, 24 fps, 720 cuadros.
3. `render_all.sh`: render final a 720p en `r/`. Se puede cortar y retomar.
4. `post.py plate.mp4`: interpola los cuadros que faltan, da color y escala a 1080x1920. El resultado va en `public/cei/`.
5. `mix.sh`: voz y música en `public/cei/mix.wav`.
6. `npx remotion render src/index.ts MatriculasSpot out/matriculas-2027.mp4`

Texturas y HDRI: Poly Haven (CC0), en `tex/` y `hdri/`. Voz y música: ElevenLabs. No se guardan en git.
