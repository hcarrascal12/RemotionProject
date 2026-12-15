import { Subtitle } from '../../growing/data/subtitles';

// Captions transcribed with Whisper (medium) from the original recording, then corrected by hand where the
// audio was unclear. Times are seconds in the final film (the video starts at 0).
// Lines marked "unclear" are best reading of the audio: check them before publishing.
export const NAV_SUBTITLES: Subtitle[] = [
  { startSec: 0.0, endSec: 2.3, text: '¿Qué te haría feliz en esta Navidad?', highlightWord: 'feliz', highlightColor: 'gold' },
  { startSec: 4.4, endSec: 8.9, text: 'Que viniera mi mamá, que está lejos', highlightWord: 'mi mamá', highlightColor: 'gold' },
  { startSec: 9.1, endSec: 12.5, text: 'Allá está con mi hermanita y mi padrastro', highlightWord: 'hermanita', highlightColor: 'sky' },
  { startSec: 13.2, endSec: 15.5, text: 'Son tristes, pero se aguanta', highlightWord: 'se aguanta', highlightColor: 'sky' },
  { startSec: 17.0, endSec: 21.2, text: 'Estoy feliz así, porque ella me sigue llamando', highlightWord: 'me sigue llamando', highlightColor: 'gold' },
  { startSec: 24.4, endSec: 28.5, text: 'Me gusta el fútbol… un balón, lo que sea', highlightWord: 'un balón', highlightColor: 'gold' },
  { startSec: 37.3, endSec: 44.7, text: 'Unos carritos de juguete, y que toda mi familia sea bendecida', highlightWord: 'bendecida', highlightColor: 'gold' },
  { startSec: 53.6, endSec: 56.2, text: 'Que me traigan unas muñecas', highlightWord: 'muñecas', highlightColor: 'gold' }, // unclear
  { startSec: 57.6, endSec: 64.6, text: 'Que proteja a mi familia, y una muñequita que me diga que es mi mamá', highlightWord: 'mi mamá', highlightColor: 'gold' },
  { startSec: 73.2, endSec: 79.0, text: 'Y quiero ese balón para ser más linda', highlightWord: 'más linda', highlightColor: 'gold' },
  { startSec: 79.4, endSec: 84.2, text: 'Muchos niños crecen entre dificultades', highlightWord: 'dificultades', highlightColor: 'sky' },
  { startSec: 84.2, endSec: 88.0, text: 'Pero siguen con muchísimas ganas de vivir', highlightWord: 'muchísimas ganas de vivir', highlightColor: 'gold' },
  { startSec: 88.2, endSec: 90.8, text: 'Queremos invitarte a esta hermosa labor', highlightWord: 'esta hermosa labor', highlightColor: 'gold' },
  { startSec: 91.1, endSec: 95.2, text: 'Puedes donar ropa en buen estado o juguetes', highlightWord: 'donar ropa', highlightColor: 'gold' },
  { startSec: 95.2, endSec: 99.2, text: 'O hacer un aporte para transporte, desayunos y logística', highlightWord: 'aporte', highlightColor: 'gold' },
  { startSec: 100.5, endSec: 102.1, text: 'Y también puedes unirte como voluntario', highlightWord: 'voluntario', highlightColor: 'sky' },
];
