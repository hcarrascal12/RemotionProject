# Ocarina of Time: tres pérdidas. Rediseño visual y mapa de ritmo

Composición `OotEssay`: 1920x1080, 30 fps, 446.4 s (7:26). El código está en `src/oot/`.

## 1. Punto de partida

En el repositorio no había proyecto de Remotion para este ensayo. La única fuente fue el render `ootlargo_previa.mp4` (960x540). De ahí salió todo lo que se pudo recuperar:

- **Texto y tiempos.** El vídeo no tiene narración: el audio es solo música, y la detección de voz encuentra 0.8 s de habla en 7:26. El ensayo está en los subtítulos quemados, así que el texto y los tiempos se sacaron por OCR de la franja de subtítulos y se corrigieron a mano (`src/oot/script.ts`, 122 frases).
- **Actos y etiquetas.** Salen del OCR de la esquina superior izquierda (`I HOGAR`, `II TIEMPO`…) y de la superior derecha (`Mi lectura`, `Según Hyrule Historia`).
- **Footage.** Se recortó del recuadro del render antiguo y se usa como **proxy** (`public/oot/proxy/footage.mp4`). Es material de baja resolución, ampliado unas 3 veces, y lleva los fundidos y algunos textos del montaje antiguo (por ejemplo, "¿Por qué?" en S03). Sirve para montar y revisar el ritmo, pero no para publicar: hay que cambiarlo por los clips originales (ver el apartado 5).
- **Créditos.** Los créditos de fuente del render antiguo miden unos 6 px y el OCR no los lee. Solo se recuperó el del bosque final (Peter Heeling · CC0). Cada escena tiene un campo `credit` en `plan.ts`: hay que rellenarlo para cada imagen que no sea captura propia.

## 2. Componentes

| Archivo | Qué hace |
|---|---|
| `theme.ts` | Fuentes (Cormorant Garamond, Inter), curva `CINE` = `Easing.bezier(0.22, 1, 0.36, 1)`, muelle `CALM_SPRING` (`damping: 200`, `stiffness: 100`) y los siete `ActTheme`, uno por acto. |
| `script.ts` | El texto con sus tiempos. `*palabra*` la marca en dorado y cursiva. |
| `plan.ts` | **El mapa de ritmo**: escenas, actos, hitos de la línea de tiempo y etiquetas editoriales. Es la única fuente de tiempos. |
| `SceneShell.tsx` | Entradas `fade`, `black` (fundido a negro con zoom leve), `wipe` (barrido con borde suave) y `cut`. Cada entrada queda centrada en el segundo de corte, así que el montaje no se desplaza respecto a la música. |
| `atmosphere.tsx` | `ActBackdrop` (luz del acto, con mezcla de 3 s entre actos), `AmbientParticles` (luciérnagas o polvo en SVG) y `FilmGrain` (4 texturas PNG que cambian a 12 fps). |
| `layouts/FullBleedCinema.tsx` | Layout 1. Imagen a pantalla completa con Ken Burns de 1.0 a 1.06, gradación del acto y viñeta. Acepta un título superpuesto (la pregunta final). |
| `layouts/EditorialFrame.tsx` | Layout 2. Marco grande (73 % del ancho), fondo reactivo del mismo clip (desenfocado al 15 %), sombra, esquinas que se dibujan solas y parallax. Variantes `left` y `right`, con el numeral del acto en la columna libre. |
| `layouts/KineticQuote.tsx` + `BlurWords.tsx` | Layout 3. Frases clave en serif grande, palabra a palabra, de `blur(8px)` a nítido, con `letter-spacing` que se cierra de 0.12em a 0.02em. |
| `layouts/SplitComparison.tsx` | Layout 4. Pantalla dividida vertical o diagonal, etiquetas en versalitas, costura que se dibuja y una palabra sobre ella. Admite espejo (Dark Link). |
| `layouts/TempleMap.tsx` | Layout 5. Mundo de 3840x2160 con cámara virtual: nodos, ruta con `strokeDashoffset`, tarjetas con fotogramas del juego, líneas guía y brillo en el nodo activo. Dos mapas: `perdidas` (la tesis) y `templos`. |
| `ChapterTransition.tsx` | La antigua barra fija convertida en transición entre actos (3.2 s): zoom a la línea, el punto viaja con estela hasta el hito, entra el título y la cámara se zambulle en la escena siguiente. En "Volver al principio" el punto vuelve al inicio. |
| `overlays.tsx` | `EditorialTags` (línea que se dibuja y texto en cursiva) y `Captions` (sin caja, con degradado inferior suave y palabras clave en dorado). |
| `OotEssay.tsx` | Composición principal y orden de capas. |

