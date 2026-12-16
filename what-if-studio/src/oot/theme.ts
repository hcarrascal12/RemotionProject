import { Easing, interpolate, interpolateColors } from 'remotion';
import { loadFont as loadCormorant } from '@remotion/google-fonts/CormorantGaramond';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

// Visual language of the Ocarina of Time essay: sober, atmospheric, editorial. Nothing bounces.

loadCormorant('normal', { weights: ['400', '500', '600'], subsets: ['latin', 'latin-ext'] });
loadCormorant('italic', { weights: ['400', '500'], subsets: ['latin', 'latin-ext'] });
loadInter('normal', { weights: ['500', '600'], subsets: ['latin', 'latin-ext'] });

export const OOT = { width: 1920, height: 1080, fps: 30 } as const;

export const FONT = {
  serif: 'Cormorant Garamond',
  label: 'Inter',
};

/** The house curve: a long, soft landing. Every move in the essay uses it or the damped spring below. */
export const CINE = Easing.bezier(0.22, 1, 0.36, 1);

/** Damped spring: no overshoot, no bounce. */
export const CALM_SPRING = { damping: 200, stiffness: 100, mass: 1 } as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Value from a to b between t0 and t1 on the CINE curve. Works in frames or seconds, as long as they match. */
export const cine = (t: number, t0: number, t1: number, a = 0, b = 1) =>
  interpolate(t, [t0, t1], [a, b], { ...CLAMP, easing: CINE });

/** Linear clamped value. */
export const lin = (t: number, t0: number, t1: number, a = 0, b = 1) => interpolate(t, [t0, t1], [a, b], CLAMP);

/** Deterministic pseudo-random number in [0, 1) for a seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export type ActId = 'intro' | 'hogar' | 'tiempo' | 'mapa' | 'lugar' | 'ecos' | 'volver';

export type ActTheme = {
  /** Background: centre glow and edge colour of the radial backdrop. */
  glow: string;
  base: string;
  /** Colour laid over footage, as a soft gradient from the edges (the "grade"). */
  grade: string;
  /** Accent for highlighted words, active nodes and thin rules. */
  accent: string;
  /** Floating motes. */
  particle: string;
  /** Mote speed multiplier (1 = forest fireflies). */
  particleSpeed: number;
  /** Motes on screen. */
  particleCount: number;
};

export const THEMES: Record<ActId, ActTheme> = {
  // Intro and I. Hogar: deep emerald, warm fireflies (Kokiri forest).
  intro: { glow: '#123a2c', base: '#04100c', grade: 'rgba(10,40,28,0.55)', accent: '#e8c98a', particle: '#ffd98a', particleSpeed: 1, particleCount: 46 },
  hogar: { glow: '#15452f', base: '#04110c', grade: 'rgba(8,44,28,0.5)', accent: '#e9cf8f', particle: '#ffe09a', particleSpeed: 1, particleCount: 52 },
  // II. Tiempo: steel blue with pale gold, slow motes, cold.
  tiempo: { glow: '#1d2f45', base: '#05080f', grade: 'rgba(16,30,52,0.55)', accent: '#d9c79a', particle: '#cfe0ff', particleSpeed: 0.45, particleCount: 34 },
  // El Mapa de Templos: dark blue, deep shadow, introspective.
  mapa: { glow: '#121d38', base: '#03050b', grade: 'rgba(6,12,34,0.6)', accent: '#a9c4ff', particle: '#9fb8ff', particleSpeed: 0.6, particleCount: 28 },
  // III. Lugar en el mundo and Ecos: amber, soft sepia, diffuse nostalgic light.
  lugar: { glow: '#3d2a16', base: '#0d0804', grade: 'rgba(52,32,12,0.5)', accent: '#f0c27a', particle: '#ffcf8a', particleSpeed: 0.7, particleCount: 38 },
  ecos: { glow: '#382818', base: '#0b0705', grade: 'rgba(48,30,14,0.52)', accent: '#e9bf86', particle: '#f6d2a0', particleSpeed: 0.6, particleCount: 34 },
  // Volver al principio: warm gold, closure and peace.
  volver: { glow: '#4a3714', base: '#0e0a04', grade: 'rgba(60,44,12,0.42)', accent: '#ffd78a', particle: '#ffe3a6', particleSpeed: 0.85, particleCount: 60 },
};

/** Blend two themes; used across act boundaries so the light changes gradually, not on a cut. */
export const mixTheme = (a: ActTheme, b: ActTheme, k: number): ActTheme => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const c = (x: string, y: string) => interpolateColors(k, [0, 1], [x, y]);
  return {
    glow: c(a.glow, b.glow),
    base: c(a.base, b.base),
    grade: c(a.grade, b.grade),
    accent: c(a.accent, b.accent),
    particle: c(a.particle, b.particle),
    particleSpeed: a.particleSpeed + (b.particleSpeed - a.particleSpeed) * k,
    particleCount: Math.round(a.particleCount + (b.particleCount - a.particleCount) * k),
  };
};
