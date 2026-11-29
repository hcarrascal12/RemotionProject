# Caso Nº 06 · Polybius (mito de internet, con la fórmula de los ganadores) — guion, hechos y fuentes

Estado: guion y hechos listos y composición `Caso06Polybius` creada, sin voz (28-nov-2026). Código en `what-if-studio/src/polybius08/` (`theme.ts` con los tiempos estimados por escena, `scenes.tsx`, `Polybius08.tsx`); registrada en `src/Root.tsx`. Para añadir la voz: `public/polybius08/mix.wav` y render con `--props='{"audio":true}'`; reajustar `SCENES` en `theme.ts` a `words.json`. Vista previa: `npx remotion still src/index.ts Caso06Polybius out.png --frame=N` (en esta sesión hay que añadir `--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing --gl=swangle`). Falta: voz en ElevenLabs (la graba el usuario), imágenes con licencia y la composición `polybius08` (se construye después de la voz, igual que Momo, para ajustar los tiempos a `words.json`).

Duración objetivo: 40 s (v4; el borrador de 50 s «iba muy rápido», así que se recortó contenido y se alargaron los planos). Un solo cambio frente a Momo: la estructura. No cambiar otras cosas a la vez.

## Fórmula aplicada (de los Shorts ganadores analizados)
1. Gancho de "imposible" con el material ya en pantalla (0–3 s).
2. Pruebas visibles, una por plano: sin revistas, sin archivo, sin empresa, la primera página.
3. Giro después de desmontar: el mito se armó con piezas reales.
4. Lista de 3 preguntas para dudar de un mito (razón para guardar el video).
5. Una sola pregunta final, que enlaza con el primer frame (bucle).

## Guion para ElevenLabs (v4, ~108 palabras, ~40 s; medir con la voz real y recortar pausas si pasa de 42 s)
```
[serious] Hay gente que jura haber jugado un videojuego de 1981… pero nadie ha encontrado una sola máquina. [pause] Se llamaba Polybius. Decían que enfermaba a los niños, en Portland. [pause] Las revistas de la época no lo mencionan. Ni un archivo del juego. De su empresa, ni rastro. [pause] La primera página es de coinop.org. En 2003 seguía pidiendo: «necesitamos información». [pause] Pero había piezas reales. En 1981, dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron salas por apuestas ilegales. [pause] Inverse concluyó que se inventó casi seguro para promocionar esa web. [pause] ¿Fuente de la época? ¿Existe el objeto? ¿Quién lo contó primero? [pause] ¿Lo conocías… o te lo creíste?
```
### Guion v14 para ElevenLabs (29-nov-2026) — VERSIÓN A GRABAR
Único cambio frente al v13: la línea 2 dice qué se inventó («la máquina se inventó»), porque en audio no se puede volver atrás.
```
[mysterious] Todos te cuentan que la máquina arcade Polibius volvía locos a los niños en Pórtland.
[serious] Pero casi seguro la máquina se inventó para promocionar una web de arcades.
[dramatic] Aunque lo que sí pasó en mil novecientos ochenta y uno explica de dónde salió.
[serious] Nadie ha encontrado una sola máquina: ni revistas, ni archivos, ni rastro de su empresa.
[dramatic] Dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron arcades por apuestas ilegales. Poco antes, el FBI ya había fotografiado las iniciales de los récords en las pantallas… como los «hombres de negro» del mito.
[serious] De ahí sacó la leyenda su parte real. Lo que se inventó fue la máquina.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- ~119 palabras, ~42–43 s tras recortar silencios.

### Guion v13 para ElevenLabs (29-nov-2026): v12 con el puente corregido
Cambios frente al v12: la línea 6 ya no parece contradecir a la 2. «De ahí, probablemente, nació la leyenda» se leía como un segundo origen; ahora dice qué fue real y qué fue inventado: «De ahí sacó la leyenda su parte real. Lo que se inventó fue la máquina» (Skeptoid: lo único que separa la leyenda de lo ocurrido es el nombre del juego; Inverse: lo demás es verificable, el juego no). Y «de la leyenda» pasa a «del mito» en la línea 5 para no repetir «leyenda» a cinco segundos de distancia.
```
[mysterious] Todos te cuentan que la máquina arcade Polibius volvía locos a los niños en Pórtland.
[serious] Pero casi seguro se inventó para promocionar una web de arcades.
[dramatic] Aunque lo que sí pasó en mil novecientos ochenta y uno explica de dónde salió.
[serious] Nadie ha encontrado una sola máquina: ni revistas, ni archivos, ni rastro de su empresa.
[dramatic] Dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron arcades por apuestas ilegales. Poco antes, el FBI ya había fotografiado las iniciales de los récords en las pantallas… como los «hombres de negro» del mito.
[serious] De ahí sacó la leyenda su parte real. Lo que se inventó fue la máquina.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- ~118 palabras, ~42–43 s tras recortar silencios (la línea 6 añade ~3 s).
- Las grafías «Polibius» y «Pórtland» son solo para la voz; en pantalla y en los subtítulos van «Polybius» y «Portland» (los subtítulos salen de `tools/polybius08_voz.py`, no de este bloque).

