// Edit this file to fine-tune the captions. Times are in seconds of the final film (the video starts at 0).
export type Subtitle = {
  startSec: number;
  endSec: number;
  text: string;
  highlightWord: string; // must appear inside `text` (case-insensitive)
  highlightColor?: 'sky' | 'gold';
};

export const SUBTITLES: Subtitle[] = [
  { startSec: 1.0, endSec: 5.5, text: 'Feliz cumpleaños, mi amor... te deseo lo mejor', highlightWord: 'lo mejor', highlightColor: 'gold' },
  { startSec: 15.5, endSec: 19.5, text: 'Te felicitamos por todo lo que has aprendido', highlightWord: 'has aprendido', highlightColor: 'sky' },
  { startSec: 20.0, endSec: 25.0, text: 'Felicidades, porque eres un niño que ha crecido muchísimo', highlightWord: 'crecido muchísimo', highlightColor: 'sky' },
  { startSec: 25.5, endSec: 29.5, text: 'Con tanta inteligencia y siempre cumpliendo tus actividades', highlightWord: 'inteligencia', highlightColor: 'sky' },
  { startSec: 30.0, endSec: 35.5, text: 'Te deseamos lo mejor de verdad, te queremos con mucho amor', highlightWord: 'mucho amor', highlightColor: 'gold' },
  { startSec: 35.8, endSec: 39.5, text: 'Gracias por haberme escogido para ser tu madre', highlightWord: 'ser tu madre', highlightColor: 'gold' },
  { startSec: 40.0, endSec: 46.5, text: 'Por eso te amo y quiero que cada día te esfuerces para aprender mucho más', highlightWord: 'te amo', highlightColor: 'gold' },
  { startSec: 49.5, endSec: 52.0, text: '¡Bravo! 👏', highlightWord: '¡Bravo!', highlightColor: 'sky' },
];
