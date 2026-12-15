import React from 'react';
import { interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, sec } from '../theme';
import { Subtitle, SUBTITLES } from '../data/subtitles';
import { Hearts } from './Hearts';

const renderText = (s: Subtitle, pop: number) => {
  const i = s.text.toLowerCase().indexOf(s.highlightWord.toLowerCase());
  if (i < 0) return s.text;
  const color = s.highlightColor === 'gold' ? COLORS.gold : COLORS.sky;
  return (
    <>
      {s.text.slice(0, i)}
      <span style={{ color, display: 'inline-block', transform: `scale(${pop})`, textShadow: `0 0 26px ${color}99, 0 3px 14px rgba(0,0,0,0.45)` }}>{s.text.slice(i, i + s.highlightWord.length)}</span>
      {s.text.slice(i + s.highlightWord.length)}
    </>
  );
};

const Line: React.FC<{ s: Subtitle; dur: number; bottom: number; size: number }> = ({ s, dur, bottom, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 200 } });
  const popS = spring({ frame: frame - 10, fps, config: { damping: 7, stiffness: 220 } });
  const pop = 1 + 0.16 * Math.sin(Math.min(1, popS) * Math.PI) + 0.02 * Math.sin(frame * 0.2);
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(1, enter) * out,
        transform: `translateY(${interpolate(enter, [0, 1], [26, 0])}px) scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
      }}
    >
      <div
        style={{
          maxWidth: '85%',
          padding: '18px 34px',
          borderRadius: 34,
          background: 'rgba(20,40,75,0.45)',
          fontFamily: FONT_SUB,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.22,
          textAlign: 'center',
          color: COLORS.cream,
          textShadow: '0 3px 14px rgba(0,0,0,0.45)',
        }}
      >
        {renderText(s, pop)}
      </div>
    </div>
  );
};

export const EmotionalSubtitles: React.FC<{ items?: Subtitle[]; bottom?: number; size?: number }> = ({ items = SUBTITLES, bottom = 260, size = 58 }) => (
  <>
    {items.map((s, i) => {
      const from = sec(s.startSec);
      const dur = sec(s.endSec) - from;
      return (
        <Sequence key={i} from={from} durationInFrames={dur} layout="none">
          {s.highlightColor === 'gold' ? <Hearts dur={dur} /> : null}
          <Line s={s} dur={dur} bottom={bottom} size={size} />
        </Sequence>
      );
    })}
  </>
);
