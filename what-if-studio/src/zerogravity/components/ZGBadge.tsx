import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_TITLE } from '../../growing/theme';
import { ZG_VIDEO_FRAMES } from '../theme';

// Top-left pill: also hides the CapCut watermark.
export const ZGBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const out = interpolate(frame, [ZG_VIDEO_FRAMES - 20, ZG_VIDEO_FRAMES], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beat = 1 + 0.06 * Math.max(0, Math.sin(frame * 0.2));
  return (
    <div
      style={{
        position: 'absolute',
        top: 6,
        left: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '20px 30px 20px 24px',
        borderRadius: 999,
        background: 'rgba(255,255,255,0.88)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 30px rgba(20,40,75,0.25)',
        opacity: inP * out,
        transform: `translateX(${interpolate(inP, [0, 1], [-30, 0])}px)`,
      }}
    >
      <span style={{ fontSize: 34, transform: `scale(${beat})`, display: 'inline-block' }}>💛</span>
      <span style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: COLORS.navy }}>DESPEDIDA DE FIN DE AÑO</span>
    </div>
  );
};
