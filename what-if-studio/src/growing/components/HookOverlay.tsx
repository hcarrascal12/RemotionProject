import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE, sec } from '../theme';

export const HOOK_END_SEC = 4.8;

// Words pop in one by one (kinetic text). `gold` words are tinted.
export const Kinetic: React.FC<{ text: string; start: number; size: number; gold?: string; font?: string; weight?: number }> = ({
  text,
  start,
  size,
  gold,
  font = FONT_TITLE,
  weight = 800,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px` }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - start - i * 3, fps, config: { damping: 12, stiffness: 190 } });
        const isGold = gold && gold.split(' ').includes(w.replace(/[.,…]/g, ''));
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: font,
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.12,
              color: isGold ? COLORS.gold : COLORS.cream,
              textShadow: '0 4px 22px rgba(10,20,45,0.75), 0 0 2px rgba(10,20,45,0.6)',
              opacity: Math.min(1, p),
              transform: `translateY(${interpolate(p, [0, 1], [46, 0])}px) scale(${interpolate(p, [0, 1], [0.7, 1])})`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// 0.0 - 4.8 s. Three beats: the object, the payoff, the promise to stay until the end.
export const HookOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const END = sec(HOOK_END_SEC);
  const exit = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tagIn = spring({ frame: frame - sec(2.9), fps, config: { damping: 11, stiffness: 160 } });
  const pulse = 1 + 0.04 * Math.sin(frame * 0.35);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1000,
          background: 'linear-gradient(to bottom, rgba(10,20,45,0.62), rgba(10,20,45,0))',
          opacity: 1 - exit,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 60,
          right: 60,
          opacity: 1 - exit,
          transform: `translateY(${-exit * 40}px)`,
        }}
      >
        <Kinetic text="Les dimos un teléfono de papel… 📞" start={4} size={92} />
        <div style={{ height: 34 }} />
        <Kinetic
          text="y escucharon la voz de quienes más los aman"
          start={sec(1.3)}
          size={58}
          gold="más los aman"
          font={FONT_SUB}
          weight={700}
        />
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
            Quédate hasta el final 💛
          </div>
        </div>
      </div>
    </>
  );
};
