import React, { useState } from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE, OUTRO_FADE_FRAMES } from '../theme';

const BOKEH = Array.from({ length: 9 }, (_, i) => ({
  x: (i * 137) % 1080,
  y: (i * 331) % 1920,
  r: 70 + ((i * 53) % 110),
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

// Local frame 0 = start of the crossfade (54.5 s).
export const InstitutionalOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, OUTRO_FADE_FRAMES], [0, 1], { extrapolateRight: 'clamp' });
  const [logoFailed, setLogoFailed] = useState(false);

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
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '0 90px', textAlign: 'center' }}>
        <Pop delay={OUTRO_FADE_FRAMES}>
          <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 84, lineHeight: 1.12, color: COLORS.cream }}>
            Cada palabra de <span style={{ color: COLORS.sky }}>aliento</span> construye su <span style={{ color: COLORS.gold }}>futuro</span>.
          </div>
        </Pop>
        <div style={{ height: 56 }} />
        <Pop delay={OUTRO_FADE_FRAMES + 22}>
          <div style={{ fontFamily: FONT_SUB, fontWeight: 700, fontSize: 44, letterSpacing: 1, color: COLORS.sky }}>
            Programa Growing with Purpose
          </div>
        </Pop>
        <div style={{ height: 70 }} />
        <Pop delay={OUTRO_FADE_FRAMES + 40}>
          {!logoFailed && (
            <Img
              src={staticFile('logo-fundacion.png')}
              maxRetries={0}
              onError={() => setLogoFailed(true)}
              style={{ height: 150, objectFit: 'contain', marginBottom: 24 }}
            />
          )}
          <div style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 40, color: COLORS.cream, opacity: 0.92 }}>
            Fundación Transformando mi Realidad
          </div>
        </Pop>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
