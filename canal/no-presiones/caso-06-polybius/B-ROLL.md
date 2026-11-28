# Caso Nº 06 · Polybius — clips de vídeo (b-roll): estado, fuentes y prompts

La composición `Caso06Polybius` ya tiene cuatro huecos para vídeo. Sin clips usa fotos, capturas y animaciones. Con clips, se activan con `--props='{"clips":true}'` y se ven a pantalla completa, atenuados, detrás de los titulares y las tarjetas.

## Estado (28-nov-2026): los 4 clips de recreación con IA ya están integrados
El usuario generó los 4 clips (1080×1920, 24 fps, 3,9 s cada uno, con audio). Se copiaron sin audio (`-c:v copy -an`) a `what-if-studio/public/polybius08/clips/` con los nombres de la tabla de abajo. Con `--props='{"clips":true}'` se ven a pantalla completa, atenuados, con el rótulo «RECREACIÓN · IMAGEN GENERADA CON IA»; las tarjetas de dato se compactan abajo para dejar ver el vídeo. El clip 02 arranca en el segundo 1 (los primeros 0,8 s tienen la pantalla apagada).
- En YouTube Studio hay que marcar el vídeo como **contenido alterado o sintético** (son escenas realistas generadas con IA).
- El clip 01 trae letreros de neón generados con letras deformes; no son legibles y no se citan.
- Estos clips NO son vídeo de archivo real; son recreaciones y así se rotulan.

## Sobre el vídeo de archivo real: no hay vídeo de archivo real de Polybius, y no puede haberlo
- Polybius nunca existió (Skeptoid, Inverse, Wikipedia), así que no hay grabaciones reales del juego ni de «máquinas Polybius». Cualquier vídeo que lo muestre es una recreación o un juego distinto, y hay que rotularlo así.
- No encontré con las herramientas de esta sesión vídeo libre de salas de arcade de Portland en 1981.
- Bloqueos de esta sesión: Wikimedia Commons responde 429 (límite de peticiones) a la IP del contenedor, `archive.org` no se puede descargar (el proxy lo bloquea) y Apify no devuelve archivos binarios grandes. Por eso no descargué ningún clip real. Si más tarde se levanta el límite, se puede reintentar.

## Huecos en la composición
| Archivo (en `what-if-studio/public/polybius08/clips/`) | Plano | Duración que se ve | Qué debe mostrar |
|---|---|---|---|
| `01-sala-arcade-1981.mp4` | Leyenda · «AMNESIA» | 1,3 s | Sala de arcade oscura, años 80, luces de neón, sin gente reconocible |
| `02-cabinete-crt-brillando.mp4` | Leyenda · «PORTLAND» | 1,2 s | Cabinete negro con la pantalla CRT encendida parpadeando |
| `03-pantalla-vector-parpadeo.mp4` | Piezas reales · «MIGRAÑA» | 1,5 s | Primer plano de una pantalla vectorial de arcade con destellos |
| `04-hombres-de-negro-silueta.mp4` | Piezas reales · «APUESTAS» | 2,4 s | Siluetas de dos hombres con abrigos oscuros junto a una máquina (el «hombre de negro» de la leyenda) |

Formato: MP4 H.264, vertical 9:16 (idealmente 1080×1920), sin audio, de 4 a 5 s cada uno (el clip arranca al empezar el plano).

## Opción A · Clips reales de licencia libre (de otros juegos; hay que rotularlos)
Ninguno muestra Polybius. Sirven como «arcade de la época» con un rótulo claro.
- **Atari Battlezone (1980) repair, part 1 y part 2**, de Robert Baruch, CC BY 3.0, en Wikimedia Commons:
  https://commons.wikimedia.org/wiki/File:Atari_Battlezone_arcade_(1980)_repair,_part_2.webm
  Son archivos enormes (1,3 y 2,5 GB). Hay que descargar el original y cortar 4–5 s de pantalla vectorial encendida. Rótulo en pantalla: «BATTLEZONE (ATARI, 1980) · NO ES POLYBIUS · VÍDEO: ROBERT BARUCH · CC BY 3.0».
- **Grabaciones de juegos de arcade** (Internet Archive, licencia CC BY 4.0 en cada ficha; verificar la licencia y el autor antes de usar): por ejemplo `vanguard-ii-snk-arcade-pal-gameplay-full-game-longplay-recorded-by-archive` (1984) o `green-beret-konami-arcade-pal-gameplay-full-game-longplay-recorded-by-zeusdaz` (1985). Son grabaciones modernas de juegos de los 80, no vídeo de 1981. Rótulo: «JUEGO DE LA ÉPOCA · NO ES POLYBIUS · <autor> · CC BY 4.0».
- Los créditos van en pantalla y en la descripción de YouTube.

## Opción B · Recreaciones generadas con IA (como hacen los ganadores analizados)
Rotular siempre «RECREACIÓN». Reglas del canal: sin niños en situaciones de daño, sin logotipos ni marcas, sin personas reconocibles, sin cifras ni textos inventados dentro de la imagen.

