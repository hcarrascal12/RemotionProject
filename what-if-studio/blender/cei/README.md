# Comercial de matrículas 2027 (CEI, Fundación Transformando mi Realidad)

Escena 3D con Blender 5.3 como módulo de Python (`pip install bpy`, trae el quitarruido OpenImageDenoise).

1. `prep.py`: logo vectorizado, dibujo a crayón y fuentes, en `assets/`.
2. `scene.py PLANO CUADROS PORCENTAJE MUESTRAS CARPETA`: por ejemplo `scene.py C 60 67 8 prueba`. Planos A a F, 24 fps, 720 cuadros.
3. `render_all.sh`: render final a 720p en `r/`. Se puede cortar y retomar.
4. `post.py plate.mp4`: interpola los cuadros que faltan, da color y escala a 1080x1920. El resultado va en `public/cei/`.
5. `mix.sh`: voz y música en `public/cei/mix.wav`.
6. `npx remotion render src/index.ts MatriculasSpot out/matriculas-2027.mp4`

Texturas y HDRI: Poly Haven (CC0), en `tex/` y `hdri/`. Voz y música: ElevenLabs. No se guardan en git.

## Versión 2

`core.py` (el salón, sacado de `scene.py`), `scene2.py PLANO(1 a 13)`, `render2.sh`, `post2.py salida.mp4 PLANO`, `mix2.sh`. Los planos unidos van en `public/cei/plate2.mp4` y el audio en `public/cei/mix2.wav`; la composición es `MatriculasSpotV2`.

## Versión 3 (mixta)

`real3.py PLANO` (fotos y videos reales, tapa nombres escritos), `une3.sh salida.mp4` y `mix3.sh`. Composición `MatriculasSpotV3`, con `public/cei/plate3.mp4` y `public/cei/mix3.wav`. Las fotos y videos de los niños no se guardan en el repositorio. `avion.py` (avión con fondo transparente para volar sobre fotos) quedó sin usar: cada plano va solo, a pantalla completa.
