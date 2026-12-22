import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../growing/theme';

// Reel for the activity "En las manos del alfarero" (Villacaracas, Malambo).
// The source clip has no sound, so the message is carried by on-screen text over the footage and a music bed.
// Assets live in public/alfarero/ (not committed).
const FPS = 30;
const s2f = (s: number) => Math.round(s * FPS);
// The clip ends in a white logo card at ~50 s, where the light text would not read, so the reel stops at 50 s.
export const ALFARERO_TOTAL_FRAMES = 1500; // 50.0 s

type Line = { from: number; to: number; text: string; sub?: string };

const LINES: Line[] = [
  { from: 0, to: 4.2, text: 'Las dificultades no definen su destino.' },
  { from: 4.2, to: 10, text: 'Cuando están en las manos de Dios, Él tiene un propósito con cada uno de ellos.' },
  { from: 10, to: 17.5, text: 'Mientras lo tengan en sus vidas, puede transformar sus circunstancias.' },
  { from: 17.5, to: 26.5, text: 'Lo que parece feo puede volverse algo hermoso y con mucho potencial.' },
  { from: 26.5, to: 35.5, text: 'Ese fue el propósito de esta actividad con los niños de Villacaracas.' },
  { from: 35.5, to: 45.5, text: 'Actividad de la Fundación Transformando mi Realidad y la Iglesia ICAEP Malambo.' },
  { from: 45.5, to: 50, text: 'Las dificultades no definen su destino.', sub: 'Villacaracas · Malambo' },
];

// Inside a <Sequence> the frame counter starts at 0 and `frames` is the sequence length.
const Caption: React.FC<{ line: Line; frames: number }> = ({ line, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const out = interpolate(frame, [frames - 10, frames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const long = line.text.length > 60;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, bottom: 300, textAlign: 'center', opacity: out }}>
      <div
        style={{
          opacity: p,
          transform: `translateY(${(1 - p) * 30}px)`,
          fontFamily: FONT_TITLE,
          fontWeight: 800,
          fontSize: long ? 56 : 66,
          lineHeight: 1.18,
          color: COLORS.cream,
          textShadow: '0 4px 24px rgba(0,0,0,0.6)',
        }}
      >
        {line.text}
      </div>
      {line.sub && (
        <div style={{ marginTop: 24, opacity: p, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 40, color: COLORS.gold }}>{line.sub}</div>
      )}
    </div>
  );
};

// Title band over the top of the frame; it also hides the corner where the CapCut logo was removed.
const TopBand: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 300,
        opacity: fadeIn,
        background: 'linear-gradient(to bottom, rgba(10,20,45,0.85) 0%, rgba(10,20,45,0) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
      }}
    >
      <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 58, color: COLORS.cream, textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
        En las manos del alfarero
      </div>
    </div>
  );
};

// Footage: slow push-in for movement, a light colour lift, and a soft vignette so the eye stays in the middle.
const VideoLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = 1 + 0.05 * (frame / durationInFrames);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <OffthreadVideo
        src={staticFile('alfarero/alfarero-base.mp4')}
        muted
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${zoom})`,
          filter: 'saturate(1.12) contrast(1.06) brightness(1.02)',
        }}
      />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)' }} />
    </AbsoluteFill>
  );
};

// Fade in from navy at the start and fade out to navy at the end.
const Fades: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(frame, [0, 15, durationInFrames - 24, durationInFrames], [1, 0, 0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{ background: COLORS.navy, opacity, pointerEvents: 'none' }} />;
};

export const AlfareroReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <VideoLayer />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(10,20,45,0) 55%, rgba(10,20,45,0.8) 100%)' }} />
      <TopBand />
      {LINES.map((line) => {
        const frames = s2f(line.to) - s2f(line.from);
        return (
          <Sequence key={line.from} from={s2f(line.from)} durationInFrames={frames}>
            <Caption line={line} frames={frames} />
          </Sequence>
        );
      })}
      <Fades />
      {/* Narration over a ducked music bed, prepared in advance (see the alfarero media notes). */}
      <Audio src={staticFile('alfarero/mix.mp3')} volume={1} />
    </AbsoluteFill>
  );
};
