import type { ActId } from './theme';
import { LINES } from './script';

// The rhythm map of the essay: which layout carries each stretch of text. All times are seconds on the music track.
// The full table, with the reason for each choice, is in OOT-RITMO.md.
//
// Footage: every clip points at the proxy cut out of the first render, at the second the old cut showed it, so the
// images keep matching the text. Replace `src`/`at` with the raw game clips (public/oot/clips/) when you have them,
// and give each one its blurred `-bg` twin with `bash tools/oot_prep.sh --bg public/oot/clips/*.mp4`.

export type Clip = {
  src: string;
  /** Pre-blurred copy, used by the reactive backgrounds. */
  bg: string;
  /** Second of `src` that plays at the scene's start. */
  at: number;
  /** Playback speed; below 1 stretches a short shot over a longer scene. */
  rate?: number;
  /** Flip horizontally (the Dark Link mirror). */
  mirror?: boolean;
  /** Source credit, shown small under the image. Required for any image that is not your own capture. */
  credit?: string;
};

const PROXY = 'oot/proxy/footage.mp4';
const PROXY_BG = 'oot/proxy/footage-bg.mp4';
/** The old cut's footage at second `at`. */
const px = (at: number, extra: Partial<Clip> = {}): Clip => ({ src: PROXY, bg: PROXY_BG, at, ...extra });

/** How a scene arrives. `fade`: crossfade. `black`: dip to black with a slight zoom. `wipe`: soft directional wipe.
 *  `cut`: none (used under chapter transitions, which hide the change). */
export type Enter = 'fade' | 'black' | 'wipe' | 'cut';

type Base = { id: string; s: number; e: number; enter: Enter };

export type FullScene = Base & {
  layout: 'full';
  clip: Clip;
  /** Large title laid over the picture (the closing question). */
  title?: { text: string; s: number; e: number; sub?: string };
};
export type EditorialScene = Base & { layout: 'editorial'; clip: Clip; align: 'center' | 'left' | 'right' };
export type QuoteScene = Base & {
  layout: 'quote';
  /** Pages of lines, each line named by its start second in script.ts (LINES); one page on screen at a time. */
  pages: number[][];
  /** Faint picture behind the words, optional. */
  clip?: Clip;
};
export type SplitScene = Base & {
  layout: 'split';
  shape: 'vertical' | 'diagonal';
  a: Clip & { label: string };
  b: Clip & { label: string };
  /** Middle caption on the divider. */
  divider?: string;
};
export type MapScene = Base & { layout: 'map'; map: 'perdidas' | 'templos' };

export type Scene = FullScene | EditorialScene | QuoteScene | SplitScene | MapScene;

// Quote pages name lines by their start second in script.ts; lineByStart() fails loudly if one goes missing.
export const SCENES: Scene[] = [
  // ── Intro ──────────────────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S01', layout: 'full', s: 0, e: 10.9, enter: 'cut', clip: px(0) },
  { id: 'S02', layout: 'quote', s: 10.9, e: 17.6, enter: 'black', pages: [[10.9, 12.0]], clip: px(12) },
  { id: 'S03', layout: 'editorial', s: 17.6, e: 35.8, enter: 'fade', align: 'center', clip: px(17.6) },
  { id: 'S04', layout: 'map', s: 35.8, e: 56.8, enter: 'black', map: 'perdidas' },
  // ── I. Hogar ───────────────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S05', layout: 'editorial', s: 56.8, e: 78.2, enter: 'cut', align: 'left', clip: px(56.8) },
  { id: 'S06', layout: 'full', s: 78.2, e: 98.9, enter: 'black', clip: px(78.2) },
  { id: 'S07', layout: 'editorial', s: 98.9, e: 106.1, enter: 'wipe', align: 'right', clip: px(98.9) },
  { id: 'S08', layout: 'quote', s: 106.1, e: 115.5, enter: 'black', pages: [[106.3, 109.3], [113.0]] },
  // ── II. Tiempo ─────────────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S09', layout: 'full', s: 115.5, e: 125.0, enter: 'cut', clip: px(115.5) },
  {
    id: 'S10', layout: 'split', s: 125.0, e: 137.6, enter: 'wipe', shape: 'diagonal', divider: 'siete años',
    a: { ...px(70), label: 'Niño' },
    b: { ...px(125), label: 'Adulto' },
  },
  { id: 'S11', layout: 'quote', s: 137.6, e: 144.4, enter: 'black', pages: [[137.8, 140.0], [141.6]] },
  // ── El mapa de templos ─────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S12', layout: 'map', s: 144.4, e: 158.9, enter: 'cut', map: 'templos' },
  { id: 'S13', layout: 'editorial', s: 158.9, e: 171.3, enter: 'black', align: 'center', clip: px(158.9) },
  { id: 'S14', layout: 'quote', s: 171.3, e: 185.2, enter: 'black', pages: [[171.5, 174.5], [177.8, 182.9]], clip: px(171.3) },
  { id: 'S15', layout: 'full', s: 185.2, e: 209.2, enter: 'black', clip: px(185.2) },
  { id: 'S16', layout: 'map', s: 209.2, e: 221.6, enter: 'fade', map: 'templos' },
  {
    id: 'S17', layout: 'split', s: 221.6, e: 233.7, enter: 'wipe', shape: 'vertical', divider: 'reflejo',
    a: { ...px(219), label: 'Link' },
    b: { ...px(219, { mirror: true }), label: 'Dark Link' },
  },
  { id: 'S18', layout: 'map', s: 233.7, e: 252.8, enter: 'fade', map: 'templos' },
  { id: 'S19', layout: 'quote', s: 252.8, e: 266.8, enter: 'black', pages: [[253.0, 254.6], [260.5, 264.8]] },
  // ── III. Lugar en el mundo ─────────────────────────────────────────────────────────────────────────────────────
  { id: 'S20', layout: 'full', s: 266.8, e: 285.6, enter: 'cut', clip: px(266.8) },
  {
    id: 'S21', layout: 'split', s: 285.6, e: 299.9, enter: 'wipe', shape: 'diagonal', divider: 'el mismo Link',
    a: { ...px(269.5, { rate: 0.32 }), label: 'Antes · cuerpo de adulto' },
    b: { ...px(276.5, { rate: 0.6 }), label: 'Ahora · cuerpo de niño' },
  },
  { id: 'S22', layout: 'quote', s: 299.9, e: 311.0, enter: 'black', pages: [[300.1], [302.7], [306.4, 308.5]], clip: px(300) },
  // ── Ecos ───────────────────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S23', layout: 'full', s: 311.0, e: 332.3, enter: 'cut', clip: px(311.0) },
  {
    id: 'S24', layout: 'split', s: 332.3, e: 349.6, enter: 'wipe', shape: 'vertical', divider: 'Navi',
    a: { ...px(313), label: 'Ocarina of Time' },
    b: { ...px(343), label: "Majora's Mask" },
  },
  { id: 'S25', layout: 'editorial', s: 349.6, e: 374.5, enter: 'black', align: 'left', clip: px(349.6) },
  // ── Volver al principio ────────────────────────────────────────────────────────────────────────────────────────
  { id: 'S26', layout: 'editorial', s: 374.5, e: 390.0, enter: 'cut', align: 'center', clip: px(374.5) },
  { id: 'S27', layout: 'quote', s: 390.0, e: 397.5, enter: 'black', pages: [[390.2, 392.3]], clip: px(384) },
  { id: 'S28', layout: 'editorial', s: 397.5, e: 414.9, enter: 'fade', align: 'right', clip: px(397.5) },
  { id: 'S29', layout: 'quote', s: 414.9, e: 427.2, enter: 'black', pages: [[415.1, 418.1], [420.7, 424.1]] },
  {
    id: 'S30', layout: 'full', s: 427.2, e: 446.4, enter: 'black',
    // The old cut lays its own closing question over the forest from 432.5 s: start earlier and slow down to stay clear.
    clip: px(415, { rate: 0.85, credit: 'Bosque al amanecer: Peter Heeling · CC0' }),
    title: { text: '¿Tú crees que Link fue feliz después del final?', s: 432.8, e: 446.4, sub: 'HeyelPlay' },
  },
];

