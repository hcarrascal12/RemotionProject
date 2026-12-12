import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme';

const COUNT = 10;
const heartPath =
  'M12 21s-7.5-4.6-9.6-9.2C1 8.4 2.9 5 6.1 5c2 0 3.3 1 3.9 2.2C10.6 6 11.9 5 13.9 5c3.2 0 5.1 3.4 3.7 6.8C19.5 16.4 12 21 12 21z';

// Hearts rise from the lower third while a "gold" caption is on screen. Deterministic: seeded by index.
export const Hearts: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [0, 10, dur - 10, dur], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: glow * 0.9,
          background: 'radial-gradient(ellipse at 50% 85%, rgba(244,185,66,0.30), rgba(244,185,66,0) 60%)',
        }}
      />
      {Array.from({ length: COUNT }, (_, i) => {
        const delay = i * 5;
        const t = (frame - delay) / 70;
        if (t < 0 || t > 1) return null;
        const size = 34 + ((i * 17) % 34);
        const x = 90 + ((i * 197) % 780) + Math.sin(frame * 0.06 + i) * 22;
        const y = 1500 - t * 700;
        const o = Math.sin(t * Math.PI) * 0.85;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
            <path d={heartPath} fill={i % 3 === 0 ? COLORS.gold : '#FF8FA3'} />
          </svg>
        );
      })}
    </>
  );
};
