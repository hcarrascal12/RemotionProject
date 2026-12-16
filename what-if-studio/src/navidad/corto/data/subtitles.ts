import { Subtitle } from '../../../growing/data/subtitles';

// Captions in the cut's own timeline. Each line is the Whisper-timed caption from NavidadReel, moved with its clip.
// Clips: bicicleta 0-5.2 | muñequita 5.2-12.0 | carrito 12.0-16.8 | muchos niños 16.8-25.4 | dona ropa 25.4-29.0
export const CORTO_SUBTITLES: Subtitle[] = [
  { startSec: 0.2, endSec: 5.2, text: 'Que me regales una bicicleta', highlightWord: 'una bicicleta', highlightColor: 'gold' },
  { startSec: 5.2, endSec: 12.0, text: 'Que proteja a mi familia y que me regale una muñequita', highlightWord: 'una muñequita', highlightColor: 'gold' },
  { startSec: 12.0, endSec: 14.3, text: 'Un carrito', highlightWord: 'carrito', highlightColor: 'gold' },
  { startSec: 14.4, endSec: 16.8, text: 'Una muñequita que habla', highlightWord: 'que habla', highlightColor: 'gold' },
  { startSec: 16.8, endSec: 21.6, text: 'Muchos niños crecen entre muchas dificultades', highlightWord: 'muchas dificultades', highlightColor: 'sky' },
  { startSec: 21.6, endSec: 25.4, text: 'Pero siguen con muchísimas ganas de vivir', highlightWord: 'muchísimas ganas de vivir', highlightColor: 'gold' },
  { startSec: 25.4, endSec: 29.0, text: '¿Cómo puedes apoyarnos? Dona ropa en buen estado', highlightWord: 'Dona ropa', highlightColor: 'gold' },
];