### Guion v12 para ElevenLabs (29-nov-2026): v11 con la redacción exacta de Skeptoid sobre el FBI
Único cambio frente al v11: «el FBI ya había fotografiado las iniciales de los récords en las pantallas» (Skeptoid #362: agentes del FBI fotografiaban las iniciales de las pantallas de récords en las salas, para identificar posibles testigos antes de las redadas).
```
[mysterious] Todos te cuentan que la máquina arcade Polibius volvía locos a los niños en Pórtland.
[serious] Pero casi seguro se inventó para promocionar una web de arcades.
[dramatic] Aunque lo que sí pasó en mil novecientos ochenta y uno explica de dónde salió.
[serious] Nadie ha encontrado una sola máquina: ni revistas, ni archivos, ni rastro de su empresa.
[dramatic] Dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron arcades por apuestas ilegales. Poco antes, el FBI ya había fotografiado las iniciales de los récords en las pantallas… como los «hombres de negro» de la leyenda.
[serious] De ahí, probablemente, nació la leyenda.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- Opcional (+2 s): tras «…rastro de su empresa», añadir «Ni su nombre, Sinneslöschen, es alemán correcto.» (Dunning/Inverse: «alemán no del todo idiomático»).
- NO decir «1998» como fecha de la ficha de coinop.org: Skeptoid y Wikipedia indican que probablemente se creó el 6-feb-2000.
- NO decir «lo dijo el colegio»: Skeptoid cuenta que los rumores corrieron entre los alumnos de las escuelas, no que lo dijera la escuela.

### Guion v11 para ElevenLabs (29-nov-2026): v10 con el objeto nombrado, el puente explícito y más prudencia en el veredicto
Cambios frente al v10: «la máquina arcade Polibius» (el espectador sabe qué es desde el segundo 2); «casi seguro se inventó» (el matiz de Inverse en la voz, sin «todo apunta»); se quitó «Y esto sí pasó / Lo que sí existió» y se unieron los tres hechos en un bloque; se añadió el puente «De ahí, probablemente, nació la leyenda» (Dunning, Skeptoid: la leyenda creció a partir de estos hechos; es su interpretación, por eso «probablemente»).
```
[mysterious] Todos te cuentan que la máquina arcade Polibius volvía locos a los niños en Pórtland.
[serious] Pero casi seguro se inventó para promocionar una web de arcades.
[dramatic] Aunque lo que sí pasó en mil novecientos ochenta y uno explica de dónde salió.
[serious] Nadie ha encontrado una sola máquina: ni revistas, ni archivos, ni rastro de su empresa.
[dramatic] Dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron arcades por apuestas ilegales. Poco antes, el FBI ya había fotografiado sus pantallas de récords… como los «hombres de negro» de la leyenda.
[serious] De ahí, probablemente, nació la leyenda.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- ~112 palabras, ~41–42 s tras recortar silencios.
- Opcional (+4 s, pasa a ~45 s): una pregunta retórica a mitad, «¿Y si la máquina nunca existió, pero las redadas sí?», después de «…rastro de su empresa».
- NO usar: «teoría de un salón de arcade» (la hipótesis es una web, coinop.org) ni «en sus archivos había fotos» (Skeptoid dice que agentes del FBI fotografiaban las iniciales de las pantallas de récords en las salas, no que hubiera archivos).

### Guion v10 para ElevenLabs (29-nov-2026): gancho nuevo con el veredicto al principio
Cambios frente al v8: el veredicto («se inventó para promocionar una web de arcades») va en los primeros 8 s; la fuente (Inverse) va en pantalla (sello «INVENTADA · INVERSE») y en la descripción, no en la voz; la promesa dice que lo que pasó en 1981 «explica de dónde salió todo» (no «es más raro que la leyenda», que exagera); se quita la repetición de «sí pasó»/«1981»; se quita «exactamente» (el FBI y los «hombres de negro» se comparan, no se identifican). El frame 0 (cabinete con «0 MÁQUINAS ENCONTRADAS») no cambia, para conservar el bucle.
```
[mysterious] Todos te cuentan que Polibius volvía locos a los niños en Pórtland.
[serious] Pero todo apunta a que se inventó para promocionar una web de arcades.
[dramatic] Aunque lo que sí pasó en mil novecientos ochenta y uno explica de dónde salió todo.
[serious] Nadie ha encontrado una sola máquina. Ni revistas, ni archivos, ni rastro de su empresa.
[dramatic] Lo que sí existió fueron dos jugadores que se sintieron mal el mismo día, en la misma sala. Y diez días después, allanaron arcades por apuestas ilegales.
[serious] Poco antes, el FBI ya había fotografiado sus pantallas de récords… como los «hombres de negro» de la leyenda.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- Duración estimada: ~41–42 s de voz tras recortar silencios (~112 palabras).
- Fuentes de cada afirmación: ver la tabla de verificación (Skeptoid #362, Inverse 2020, Wikipedia).

### Guion v8 (el montado): v7 con el tramo de coinop.org recortado (28-nov-2026)
Sin regrabar: se quitó de la voz «en 2003 aún pedía: necesitamos información» (3,3 s) y la voz va a su velocidad natural. Duración 40,8 s.
```
Hay quien jura haber jugado este videojuego… pero nadie ha encontrado una sola máquina. Se llamaba Polibius. Decían que enfermaba a los niños en Pórtland. Ni revistas de la época, ni archivos, ni rastro de su empresa. Su primera página, coinop.org. Según Inverse, casi seguro se inventó para promocionar esa web. Pero había piezas reales. En 1981, dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron salas por apuestas ilegales. Antes, el FBI fotografió sus pantallas de récords… como los «hombres de negro» de la leyenda. Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- En pantalla, el zoom a «We need information.» se mantiene durante «coinop.org» (sin voz) como prueba visual de la captura de Wayback.
- «esa web» conserva su referencia porque «coinop.org» sigue en la voz.

### Guion v7 para ElevenLabs (28-nov-2026: el veredicto de Inverse va antes de las «piezas reales»)
```
[serious] Hay quien jura haber jugado este videojuego… pero nadie ha encontrado una sola máquina.
[mysterious] Se llamaba Polibius. Decían que enfermaba a los niños en Pórtland.
[serious] Ni revistas de la época, ni archivos, ni rastro de su empresa.
[curious] Su primera página, coin op punto org, en dos mil tres aún pedía: «necesitamos información».
[serious] Según Inverse, casi seguro se inventó para promocionar esa web.
[dramatic] Pero había piezas reales. En mil novecientos ochenta y uno, dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron salas por apuestas ilegales.
[serious] Antes, el FBI fotografió sus pantallas de récords… como los «hombres de negro» de la leyenda.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- Mismo texto que la v6, reordenado: primero el veredicto (se inventó para promocionar la web) y después por qué resultó creíble (los jugadores enfermos, las redadas y los agentes del FBI = los «hombres de negro»). Misma duración estimada (~41–42 s tras recortar silencios).

### Guion v6 para ElevenLabs (28-nov-2026: correcciones de la revisión en 41–42 s)
```
[serious] Hay quien jura haber jugado este videojuego… pero nadie ha encontrado una sola máquina.
[mysterious] Se llamaba Polibius. Decían que enfermaba a los niños en Pórtland.
[serious] Ni revistas de la época, ni archivos, ni rastro de su empresa.
[curious] Su primera página, coin op punto org, en dos mil tres aún pedía: «necesitamos información».
[dramatic] Pero había piezas reales. En mil novecientos ochenta y uno, dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron salas por apuestas ilegales.
[serious] Antes, el FBI fotografió sus pantallas de récords… como los «hombres de negro» de la leyenda.
[serious] Según Inverse, casi seguro se inventó para promocionar esa web.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- Estimación con los tiempos reales de la toma v4: ~43–44 s de voz; recortando silencios (como siempre) queda en ~41–42 s.
- Para ganar el tiempo de «En mil novecientos ochenta y uno» y del puente del FBI se quitó el año de la primera frase (en pantalla sigue la cinta «1981» en el gancho), se juntaron las tres pruebas en una frase y se acortó la de coinop.org.
- Si la toma pasa de 44 s, opción de reserva: velocidad 1,05 en ElevenLabs.

### Guion v5 para ElevenLabs (revisión del 28-nov-2026: «Ese año» ambiguo, puente con los «hombres de negro», cierre con una sola pregunta)
```
[serious] Hay gente que jura haber jugado este videojuego de mil novecientos ochenta y uno, pero nadie ha encontrado una sola máquina.
[mysterious] Se llamaba Polibius. Decían que enfermaba a los niños en Pórtland.
[serious] Ni revistas de la época, ni archivos del juego, ni rastro de su empresa.
[curious] La primera página es de coin op punto org. En dos mil tres seguía pidiendo: «necesitamos información».
[dramatic] Pero había piezas reales. En mil novecientos ochenta y uno, dos jugadores se sintieron mal el mismo día, en la misma sala. Diez días después, allanaron salas por apuestas ilegales.
[serious] Antes, agentes del FBI habían fotografiado las pantallas de récords… como los «hombres de negro» de la leyenda.
[serious] Según Inverse, casi seguro se inventó para promocionar esa web.
[curious] Cero máquinas encontradas. ¿Tú ya lo conocías… o te lo habías creído?
```
- Duración estimada: ~46–47 s (la v4 grabada dura 41 s). El vídeo se adapta a la toma.
- Hecho nuevo (Skeptoid #362): antes de las redadas, agentes del FBI fotografiaban las iniciales de las pantallas de récords en las salas. La leyenda (Wikipedia) habla de «hombres de negro» que recogían datos de las máquinas; el guion lo plantea como comparación («como»), no como prueba de que fueran ellos.
- «En mil novecientos ochenta y uno» sustituye a «Ese año», que podía entenderse como 2003.

### Versión para pegar en ElevenLabs (v4 con etiquetas y pronunciación)
Mismo texto que la v4, con los números escritos en palabras y «Polybius»/«coinop.org» escritos como se dicen, para que la voz no los lea mal. Las etiquetas entre corchetes no se pronuncian.
```
[serious] Hay gente que jura haber jugado un videojuego de mil novecientos ochenta y uno… [pause] pero nadie ha encontrado una sola máquina.
[mysterious] Se llamaba Polibius. Decían que enfermaba a los niños… en Pórtland.
[serious] Las revistas de la época no lo mencionan. Ni un archivo del juego. De su empresa… ni rastro.
[curious] La primera página es de coin op punto org. [pause] En dos mil tres seguía pidiendo: «necesitamos información».
[dramatic] Pero había piezas reales. En mil novecientos ochenta y uno, dos jugadores se sintieron mal el mismo día, en la misma sala. [pause] Diez días después, allanaron salas por apuestas ilegales.
[serious] Inverse concluyó que se inventó, casi seguro, para promocionar esa web.
[curious] ¿Fuente de la época? ¿Existe el objeto? ¿Quién lo contó primero?
[pause] [serious] ¿Lo conocías… o te lo creíste?
```
- Sin etiquetas de susurro (regla del canal).
- Si «Inverse» suena raro, escribirlo «Ínvers».
- Si la voz pasa de 42 s, quitar primero los `[pause]`.

Cambios frente a la v3 (a petición del usuario, «va muy rápido, déjalo en 40 s»): se recortó contenido en vez de acelerar. Se quitó «fecha 1998 dudosa», «Para dudar de un mito:» (queda como titular en pantalla) y detalles de las salas. Menos planos y más largos.
- Sin etiquetas de susurro. Voz grabada por el usuario con ElevenLabs.
- Si la voz lee mal "Polybius", escribirlo «Polibius» solo en el texto para la voz; en pantalla va "POLYBIUS".

## Diseño: ≈80 % ganadores, ≈20 % identidad del canal (28-nov-2026)
- Ganadores: un medio a pantalla completa en cada plano (clip, foto o captura) con zoom lento y golpe de entrada, cortes cada 2–3 s (18 planos en 40 s), subtítulos palabra por palabra (2–3 palabras enormes, blancas con contorno negro) y el dato encima de la imagen.
- Identidad (del Caso Nº 04, Gato): el rojo como único acento (palabra clave de los subtítulos en rojo), los datos como sellos rojos, la barra de estado «CASO Nº 06», la cortinilla de rayas entre bloques y el tablero de papel en los planos de documentos (revistas, terminal, pantalla de título, captura de coinop.org, cita de Inverse con rotulador amarillo). Variante del caso: el papel lleva líneas de barrido de pantalla en vez de las rayas del sombrero.
- Código: `what-if-studio/src/polybius08/` (`Polybius08.tsx` con la lista de planos, `shots.tsx`, `captions.tsx`). Los tiempos de los subtítulos son estimados; con la voz se sustituyen por `words.json`.

## Sonido del borrador (28-nov-2026, sin voz)
- Música: pista instrumental original generada con vidIQ (`vidiq_generate_music`, 25 créditos; royalty-free según vidIQ), synthwave oscura a 92 BPM, 41,8 s. Archivo: `what-if-studio/public/polybius08/musica-vidiq.mp3`.
- Efectos sintetizados (`what-if-studio/tools/polybius08_audio.py`, funciones de `tools/polar05_audio.py`): golpe grave e interferencia en el gancho, barrido en cada corte, glitch en cada cortinilla, encendido de CRT, tachones de las revistas, tecleo y zumbido de error en las terminales, rotulador en los círculos, sello + contador en «1981» y «+10 DÍAS», apagado de CRT en el cierre y glitch para volver al frame 0.
- Mezcla `public/polybius08/mix.wav` a −14,2 LUFS. Sin voz la música va más presente; cuando llegue la voz hay que bajarla ~9 dB bajo ella (ducking) y volver a masterizar.
- Render con sonido: `AUDIO=1 tools/polybius08_borrador.sh`.

## Plano a plano (composición `Caso06Polybius`, 1200 frames = 40 s)
| Frames | Voz | Pantalla |
|---|---|---|
| 0–160 | «Hay gente que jura haber jugado un videojuego de 1981… nadie ha encontrado una sola máquina.» | Cabinete (maqueta) con glitch y el contador «MÁQUINAS ENCONTRADAS: 0» desde el frame 0 |
| 160–270 | «Se llamaba Polybius. Decían que enfermaba a los niños, en Portland.» | 2 planos: pantalla de título real en un CRT → clip de sala de arcade con «PORTLAND · AMNESIA · CONVULSIONES · ALUCINACIONES» |
| 270–450 | «Las revistas no lo mencionan. Ni un archivo. De su empresa, ni rastro.» | 2 planos: rejilla de portadas tachadas (0 menciones) → terminal «0 resultados» ×2 y sello «SIN PRUEBAS» |
| 450–590 | «La primera página es de coinop.org. En 2003 seguía pidiendo: necesitamos información.» | Captura real (Wayback, abr-2003) con zoom a «We need information.» y a la última línea |
| 590–890 | «Pero había piezas reales… dos jugadores… diez días después, allanaron salas por apuestas ilegales.» | 4 planos: año que rueda a 1981 → clip vectorial «MIGRAÑA» → foto de Asteroids «28 HORAS» → clip de hombres de negro «+10 DÍAS · APUESTAS ILEGALES» |
| 890–1010 | «Inverse concluyó que se inventó casi seguro para promocionar esa web.» | Cita literal de Inverse que se escribe y se resalta |
| 1010–1130 | «¿Fuente de la época? ¿Existe el objeto? ¿Quién lo contó primero?» | 3 tarjetas numeradas sobre el clip del cabinete encendiéndose |
| 1130–1200 | «¿Lo conocías… o te lo creíste?» | Pregunta sobre el cabinete; el último frame es idéntico al frame 0 (bucle) |

Datos de pantalla añadidos que la voz no dice (de Skeptoid #362): un jugador con migraña tras jugar a Tempest; otro con malestar tras 28 horas jugando a Asteroids. No se nombran ni se da la edad de los jugadores.

## Verificación de hechos (28-nov-2026, contra las fuentes citadas por Wikipedia)
Fuentes leídas completas: Skeptoid #362, Brian Dunning (14-may-2013, https://skeptoid.com/episodes/362) e Inverse, Ryan Houlihan (31-oct-2020, https://www.inverse.com/input/gaming/polybius-is-real-video-game-urban-legend). Además, el artículo de Wikipedia «Polybius (urban legend)». No pude abrir el libro de Dunning (2018), la nota de Snopes ni los periódicos de 1981.

| Afirmación del guion | Resultado | Fuente |
|---|---|---|
| 1981, Portland, juego que enfermaba a niños (según la leyenda) | Confirmado como leyenda | Skeptoid, Inverse, Wikipedia |
| Nadie ha encontrado una máquina; no hay ROM | Confirmado | Wikipedia; Skeptoid (nadie en la comunidad de arcades dice tener una) |
| Las revistas de la época no lo mencionan | Confirmado | Skeptoid: revisó todos los números de Electronic Games de 1981 a 1984 y no hay mención; no halló referencias impresas antes de 2003 |
| Sin rastro de la empresa Sinneslöschen | Confirmado | Inverse: sin evidencia en Alemania, EE. UU. ni Japón. Skeptoid: alemán «no del todo idiomático» |
| Primera página: coinop.org, fecha 1998 que algunos creen falsa | Confirmado con matiz | Skeptoid: entrada del 3-ago-1998, pero «algunos investigadores creen que es una fecha por defecto y que se creó el 6-feb-2000». Inverse: apareció el 6-feb-2000. Wikipedia: una copia de 2000 dice «anyone heard of this game?» |
| En 2003 la misma página seguía diciendo «We need information.» | Confirmado | Copia de Wayback del 29-abr-2003 (captura real del usuario y texto leído con Apify) |
| Dos jugadores se sintieron mal el mismo día, en la misma sala, en 1981 | Confirmado | Skeptoid (basado en Eugene Register-Guard, 29-nov-1981, y Retrocade, abr-2012): un adolescente con migraña jugando Tempest y otro con malestar tras 28 h de Asteroids |
| Diez días después, allanamientos por apuestas ilegales | Confirmado, con corrección | Skeptoid: allanaron «agentes estatales, locales y federales», no solo el FBI. Por eso el guion dice «las autoridades» |
| (Ya NO está en el guion) La copia de 2000 «solo pregunta: ¿alguien conoce este juego?» | Confirmado | Wayback Machine, copia del 3-mar-2000 de `clickto.com/coinop/GamePage/Polybius.html` (la cita 10 de Wikipedia): «Last Modification of this game: 2/6/2000 10:23:41 AM · Reason for modification: New addition - anyone heard of this game?». Esa copia no muestra ninguna fecha de 1998. Ojo: la copia más antigua de la URL `coinop.org/g.aspx/103223/Polybius.html` es del 29-abr-2003 |
| Inverse concluyó que se inventó casi seguro para promocionar la web | Confirmado, es opinión de Inverse | Inverse: «almost certainly invented by Kurt Koller to promote his website». Antes dice que el autor del post es alguien «believed» (no confirmado). No nombrar a Koller en el video |

Discrepancias y cosas que NO se dicen en el video:
- La propia página de coinop.org (copias de 2000 y 2003) dice «Until the ROM showed up» y que el juego trae «(C) 1981 Sinneslöschen», pero nunca se ha publicado ese ROM. No lo usamos como prueba, solo como dato de contexto.
- GamePro «Secrets & Lies»: Wikipedia dice septiembre de 2003; Skeptoid lo cita como octubre de 2003. Solo decir «2003» si se vuelve a usar.
- El «Steven Roach» de 2006: Inverse cuenta que Stuart Brown (Ahoy) afirma que su relato es inventado. No usarlo como hecho.
- Fallecimientos en arcades (Berzerk) y los nombres de los jugadores: no se mencionan (regla del canal: sin casos concretos de menores).
- Hay datos contradictorios sobre el origen exacto del nombre; el video no afirma de dónde salió «Polybius».
- Sí es cierto y útil como giro: la leyenda se armó con piezas reales (los dos jugadores, los allanamientos). Dunning: «cuanto más cerca de la verdad, más larga vida tiene una leyenda urbana».

## Imágenes (descargadas en `what-if-studio/public/polybius08/`)
| Archivo | Qué es | Licencia | Cómo acreditar |
|---|---|---|---|
| `cabinete-DocAtRS-CC-BY-SA-3.0.jpg` (446×1002) | Foto de una **maqueta** de cabinete «Polybius» de la colección Rogue Synapse (2007) | CC BY-SA 3.0 | En pantalla: «Maqueta · foto: DocAtRS (Rogue Synapse) · CC BY-SA 3.0» y repetir en la descripción con el enlace a https://creativecommons.org/licenses/by-sa/3.0. Rotular siempre «MAQUETA», nunca como máquina original. Si se modifica, indicarlo |
| `asteroids-Joho345-CC-BY-4.0.jpg` (1280×1707) | Foto de un cabinete real de Asteroids, **actual** (no de 1981), en una sala de evento. Se usa solo en el plano «28 HORAS» | CC BY 4.0 | En pantalla: «FOTO: JOHO345 · CC BY 4.0 · CABINETE ACTUAL, NO DE 1981». Repetir en la descripción con el enlace https://commons.wikimedia.org/wiki/File:Asteroids_cabinet.jpg y la licencia https://creativecommons.org/licenses/by/4.0/ |
| `coinop-titulo.jpeg` (255×302) | Pantalla de título supuesta («© 1981 Sinneslöschen Inc.», «Credits 0») tal como aparece en coinop.org | Commons: dominio público por ser solo texto/formas simples, con etiqueta de marca registrada | Rotular «CAPTURA DE COINOP.ORG». Es muy pequeña: usarla a tamaño reducido o ampliada con aspecto de pantalla antigua, sin presentarla como foto real de una máquina |

Ambas se bajaron de upload.wikimedia.org. Intenté descargarlas con Apify (`apify/web-fetch`, formato `raw`): devuelve los bytes como texto en base64 y la respuesta de la foto de 225 KB se corta a ~256 KB, así que quedó incompleta. Por eso las descargué directamente con `curl` desde las mismas URLs. Con Apify sí leí las páginas de licencia de Commons, Skeptoid e Inverse.

Pendiente de imágenes:
- Captura REAL recibida del usuario: `coinop-wayback-2003-real.png` (1920 px de ancho). Es la copia de la Wayback Machine del 29-abr-2003 (`web.archive.org/web/20030429175240/http://coinop.org:80/g.aspx/103223/Polybius.html`; coincide con el texto que leí: comentario de Lady_Eboshi del 2-mar-2003, «Until the ROM showed up», «(C) 1981 Sinneslöschen»). La imagen no muestra la barra de Wayback, así que en pantalla hay que rotular «COPIA ARCHIVADA · ABR 2003 · WAYBACK MACHINE». NO contiene la línea «anyone heard of this game?» (esa solo está en la copia de 2000); sí contiene «If anyone has heard any additional information about this game, we'd appreciate hearing about it.» y «We need information.». El guion v2 cita «We need information.», que sí está en esta captura.
- La recreación de la copia de 2000 se descartó y se borró del repo: el video usa solo la captura real de 2003.
- Mapa de Portland: reutilizar el estilo de `momo07/mapa.png`.
- Todo lo recreado va rotulado «RECREACIÓN».

## Publicación
- Título: sin revelar el giro. Ejemplo: «Polybius: el videojuego que enfermaba a los niños (¿o no?)».
- Pregunta final en el comentario fijado, no en el caption (regla del canal): «¿Lo conocías o te lo creíste?».
- Medir a las 10 h y 24 h: «se quedaron viendo» (Momo: 56%), % visto, vistas, comentarios. Meta: superar 2K vistas.
