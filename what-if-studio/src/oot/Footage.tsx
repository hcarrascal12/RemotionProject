import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import type { Clip } from './plan';

// One game clip, muted (the music track carries all sound), filling its box. `lead` is how many seconds before the
// scene's start the enclosing Sequence begins (the transition overlap), so the clip still shows second `at` on the cut.

type Props = {
  clip: Clip;
  lead: number;
  /** Use the pre-blurred background copy instead of the clip itself. */
  blurred?: boolean;
  /** CSS transform for Ken Burns or parallax, computed by the caller. */
  transform?: string;
  style?: React.CSSProperties;
};

export const Footage: React.FC<Props> = ({ clip, lead, blurred, transform, style }) => {
  const { fps } = useVideoConfig();
  const rate = clip.rate ?? 1;
  const startFrom = Math.max(0, Math.round((clip.at - lead * rate) * fps));
  const flip = clip.mirror ? ' scaleX(-1)' : '';
  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
      <OffthreadVideo
        src={staticFile(blurred ? clip.bg : clip.src)}
        startFrom={startFrom}
        muted
        playbackRate={rate}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `${transform ?? ''}${flip}`,
          transformOrigin: '50% 50%',
        }}
      />
    </AbsoluteFill>
  );
};

/** Grade and vignette over footage: the act's tint creeping in from the edges, black corners, a soft top and foot. */
export const Grade: React.FC<{ tint: string; strength?: number }> = ({ tint, strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity: strength }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 45%, ${tint} 100%)` }} />
    <AbsoluteFill
      style={{ background: 'radial-gradient(ellipse 95% 90% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.72) 100%)' }}
    />
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)',
      }}
    />
  </AbsoluteFill>
);

/** Small source credit, bottom-left. */
export const Credit: React.FC<{ text?: string; color?: string }> = ({ text, color = 'rgba(240,235,225,0.55)' }) =>
  text ? (
    <div
      style={{
        position: 'absolute',
        left: 64,
        bottom: 36,
        fontFamily: 'Inter',
        fontSize: 15,
        letterSpacing: '0.04em',
        color,
      }}
    >
      {text}
    </div>
  ) : null;
