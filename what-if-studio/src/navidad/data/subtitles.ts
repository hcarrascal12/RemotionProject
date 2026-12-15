import { Subtitle } from '../../growing/data/subtitles';
import { NAV_INSERT_AT, NAV_INSERT_SEC } from '../theme';

// Captions transcribed with Whisper (medium) from the original recording, then corrected by hand where the
// audio was unclear. Times are seconds in the final film (the video starts at 0).
// Lines marked "unclear" are best reading of the audio: check them before publishing.
const BASE: Subtitle[] = [
  { startSec: 0.0, endSec: 2.3, text: '¿Qué te haría feliz en esta Navidad?', highlightWord: 'feliz', highlightColor: 'gold' },
  { startSec: 4.4, endSec: 8.9, text: 'Que viniera mi mamá, que está lejos', highlightWord: 'mi mamá', highlightColor: 'gold' },
  { startSec: 9.1, endSec: 12.5, text: 'Allá está con mi hermanita y mi padrastro', highlightWord: 'hermanita', highlightColor: 'sky' },
  { startSec: 13.2, endSec: 15.5, text: 'Son tristezas, pero se aguanta', highlightWord: 'se aguanta', highlightColor: 'sky' },
  { startSec: 17.0, endSec: 21.2, text: 'Estoy feliz así, porque ella me sigue llamando', highlightWord: 'me sigue llamando', highlightColor: 'gold' },
  { startSec: 24.4, endSec: 28.5, text: 'Me gusta el fútbol, así que un balón', highlightWord: 'un balón', highlightColor: 'gold' },
  { startSec: 37.3, endSec: 44.7, text: 'Unos carritos de juguete, y que su familia sea bendecida por Dios', highlightWord: 'bendecida por Dios', highlightColor: 'gold' },
  { startSec: 53.6, endSec: 56.6, text: 'Que me traigan una muñequita', highlightWord: 'muñequita', highlightColor: 'gold' },
  { startSec: 57.6, endSec: 64.4, text: 'Que proteja a mi familia y que me regale una muñequita', highlightWord: 'una muñequita', highlightColor: 'gold' },
  { startSec: 65.4, endSec: 67.7, text: 'Un carrito', highlightWord: 'carrito', highlightColor: 'gold' },
  { startSec: 67.8, endSec: 70.2, text: 'Una muñequita que habla', highlightWord: 'que habla', highlightColor: 'gold' },
  { startSec: 73.2, endSec: 79.0, text: 'Que Dios proteja a mi familia, y tener un kit para hacer manillitas', highlightWord: 'kit para hacer manillitas', highlightColor: 'gold' },
  { startSec: 79.4, endSec: 84.2, text: 'Muchos niños crecen entre muchas dificultades', highlightWord: 'muchas dificultades', highlightColor: 'sky' },
  { startSec: 84.2, endSec: 88.0, text: 'Pero siguen con muchísimas ganas de vivir', highlightWord: 'muchísimas ganas de vivir', highlightColor: 'gold' },
  { startSec: 88.2, endSec: 90.8, text: 'Queremos invitarte a unirte a esta hermosa labor', highlightWord: 'esta hermosa labor', highlightColor: 'gold' },
  { startSec: 91.0, endSec: 94.6, text: '¿Cómo puedes apoyarnos? Dona ropa en buen estado', highlightWord: 'Dona ropa', highlightColor: 'gold' },
  { startSec: 94.8, endSec: 99.0, text: 'O juguetes, o un aporte para celebraciones, transporte y desayunos', highlightWord: 'un aporte', highlightColor: 'gold' },
  { startSec: 100.0, endSec: 102.6, text: 'Y también puedes unirte como voluntario', highlightWord: 'voluntario', highlightColor: 'sky' },
];

// Times above are from the original 103.6 s cut. Everything at or after NAV_INSERT_AT moves by the inserted clip.
const shift = (t: number) => (t >= NAV_INSERT_AT ? Math.round((t + NAV_INSERT_SEC) * 100) / 100 : t);

export const NAV_SUBTITLES: Subtitle[] = [
  ...BASE.map((c) => ({ ...c, startSec: shift(c.startSec), endSec: shift(c.endSec) })),
  { startSec: NAV_INSERT_AT + 0.2, endSec: NAV_INSERT_AT + NAV_INSERT_SEC, text: 'Que me regales una bicicleta', highlightWord: 'una bicicleta', highlightColor: 'gold' },
];
