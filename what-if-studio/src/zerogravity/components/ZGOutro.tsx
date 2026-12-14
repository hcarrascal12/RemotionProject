import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../../growing/theme';

const FADE = 15;
const BOKEH = Array.from({ length: 11 }, (_, i) => ({
  x: (i * 151) % 1080,
  y: (i * 313) % 1920,
  r: 60 + ((i * 47) % 120),
  speed: 0.012 + (i % 4) * 0.004,
  phase: i * 1.3,
  color: i % 3 === 0 ? COLORS.gold : COLORS.sky,
}));

const Pop: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)` }}>{children}</div>;
};

export const ZGOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, FADE], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fadeIn, background: `linear-gradient(160deg, ${COLORS.navy} 0%, ${COLORS.navyLight} 100%)` }}>
      {BOKEH.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x + Math.sin(frame * b.speed + b.phase) * 50 - b.r,
            top: b.y + Math.cos(frame * b.speed * 0.8 + b.phase) * 70 - b.r,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: '50%',
            background: b.color,
            opacity: 0.08 + 0.04 * Math.sin(frame * 0.03 + b.phase),
            filter: 'blur(6px)',
          }}
        />
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '0 80px', textAlign: 'center' }}>
        <Pop delay={FADE}>
          <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 84, lineHeight: 1.12, color: COLORS.cream }}>
            Meses de ahorro.
            <br />
            Un día <span style={{ color: COLORS.gold }}>inolvidable</span>.
          </div>
        </Pop>
        <div style={{ height: 50 }} />
        <Pop delay={FADE + 22}>
          <div style={{ fontFamily: FONT_SUB, fontWeight: 700, fontSize: 40, color: COLORS.sky }}>
            Despedida de fin de año
            <br />
            Centro de Educación Integral
          </div>
        </Pop>
        <div style={{ height: 60 }} />
        <Pop delay={FADE + 40}>
          <div style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 42, color: COLORS.cream }}>Fundación Transformando mi Realidad</div>
        </Pop>
        <div style={{ height: 44 }} />
        <Pop delay={FADE + 58}>
          <div style={{ fontFamily: FONT_SUB, fontWeight: 500, fontSize: 34, lineHeight: 1.3, color: COLORS.cream, opacity: 0.9 }}>
            Con tu apoyo seguimos haciendo realidad más sueños 💛
          </div>
        </Pop>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
