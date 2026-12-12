import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE, sec } from '../theme';

// 0.0 - 4.0 s. Floating card in the upper third (inside the safe zone).
export const HookOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const END = sec(4.0);
  const EXIT = 12;

  const enter = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [END - EXIT, END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const subIn = spring({ frame: frame - sec(1.2), fps, config: { damping: 200 } });

  const opacity = enter * (1 - exit);
  const y = interpolate(enter, [0, 1], [40, 0]) - exit * 30;

  return (
    <div
      style={{
        position: 'absolute',
        top: 430,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '36px 44px',
          borderRadius: 40,
          background: 'rgba(250,251,253,0.9)',
          boxShadow: '0 20px 60px rgba(20,40,75,0.35)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 60, lineHeight: 1.15, color: COLORS.navy }}>
          Les pusimos un teléfono de papel...
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_SUB,
            fontWeight: 500,
            fontSize: 38,
            lineHeight: 1.25,
            color: COLORS.navy,
            opacity: subIn,
            transform: `translateY(${interpolate(subIn, [0, 1], [16, 0])}px)`,
          }}
        >
          y escucharon la voz de quienes más los aman <span style={{ color: COLORS.gold }}>💛</span>
        </div>
      </div>
    </div>
  );
};
