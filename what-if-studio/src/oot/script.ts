// The essay's text with its on-screen timing, in seconds. Taken from the burned-in subtitles of the first cut
// (ootlargo_previa.mp4) and corrected by hand. There is no narration: the text carries the essay, over the music.
//
// Wrap one or two words in *asterisks* to set them in gold italics (the key idea of the line). No more than two
// per line: a highlight that is everywhere stops meaning anything.

export type Line = { s: number; e: number; t: string };

export const LINES: Line[] = [
  { s: 0.0, e: 2.0, t: 'En Ocarina of Time,' },
  { s: 2.3, e: 7.1, t: 'a Link le quitan *siete años* de vida en un solo segundo,' },
  { s: 7.4, e: 10.8, t: 'y el juego ni siquiera te los enseña.' },
  { s: 10.9, e: 12.0, t: 'Aun así,' },
  { s: 12.0, e: 16.7, t: 'muchos lo recordamos como el juego *más feliz* de nuestra infancia.' },
  { s: 18.2, e: 21.8, t: 'Con el remake ya disponible en la Switch 2,' },
  { s: 22.1, e: 26.1, t: 'que añade voces a las escenas y amplía el diálogo,' },
  { s: 26.4, e: 28.6, t: 'vale la pena volver a mirarlo,' },
  { s: 29.0, e: 32.1, t: 'porque debajo de la aventura hay una historia' },
  { s: 32.4, e: 35.3, t: 'que *duele* más de lo que parece.' },
  { s: 36.1, e: 40.5, t: 'Quiero enseñarte *tres pérdidas* que el juego esconde a plena vista:' },
  { s: 40.8, e: 42.2, t: 'la de un *hogar*,' },
  { s: 42.5, e: 47.6, t: 'la de un *tiempo* y la de un *lugar* en el mundo.' },
  { s: 48.0, e: 50.7, t: 'Y entre la segunda y la tercera,' },
  { s: 51.0, e: 55.8, t: 'un *mapa de templos* que dice lo que Link no sabe decir.' },
  // I. Hogar
  { s: 56.8, e: 58.6, t: 'Empecemos por el Bosque Kokiri,' },
  { s: 59.0, e: 64.0, t: 'que más que un pueblo parece una *infancia guardada* en un frasco.' },
  { s: 64.4, e: 65.4, t: 'Allí nadie crece,' },
  { s: 65.7, e: 70.8, t: 'y a todos les han dicho que si salen del bosque, *morirán*.' },
  { s: 71.2, e: 73.0, t: 'Cada niño tiene un hada,' },
  { s: 73.3, e: 78.0, t: 'todos menos Link, y Mido se burla de él por eso.' },
  { s: 78.4, e: 81.0, t: 'Aun así, ese bosque es su *hogar*,' },
  { s: 81.4, e: 83.2, t: 'y el Gran Árbol Deku,' },
  { s: 83.5, e: 85.3, t: 'que protege a los Kokiri,' },
  { s: 85.6, e: 89.4, t: 'es lo más parecido que tiene a una *familia*.' },
  { s: 90.2, e: 92.4, t: 'Y entonces el árbol cae *maldito*,' },
  { s: 92.8, e: 95.4, t: 'y antes de morir manda a Link' },
  { s: 95.8, e: 98.7, t: 'al castillo a hablar con la princesa.' },
  { s: 99.1, e: 102.2, t: 'Link no sale del bosque porque quiera, sino' },
  { s: 102.5, e: 105.9, t: 'porque desaparece *lo único* que lo sostenía allí.' },
  { s: 106.3, e: 108.9, t: 'Su infancia no termina porque crezca, sino' },
  { s: 109.3, e: 112.6, t: 'porque le *arrancan* el lugar donde era niño.' },
  { s: 113.0, e: 115.1, t: 'Esa es la *primera pérdida*.' },
  // II. Tiempo
  { s: 115.9, e: 120.7, t: 'Después, Link saca la Espada Maestra y el juego hace algo incómodo:' },
  { s: 121.0, e: 124.8, t: 'lo deja dormido *siete años* y se los salta.' },
  { s: 125.2, e: 128.3, t: 'Mientras estaba sellado, el mundo siguió sin él,' },
  { s: 128.6, e: 131.5, t: 'y cuando despierta, Hyrule ya está *destruido*.' },
  { s: 131.9, e: 135.5, t: 'Pasó de niño a cargar con un *mundo roto*,' },
  { s: 135.8, e: 137.4, t: 'sin nada en medio.' },
  { s: 137.8, e: 139.6, t: 'La historia que importaba ocurrió' },
  { s: 140.0, e: 141.2, t: 'mientras él *dormía*.' },
  { s: 141.6, e: 143.6, t: 'Esa es la *segunda pérdida*.' },
  // El mapa de templos
  { s: 144.4, e: 147.5, t: 'Desde aquí el juego deja de parecer una' },
  { s: 147.8, e: 150.8, t: 'aventura y se convierte en un *mapa*.' },
  { s: 151.2, e: 153.0, t: 'Si lo miras de cerca,' },
  { s: 153.3, e: 158.4, t: 'varios templos funcionan como algo que Link *siente* y no sabe decir.' },
  { s: 159.1, e: 163.5, t: 'El del Bosque se esconde al final de los Bosques Perdidos,' },
  { s: 163.9, e: 167.8, t: 'a los que se llega desde el lugar donde creció,' },
  { s: 168.1, e: 171.1, t: 'y lo encuentra tomado por la *oscuridad*.' },
  { s: 171.5, e: 174.1, t: '¿Por qué el lugar más parecido a' },
  { s: 174.5, e: 177.4, t: 'su hogar aparece *tomado* y no destruido?' },
  { s: 177.8, e: 182.6, t: 'Porque es el deseo de *volver atrás* chocando con la certeza de' },
  { s: 182.9, e: 185.0, t: 'que *ya no se puede*.' },
  { s: 185.4, e: 187.2, t: 'Y tras superar ese templo,' },
  { s: 187.5, e: 192.8, t: 'un brote del Gran Árbol Deku le cuenta algo que lo cambia todo:' },
  { s: 193.1, e: 195.2, t: 'Link ni siquiera es *Kokiri*.' },
  { s: 195.6, e: 198.7, t: 'Es un niño hyliano al que su madre,' },
  { s: 199.0, e: 201.2, t: 'herida y huyendo de una guerra,' },
  { s: 201.6, e: 204.9, t: 'dejó al cuidado del árbol antes de morir.' },
  { s: 205.3, e: 208.7, t: 'Nunca *perteneció* del todo al hogar que perdió.' },
  { s: 209.4, e: 212.5, t: 'En el del Agua tienes que ir despacio,' },
  { s: 212.9, e: 216.4, t: 'y a mitad de camino te espera *Dark Link*,' },
  { s: 216.7, e: 221.4, t: 'una copia de ti que repite cada uno de tus movimientos.' },
  { s: 221.8, e: 224.7, t: 'Tu propio *reflejo*, con tu propia espada.' },
  { s: 225.1, e: 228.6, t: 'Es como si ya no pelearas contra el mundo,' },
  { s: 228.9, e: 233.1, t: 'sino contra la parte de ti que *todavía no aceptas*.' },
  { s: 233.9, e: 237.0, t: 'Y entonces llega el *Lente de la Verdad*,' },
  { s: 237.4, e: 242.0, t: 'el que necesitas para entrar en el Templo de las Sombras.' },
  { s: 242.4, e: 247.2, t: 'Para conseguirlo tienes que volver a ser *niño* y bajar a un' },
  { s: 247.5, e: 252.6, t: 'pozo que solo se vacía con una canción que aprendiste de *adulto*.' },
  { s: 253.0, e: 254.2, t: '¿Qué significa eso?' },
  { s: 254.6, e: 260.1, t: 'Que para ver la *verdad* hay que haber crecido y haber vuelto atrás.' },
  { s: 260.5, e: 264.5, t: 'Por eso la oscuridad del mundo no apareció cuando creciste:' },
  { s: 264.8, e: 266.4, t: 'siempre estuvo ahí, *debajo*.' },
  // III. Lugar en el mundo
  { s: 267.2, e: 270.3, t: 'Link vence a Ganondorf, y Zelda, para agradecérselo,' },
  { s: 270.6, e: 274.4, t: 'lo devuelve al pasado con la *Ocarina del Tiempo*.' },
  { s: 274.8, e: 277.5, t: 'Pero Link vuelve con cuerpo de niño,' },
  { s: 277.8, e: 282.2, t: 'y el final sugiere que lleva dentro *todo lo que vivió*,' },
  { s: 282.5, e: 285.4, t: 'porque va directo a buscar a Zelda.' },
  { s: 285.8, e: 289.8, t: 'Antes era un niño atrapado en un cuerpo de *adulto*;' },
  { s: 290.1, e: 294.3, t: 'ahora es un adulto encerrado en un cuerpo de *niño*.' },
  { s: 294.7, e: 299.8, t: 'Sabe lo que va a pasar y sabe *todo lo que perdió*.' },
  { s: 300.1, e: 302.5, t: '¿A quién se lo cuenta?' },
  { s: 302.7, e: 306.0, t: 'El juego no deja claro que haya *nadie*.' },
  { s: 306.4, e: 308.2, t: 'Esa es la *tercera pérdida*:' },
  { s: 308.5, e: 310.6, t: 'su lugar en el mundo.' },
  // Ecos
  { s: 311.4, e: 313.0, t: 'Después, *Navi se va*.' },
  { s: 313.4, e: 317.4, t: 'Era quien le hablaba y le decía hacia dónde ir,' },
  { s: 317.7, e: 321.9, t: 'y se marcha sin que el juego explique por qué.' },
  { s: 322.3, e: 323.7, t: 'Link se queda *solo*,' },
  { s: 324.0, e: 328.2, t: 'en un mundo donde nadie parece saber lo que hizo.' },
  { s: 328.6, e: 332.2, t: 'Y esa *soledad* lo persigue a la siguiente aventura:' },
  { s: 332.5, e: 336.4, t: "*Majora's Mask* empieza con Link cabalgando solo por un bosque," },
  { s: 336.8, e: 339.0, t: 'buscando a una amiga perdida que,' },
  { s: 339.4, e: 341.2, t: 'según Hyrule Historia, es *Navi*,' },
  { s: 341.5, e: 346.6, t: 'y acaba atrapado en un mundo con solo *tres días* de vida.' },
  { s: 347.0, e: 349.4, t: 'Pero eso merece su propio video.' },
  { s: 349.8, e: 352.1, t: 'Y mucho después, en *Twilight Princess*,' },
  { s: 352.4, e: 354.2, t: 'queda un último *eco* suyo:' },
  { s: 354.6, e: 356.8, t: 'según la guía oficial Hyrule Historia,' },
  { s: 357.1, e: 358.5, t: 'el Espíritu del Héroe,' },
  { s: 358.8, e: 362.4, t: 'a quien muchos fans llaman la Sombra del Héroe,' },
  { s: 362.7, e: 364.3, t: 'es ese *mismo héroe*.' },
  { s: 364.7, e: 369.5, t: 'En el juego le enseña a Link sus técnicas ocultas de espada:' },
  { s: 369.9, e: 374.1, t: 'hecho fantasma, le transmite *lo que sabía* a otro Link.' },
  // Volver al principio
  { s: 374.9, e: 376.7, t: 'Así que volvamos al principio:' },
  { s: 377.0, e: 379.3, t: 'un bosque lleno de niños jugando,' },
  { s: 379.6, e: 384.2, t: 'música alegre y un hada que te dice a dónde ir.' },
  { s: 384.6, e: 389.9, t: 'El juego te pide que lo recuerdes como *lo mejor* de tu infancia,' },
  { s: 390.2, e: 392.0, t: 'mientras te cuenta, sin decirlo,' },
  { s: 392.3, e: 397.0, t: 'que la infancia es lo único que *no se puede recuperar*.' },
  { s: 397.7, e: 401.7, t: 'Y esta es mi lectura de lo que más duele:' },
  { s: 402.0, e: 406.8, t: 'Link lo dio todo y *no dejó huella* en nadie, porque Zelda,' },
  { s: 407.2, e: 410.9, t: 'sin querer, se la borró al devolverlo al pasado.' },
  { s: 411.3, e: 414.7, t: 'Nadie en esa época sabe lo que hizo.' },
  { s: 415.1, e: 417.8, t: 'El mundo siempre va a *seguir girando*,' },
  { s: 418.1, e: 420.3, t: 'con o sin nosotros; al final,' },
  { s: 420.7, e: 423.8, t: 'lo único que realmente queda es lo que' },
  { s: 424.1, e: 427.0, t: 'dejamos en las *personas* que nos importan.' },
  { s: 427.4, e: 432.5, t: 'Valóralas mientras puedes, porque eso fue lo que a Link *le faltó*.' },
  { s: 438.4, e: 440.9, t: 'Cuéntame tu interpretación en los comentarios.' },
  { s: 441.3, e: 442.5, t: 'Esto fue HeyelPlay.' },
];

/** A word. `glue`: no space before it (punctuation right after a *highlight*, as in "*hogar*,"). */
export type Token = { w: string; key: boolean; glue: boolean };

/** Split a line into words, flagging the *highlighted* ones. Computed once per line, never per frame. */
export const tokenize = (t: string): Token[] => {
  const out: Token[] = [];
  let key = false;
  // Did the text so far end in whitespace? If not, the next part's first word touches the previous word.
  let spaced = true;
  for (const part of t.split(/(\*)/)) {
    if (part === '*') {
      key = !key;
      continue;
    }
    if (!part) continue;
    const touches = !spaced && !/^\s/.test(part);
    part.split(/\s+/).forEach((w, i) => {
      if (w) out.push({ w, key, glue: i === 0 && touches });
    });
    spaced = /\s$/.test(part);
  }
  return out;
};

export const TOKENS: Token[][] = LINES.map((l) => tokenize(l.t));

/** Index of the line on screen at second t, or -1. */
export const lineAt = (t: number): number => {
  let lo = 0;
  let hi = LINES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (LINES[mid].e < t) lo = mid + 1;
    else if (LINES[mid].s > t) hi = mid - 1;
    else return mid;
  }
  return -1;
};