Se quitó del render la barra de tiempo fija y el recuadro único.

Decisiones de rendimiento:

- No hay `filter: blur` a pantalla completa. El fondo desenfocado es un vídeo que ya viene desenfocado de `ffmpeg` (`*-bg.mp4`, de 320 px de ancho).
- Las sombras se hacen con degradados, no con filtros.
- El desenfoque solo se aplica a palabras sueltas.
- El grano son texturas `Img` precargadas.
- Las partículas son unos 60 círculos SVG con posiciones deterministas.

## 3. Mapa de ritmo

Leyenda de layouts: **FULL** = FullBleedCinema · **ED** = EditorialFrame · **QUOTE** = KineticQuote · **SPLIT** = SplitComparison · **MAP** = InteractiveMap/DiagramScene · **CAP** = ChapterTransition.

| # | Tiempo | Layout | Entrada | Contenido | Por qué |
|---|---|---|---|---|---|
| S01 | 0:00–0:10.9 | FULL | — | "a Link le quitan siete años…" | El gancho entra con imagen grande y sin marco |
| S02 | 0:10.9–0:17.6 | QUOTE | negro | "Aun así, muchos lo recordamos como el juego *más feliz*…" | Primer giro: la contradicción |
| S03 | 0:17.6–0:35.8 | ED centro | fundido | Remake de Switch 2, "una historia que *duele*" | Contexto informativo |
| S04 | 0:35.8–0:56.8 | MAP `perdidas` | negro | Las tres pérdidas y el mapa de templos | La estructura del ensayo como diagrama: la cámara recorre Hogar, Tiempo, Lugar y Mapa |
| CAP | 0:56.4 | I · Hogar | | | |
| S05 | 0:56.8–1:18.2 | ED izquierda | — | Bosque Kokiri, Mido | Descripción |
| S06 | 1:18.2–1:38.9 | FULL | negro | Gran Árbol Deku, "familia", "maldito" | Clímax emocional |
| S07 | 1:38.9–1:46.1 | ED derecha | barrido | "Link no sale del bosque porque quiera…" | Respiro analítico |
| S08 | 1:46.1–1:55.5 | QUOTE | negro | "Su infancia no termina porque crezca… *primera pérdida*" | Tesis del acto |
| CAP | 1:55.1 | II · Tiempo | | | |
| S09 | 1:55.5–2:05.0 | FULL | — | Espada Maestra, "*siete años*" | Clímax |
| S10 | 2:05.0–2:17.6 | SPLIT diagonal | barrido | Niño frente a adulto, con "siete años" en la costura | Contraste directo |
| S11 | 2:17.6–2:24.4 | QUOTE | negro | "…mientras él *dormía*. *Segunda pérdida*" | Tesis del acto |
| CAP | 2:24.0 | · El mapa de templos | | | |
| S12 | 2:24.4–2:38.9 | MAP `templos` | — | Aparecen los templos | Abre la sección como un lienzo |
| S13 | 2:38.9–2:51.3 | ED centro | negro | Templo del Bosque, *Mi lectura* | Análisis |
| S14 | 2:51.3–3:05.2 | QUOTE | negro | "…*volver atrás*… *ya no se puede*" | Giro filosófico |
| S15 | 3:05.2–3:29.2 | FULL | negro | Brote Deku, Link es hyliano, su madre | Revelación emocional |
| S16 | 3:29.2–3:41.6 | MAP | fundido | La cámara va de Bosque a Agua | Vuelta al mapa: el hilo de la sección |
| S17 | 3:41.6–3:53.7 | SPLIT vertical, espejo | barrido | Link frente a Dark Link, "reflejo" | El espejo literal |
| S18 | 3:53.7–4:12.8 | MAP | fundido | Agua → Sombras → Pozo → vista general | Lente de la Verdad: la ruta completa |
| S19 | 4:12.8–4:26.8 | QUOTE | negro | "…ver la *verdad*… siempre estuvo ahí, *debajo*" | Cierre del mapa |
| CAP | 4:26.4 | III · Lugar en el mundo | | | |
| S20 | 4:26.8–4:45.6 | FULL | — | Ganondorf, Zelda, Ocarina del Tiempo | Clímax narrativo |
| S21 | 4:45.6–4:59.9 | SPLIT diagonal | barrido | "Antes: cuerpo de adulto / Ahora: cuerpo de niño" | La inversión |
| S22 | 4:59.9–5:11.0 | QUOTE (3 páginas) | negro | "¿A quién se lo cuenta?… *tercera pérdida*" | Tesis del acto |
| CAP | 5:10.6 | · Ecos | | | |
| S23 | 5:11.0–5:32.3 | FULL | — | "Navi se va", soledad | Despedida de Navi (clímax) |
| S24 | 5:32.3–5:49.6 | SPLIT vertical | barrido | Ocarina frente a Majora's Mask, *Según Hyrule Historia* | Comparación entre juegos |
| S25 | 5:49.6–6:14.5 | ED izquierda | negro | Twilight Princess, Sombra del Héroe | Análisis con fuente |
| CAP | 6:14.1 | · Volver al principio (el punto regresa al inicio) | | | |
| S26 | 6:14.5–6:30.0 | ED centro | — | El bosque, los niños, el hada | Eco visual del inicio |
| S27 | 6:30.0–6:37.5 | QUOTE | negro | "…la infancia es lo único que *no se puede recuperar*" | Giro final |
| S28 | 6:37.5–6:54.9 | ED derecha | fundido | *Mi lectura*: Link no dejó huella | Argumento final |
| S29 | 6:54.9–7:07.2 | QUOTE | negro | "El mundo siempre va a *seguir girando*…" | Moraleja |
| S30 | 7:07.2–7:26.4 | FULL + título | negro | Bosque final, "¿Tú crees que Link fue feliz…?", HeyelPlay | Cierre en paz |