// ── Acts: drive the palette. A chapter transition plays at every act start but the first. ──────────────────────────

export type Act = {
  id: ActId;
  s: number;
  numeral: string;
  title: string;
  /** Where the travelling dot stops on the chapter timeline, 0..1. */
  mark: number;
};

export const ACTS: Act[] = [
  { id: 'intro', s: 0, numeral: '', title: 'Ocarina of Time', mark: 0 },
  { id: 'hogar', s: 56.8, numeral: 'I', title: 'Hogar', mark: 0.18 },
  { id: 'tiempo', s: 115.5, numeral: 'II', title: 'Tiempo', mark: 0.4 },
  { id: 'mapa', s: 144.4, numeral: '·', title: 'El mapa de templos', mark: 0.58 },
  { id: 'lugar', s: 266.8, numeral: 'III', title: 'Lugar en el mundo', mark: 0.76 },
  { id: 'ecos', s: 311.0, numeral: '·', title: 'Ecos', mark: 0.9 },
  // The dot travels back to the start: the essay returns to the forest.
  { id: 'volver', s: 374.5, numeral: '·', title: 'Volver al principio', mark: 0 },
];

/** Milestones drawn on the chapter timeline. */
export const MILESTONES = [
  { label: 'Niño', at: 0 },
  { label: 'Hogar', at: 0.18 },
  { label: 'Tiempo', at: 0.4, sub: 'siete años' },
  { label: 'Templos', at: 0.58 },
  { label: 'Lugar', at: 0.76 },
  { label: 'Ecos', at: 0.9 },
];

/** Chapter transition length, seconds, and how long before the act it starts. Every act's last line ends at least
 *  0.4 s before the act, so the transition never covers it. */
export const CHAPTER = { duration: 3.2, lead: 0.4 };

export const actIndexAt = (t: number) => {
  let i = 0;
  for (let k = 0; k < ACTS.length; k++) if (ACTS[k].s <= t) i = k;
  return i;
};

// ── Editorial tags: discreet documentary labels in the top-right corner. ──────────────────────────────────────────

export const TAGS = [
  { text: 'Mi lectura', s: 132.0, e: 141.4 },
  { text: 'Mi lectura', s: 159.2, e: 184.8 },
  { text: 'Mi lectura', s: 253.0, e: 266.0 },
  { text: 'Según Hyrule Historia', s: 337.0, e: 346.8 },
  { text: 'Según Hyrule Historia', s: 354.4, e: 364.4 },
  { text: 'Mi lectura', s: 397.7, e: 431.0 },
];

export const TOTAL_SECONDS = 446.4;

/** Index in LINES of the line that starts at second `s`. */
export const lineByStart = (s: number): number => {
  const i = LINES.findIndex((l) => Math.abs(l.s - s) < 0.05);
  if (i < 0) throw new Error(`plan.ts: no line starts at ${s}s`);
  return i;
};