Prompts (en inglés, para Veo, Gemini, Runway u otra herramienta; ajustar a lo que acepte cada una):
1. `Vertical 9:16, cinematic, 1981 video arcade at night, dark room, glowing neon signs and a row of black upright arcade cabinets, soft smoke, slow dolly forward, 35mm film grain, no people, no readable text, no logos.`
2. `Vertical 9:16, close-up of a black 1980s upright arcade cabinet in a dark room, its green-tinted CRT screen flickering with abstract geometric shapes, scanlines, subtle camera push-in, film grain, no people, no readable text, no logos.`
3. `Vertical 9:16, extreme close-up of a vector-graphics arcade monitor, glowing green and red wireframe lines flashing and rotating, phosphor glow, slight screen curvature, no readable text, no logos.`
4. `Vertical 9:16, two silhouetted men in long dark coats standing beside an arcade cabinet in a dim room, backlit by the cabinet's glow, slow camera move, noir mood, faces not visible, no readable text, no logos.`

El repo ya usa imágenes de Gemini (`canal/no-presiones/fuentes-gemini/`), así que se puede seguir ese flujo.

## Cómo integrarlos
1. Poner los cuatro MP4 en `what-if-studio/public/polybius08/clips/` con esos nombres exactos.
2. Vista previa: `npx remotion still src/index.ts Caso06Polybius out.png --frame=170 --props='{"clips":true}'`.
3. Render final: añadir `"clips":true` (y `"audio":true` cuando exista la voz) a `--props`.
4. Si falta algún archivo, ese plano mostrará un error de Remotion; entonces hay que quitar `"clips":true` o crear el archivo.
5. Si se usa la opción A, añadir el rótulo y el crédito al plano correspondiente (lo hago yo cuando me digan qué clips usan).

## Clips nuevos para no repetir (pedidos el 28-nov-2026)
Mismo formato: MP4, vertical 9:16 (1080×1920), 4–5 s, sin audio necesario. Se rotulan «RECREACIÓN · IMAGEN GENERADA CON IA».

| Archivo | Sustituye a | Plano |
|---|---|---|
| `05-calle-noche-1981.mp4` | la sala repetida | «Decían que enfermaba a los niños, en Portland» |
| `06-redada-arcade.mp4` | los hombres de negro repetidos | «Diez días después, allanaron salas por apuestas ilegales» |
| `07-pantalla-sin-senal.mp4` | el clip vectorial repetido | «De su empresa, ni rastro» y la pregunta 2 |

Prompts:
5. `Vertical 9:16, cinematic, rainy city street at night in the early 1980s, wet asphalt reflecting the neon glow of a small video arcade storefront, vintage cars parked along the curb, slow dolly forward, 35mm film grain, no people, no readable text, no logos.`
6. `Vertical 9:16, dim 1980s video arcade at night, two men in dark suits with flashlights inspecting the open back panel of an upright arcade cabinet, flashlight beams cutting through haze, tense noir mood, faces not visible, slow camera move, film grain, no readable text, no logos, no badges.`
7. `Vertical 9:16, extreme close-up of an old CRT arcade monitor showing only static noise and rolling interference bars, flickering, phosphor glow, slight screen curvature, slow push-in, no readable text, no logos.`

El 6 se apoya en un hecho de Skeptoid #362: antes de las redadas, los agentes revisaban la parte de atrás de las máquinas buscando los contadores ilegales. Aun así es una recreación, no una imagen de los hechos.

### Recibidos e integrados (28-nov-2026)
- `05-calle-noche-1981.mp4` (1080×1920, 3,9 s): plano «…en Portland». Los letreros de neón de arriba traen letras inventadas con aspecto de katakana, que no encajan con Portland; el plano se recorta a la tienda y la acera (`objectPosition 70% 70%`, zoom 1,25–1,4) para que no se vean.
- `06-redada-arcade.mp4` (1080×1920, 3,9 s): plano «+10 DÍAS / allanaron salas». Los agentes se ven de perfil; son personas generadas, no reales.
- `07-pantalla-sin-senal.mp4` (original 720×1280, 4 s; recodificado a H.264 CRF 26 para bajar de 11 a 3,9 MB): terminal «de su empresa, ni rastro» y pregunta 2.
- Con esto el clip vectorial sale 1 vez, la sala 2 y los hombres de negro 2. El cierre bajó de 2,3 s a 1,8 s y las preguntas ganaron 0,5 s.

### Clip 08 (28-nov-2026)
- `08-fila-cabinetes.mp4` (1080×1920, 3,9 s, sin gente): fila de cabinetes de arcade de los 80 con las pantallas encendidas. Sustituye al clip repetido en «Pero había piezas reales». Los rótulos de los cabinetes traen letras deformes; el plano se encuadra abajo (pantallas y botones) para que no se vean.
- Gemini bloqueó el prompt con «crowded» (gente) por su filtro de menores; el que funcionó fue el de sala vacía y sin personas.
