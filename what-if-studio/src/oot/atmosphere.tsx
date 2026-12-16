import React, { useMemo } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACTS, actIndexAt } from './plan';
import { THEMES, mixTheme, rand, type ActTheme } from './theme';

// The layers that keep the screen alive between and under the scenes: the act's light, floating motes, film grain.
// All three are cheap per frame: gradients, ~60 SVG circles, and a handful of pre-made PNG tiles.

/** Seconds over which one act's palette blends into the next, centred on the act start. */
const BLEND = 3;

/** The palette at second t, blended across act boundaries. */
export const themeAt = (t: number): ActTheme => {
  const i = actIndexAt(t + BLEND / 2);
  const act = ACTS[i];
  const prev = ACTS[Math.max(0, i - 1)];
  const k = (t - (act.s - BLEND / 2)) / BLEND;
  return mixTheme(THEMES[prev.id], THEMES[act.id], i === 0 ? 1 : k);
};


/** Act-tinted backdrop: a slow-breathing glow over the act's base colour. Under every scene. */
export const ActBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const th = themeAt(t);
  const gx = 50 + Math.sin(t * 0.05) * 8;
  const gy = 44 + Math.cos(t * 0.04) * 6;
  return (
    <AbsoluteFill style={{ background: th.base }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 65% at ${gx}% ${gy}%, ${th.glow} 0%, rgba(0,0,0,0) 70%)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 85% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)' }} />
    </AbsoluteFill>
  );
};

type Mote = { x: number; y: number; r: number; v: number; sway: number; w: number; p: number; f: number };

const MAX_MOTES = 90;

/** Floating motes in the act's colour: fireflies in the forest, slow cold dust in Tiempo, and so on. Inside a scene's
 *  Sequence the frame is local, so pass the absolute second as `at`. */
export const AmbientParticles: React.FC<{ density?: number; opacity?: number; seed?: number; at?: number }> = ({
  density = 1,
  opacity = 1,
  seed = 1,
  at,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const motes = useMemo<Mote[]>(
    () =>
      Array.from({ length: MAX_MOTES }, (_, i) => {
        const r = (k: number) => rand(seed * 1000 + i * 7 + k);
        return {
          x: r(1) * width,
          y: r(2) * height,
          r: 1.2 + r(3) * r(3) * 4,
          v: 6 + r(4) * 18,
          sway: 10 + r(5) * 40,
          w: 0.15 + r(6) * 0.35,
          p: r(7) * Math.PI * 2,
          f: 0.4 + r(8) * 1.2,
        };
      }),
    [seed, width, height],
  );
  const t = at ?? frame / fps;
  const th = themeAt(t);
  const n = Math.min(MAX_MOTES, Math.round(th.particleCount * density));
  const id = `mote-${seed}`;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0%" stopColor={th.particle} stopOpacity={1} />
            <stop offset="25%" stopColor={th.particle} stopOpacity={0.55} />
            <stop offset="100%" stopColor={th.particle} stopOpacity={0} />
          </radialGradient>
        </defs>
        {motes.slice(0, n).map((m, i) => {
          const travel = t * m.v * th.particleSpeed;
          const y = (((m.y - travel) % (height + 80)) + height + 80) % (height + 80) - 40;
          const x = m.x + Math.sin(t * m.w * th.particleSpeed + m.p) * m.sway;
          const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * m.f + m.p * 3));
          return <circle key={i} cx={x} cy={y} r={m.r * 4} fill={`url(#${id})`} opacity={glow * 0.8} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const TILE = 512;

/** Organic grain at 12 fps: one of four pre-made noise tiles, shifted to a new random offset every grain frame.
 *  Img (not a CSS background) so Remotion waits for the tiles to load before it takes the frame. */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.075 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const g = Math.floor((frame / fps) * 12);
  const tile = g % 4;
  const ox = -Math.floor(rand(g * 3 + 1) * TILE);
  const oy = -Math.floor(rand(g * 3 + 2) * TILE);
  const cols = Math.ceil(width / TILE) + 1;
  const rows = Math.ceil(height / TILE) + 1;
  const src = staticFile(`oot/grain/${tile}.png`);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity, overflow: 'hidden' }}>
      {Array.from({ length: cols * rows }, (_, k) => (
        <Img
          key={k}
          src={src}
          style={{ position: 'absolute', left: ox + (k % cols) * TILE, top: oy + Math.floor(k / cols) * TILE, width: TILE, height: TILE }}
        />
      ))}
    </AbsoluteFill>
  );
};
