import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../../growing/theme';
import { Kinetic } from '../../growing/components/HookOverlay';
import { ZG_HOOK_END_SEC } from '../theme';

// 0 - 4.8 s: the promise (months of saving) + the reason to stay.
export const ZGHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const END = Math.round(ZG_HOOK_END_SEC * fps);
  const exit = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tagIn = spring({ frame: frame - Math.round(2.9 * fps), fps, config: { damping: 11, stiffness: 160 } });
  const pulse = 1 + 0.04 * Math.sin(frame * 0.35);
  return (
    <>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1050, opacity: 1 - exit, background: 'linear-gradient(to bottom, rgba(10,20,45,0.68), rgba(10,20,45,0))' }} />
      <div style={{ position: 'absolute', top: 290, left: 60, right: 60, opacity: 1 - exit, transform: `translateY(${-exit * 40}px)` }}>
        <Kinetic text="Meses ahorrando moneda a moneda 🪙" start={4} size={88} />
        <div style={{ height: 34 }} />
        <Kinetic text="para regalarles un día que jamás olvidarán" start={Math.round(1.3 * fps)} size={54} gold="jamás olvidarán" font={FONT_SUB} weight={700} />
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 44 }}>
          <div
            style={{
              padding: '16px 34px',
              borderRadius: 999,
              background: COLORS.gold,
              fontFamily: FONT_TITLE,
              fontWeight: 800,
              fontSize: 40,
              color: COLORS.navy,
              boxShadow: '0 10px 30px rgba(244,185,66,0.45)',
              opacity: Math.min(1, tagIn),
              transform: `scale(${interpolate(tagIn, [0, 1], [0.4, 1]) * pulse})`,
            }}
          >
            Mira hasta el final 💛
          </div>
        </div>
      </div>
    </>
  );
};
