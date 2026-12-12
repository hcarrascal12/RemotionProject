// Timings come from Whisper (tools/transcribe_growing.py -> data/transcript.json). Edit to fine-tune the captions. Times are in seconds of the final film (the video starts at 0).
export type Subtitle = {
  startSec: number;
  endSec: number;
  text: string;
  highlightWord: string; // must appear inside `text` (case-insensitive)
  highlightColor?: 'sky' | 'gold';
};

export const SUBTITLES: Subtitle[] = [
  { startSec: 1.7, endSec: 5.2, text: 'Eres un niño muy inteligente, te deseo lo mejor', highlightWord: 'lo mejor', highlightColor: 'gold' },
  { startSec: 15.3, endSec: 17.6, text: 'Te deseo siempre amor, mi pequeña', highlightWord: 'amor', highlightColor: 'gold' },
  { startSec: 18.2, endSec: 21.0, text: 'Te felicito por todo lo que has aprendido', highlightWord: 'has aprendido', highlightColor: 'sky' },
  { startSec: 22.0, endSec: 28.3, text: 'Porque eres un niño que ha crecido muchísimo', highlightWord: 'crecido muchísimo', highlightColor: 'sky' },
  { startSec: 28.9, endSec: 31.7, text: 'Ya tan inteligente, siempre cumpliendo con todas las actividades', highlightWord: 'inteligente', highlightColor: 'sky' },
  { startSec: 31.8, endSec: 34.6, text: 'Y ser mejor, para dedicarte con mucho amor', highlightWord: 'mucho amor', highlightColor: 'gold' },
  { startSec: 34.9, endSec: 38.4, text: 'Y por haberme escogido para ser tu madre', highlightWord: 'ser tu madre', highlightColor: 'gold' },
  { startSec: 38.7, endSec: 41.0, text: 'Muy especial, por eso te amo', highlightWord: 'te amo', highlightColor: 'gold' },
  { startSec: 47.0, endSec: 50.3, text: 'Y sé que cada día más te esforzarás para aprender mucho más', highlightWord: 'aprender mucho más', highlightColor: 'sky' },
];
