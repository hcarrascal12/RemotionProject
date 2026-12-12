import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE, sec } from '../theme';

const SparkHeart: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C1 8.4 2.9 5 6.1 5c2 0 3.3 1 3.9 2.2C10.6 6 11.9 5 13.9 5c3.2 0 5.1 3.4 3.7 6.8C19.5 16.4 12 21 12 21z"
      fill={COLORS.gold}
      transform="translate(1.2 1.6) scale(0.9)"
    />
    <path d="M20 2l.9 2.1L23 5l-2.1.9L20 8l-.9-2.1L17 5l2.1-.9z" fill={COLORS.sky} />
  </svg>
);

const PhoneIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25c1.1.37 2.3.57 3.6.57a1 1 0 011 1V20a1 1 0 01-1 1C10.6 21 3 13.4 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z"
      fill={COLORS.green}
    />
  </svg>
);

// Top-left pill: covers the CapCut watermark for the whole cut (0 - 55 s).
export const ProgramBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badgeIn = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const END = sec(55.0);
  const fadeOut = interpolate(frame, [END - 15, END], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // call indicator appears at 4 s
  const callIn = spring({ frame: frame - sec(4.0), fps, config: { damping: 200 } });
  const bars = [0, 1, 2, 3].map((i) => 8 + 22 * Math.abs(Math.sin(frame * 0.32 + i * 1.7)));

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 36,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 28px 16px 20px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 30px rgba(20,40,75,0.25)',
          opacity: badgeIn * fadeOut,
          transform: `translateX(${interpolate(badgeIn, [0, 1], [-30, 0])}px)`,
        }}
      >
        <SparkHeart size={40} />
        <span style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 30, letterSpacing: 2.5, color: COLORS.navy }}>
          GROWING WITH PURPOSE
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 124,
          left: 36,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 20px 10px 14px',
          borderRadius: 999,
          background: 'rgba(20,40,75,0.55)',
          backdropFilter: 'blur(10px)',
          opacity: callIn * fadeOut,
          transform: `translateY(${interpolate(callIn, [0, 1], [-14, 0])}px)`,
        }}
      >
        <PhoneIcon size={30} />
        <span style={{ fontFamily: FONT_SUB, fontWeight: 700, fontSize: 25, color: COLORS.cream }}>Llamada de Mamá / Papá</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 30 }}>
          {bars.map((h, i) => (
            <div key={i} style={{ width: 5, height: h, borderRadius: 3, background: COLORS.sky }} />
          ))}
        </div>
      </div>
    </>
  );
};