Variación: cinco layouts en 30 escenas. Nunca se repite el mismo layout dos veces seguidas, salvo las dos vueltas al mapa, que van separadas por el split del espejo. FULL se reserva para los seis clímax. Cada acto cierra con una QUOTE que enuncia su pérdida y abre con una CAP.

Duración media por escena: 14.9 s. Algunos tramos de ED y QUOTE son más cortos (7–10 s) porque coinciden con los giros del texto. Dentro de cada escena hay movimiento continuo (Ken Burns, parallax, cámara del mapa), así que la pantalla nunca se queda quieta.

## 4. Paletas por acto

| Acto | Luz | Partículas |
|---|---|---|
| Intro / I. Hogar | Verde esmeralda profundo (`#123a2c` / `#15452f`) | Luciérnagas cálidas, 46–52, velocidad 1 |
| II. Tiempo | Azul acero (`#1d2f45`) con dorado pálido | Polvo frío, 34, velocidad 0.45 |
| El mapa de templos | Azul oscuro (`#121d38`), sombras profundas | 28, velocidad 0.6 |
| III. Lugar / Ecos | Ámbar y sepia (`#3d2a16`, `#382818`) | Motas cálidas, 34–38 |
| Volver al principio | Dorado cálido (`#4a3714`) | 60 motas, la mayor densidad, como cierre |

Los colores se mezclan durante 3 s en cada cambio de acto. El grano va al 7.5 % de opacidad.

## 5. Siguientes pasos

1. **Footage original.** Pon los clips en `public/oot/clips/`, apunta `src`/`at` de cada escena en `plan.ts` y genera las versiones desenfocadas con `bash tools/oot_prep.sh --bg public/oot/clips/*.mp4`. Para las tarjetas del mapa, cambia los fotogramas en `tools/oot_thumbs.txt` o pon tus propias imágenes en `public/oot/thumbs/`.
2. **Créditos.** Rellena `credit` en cada clip que lo necesite.
3. **Audio.** Ahora suena la música del render antiguo (`voice.m4a`). Si grabas narración, los tiempos de `script.ts` se pueden regenerar desde la voz con `tools/whisper_words.py`.

## Comandos

```
cd what-if-studio
bash tools/oot_prep.sh /ruta/a/ootlargo_previa.mp4    # medios en public/oot/ (una vez)
node tools/oot_stills.mjs                              # storyboard: out/oot/storyboard.jpg
node tools/oot_stills.mjs 41.4 125.5                   # fotogramas sueltos
# Render por tramos con reintentos y audio al final. Un render de una sola pasada perdió el extractor de vídeo al 92 %.
EPISODE=oot COMPOSITION=OotEssay TOTAL_FRAMES=13392 MIX=public/oot/voice.m4a DRAFT=1 bash tools/therac25_render.sh
#   borrador 960x540 en ~17 min: out/oot/oot-draft.mp4
EPISODE=oot COMPOSITION=OotEssay TOTAL_FRAMES=13392 MIX=public/oot/voice.m4a bash tools/therac25_render.sh
#   final 1920x1080: out/oot/oot-final.mp4
```

Los tramos ya renderizados se reutilizan. Si cambias la imagen o los tiempos, borra `out/oot/chunks` (o `chunks-draft`).
