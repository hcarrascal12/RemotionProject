import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Footage, Grade } from '../Footage';
import type { SplitScene } from '../plan';
import { useSceneTime } from '../SceneShell';
import { themeAt } from '../atmosphere';
import { FONT, cine } from '../theme';

// Layout 4: two pictures side by side to set two ideas against each other (child and adult Link, Link and his
// reflection, Ocarina and Majora). `vertical` splits straight down the middle; `diagonal` leans the seam 7%. Each side
// opens from the seam outwards, drifts in its own direction, and carries a small-caps label; the seam draws itself
// top to bottom and can hold one word.

const SLANT = 0.07; // diagonal lean, fraction of the width

export const SplitComparison: React.FC<{ scene: SplitScene }> = ({ scene }) => {
  const { t, dur, lead, abs } = useSceneTime(scene);
  const th = themeAt(abs);
  const k = Math.min(1, Math.max(0, (t + lead) / (dur + lead * 2)));
  const open = cine(t, -lead, 1.2);
  const lean = scene.shape === 'diagonal' ? SLANT * 100 : 0;
  // Seam x at top and bottom, in %.
  const topX = 50 + lean / 2;
  const botX = 50 - lean / 2;
  // Each half opens from the seam: its far edge sweeps outward.
  const reach = 50 + 52 * open;
  const clipA = `polygon(${topX - reach}% 0%, ${topX}% 0%, ${botX}% 100%, ${botX - reach}% 100%)`;
  const clipB = `polygon(${topX}% 0%, ${topX + reach}% 0%, ${botX + reach}% 100%, ${botX}% 100%)`;
  const seam = cine(t, 0.2, 1.4);
  const label = cine(t, 0.8, 2);
  const dividerK = cine(t, 1.4, 2.8);

  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ clipPath: clipA, WebkitClipPath: clipA }}>
        <AbsoluteFill style={{ width: '62%' }}>
          <Footage clip={scene.a} lead={lead} transform={`translateX(${-10 * k}px) scale(${1.04 + 0.03 * k})`} />
        </AbsoluteFill>
        <Grade tint={th.grade} strength={0.9} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clipB, WebkitClipPath: clipB }}>
        <AbsoluteFill style={{ left: '38%', width: '62%' }}>
          <Footage clip={scene.b} lead={lead} transform={`translateX(${10 * k}px) scale(${1.04 + 0.03 * k})`} />
        </AbsoluteFill>
        {/* The mirrored side reads colder and darker. */}
        {scene.b.mirror ? <AbsoluteFill style={{ background: 'rgba(8,12,30,0.45)' }} /> : null}
        <Grade tint={th.grade} strength={0.9} />
      </AbsoluteFill>

      {/* Seam: a thin light line with a soft glow, drawn top to bottom. */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={`seam-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={th.accent} stopOpacity={0} />
            <stop offset="20%" stopColor={th.accent} stopOpacity={0.9} />
            <stop offset="80%" stopColor={th.accent} stopOpacity={0.9} />
            <stop offset="100%" stopColor={th.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        {[10, 1.5].map((sw, i) => (
          <line
            key={i}
            x1={(topX / 100) * 1920}
            y1={0}
            x2={(botX / 100) * 1920}
            y2={1080}
            pathLength={1}
            stroke={`url(#seam-${scene.id})`}
            strokeOpacity={i ? 1 : 0.12}
            strokeWidth={sw}
            strokeDasharray="1 1"
            strokeDashoffset={1 - seam}
          />
        ))}
      </svg>

      <SideLabel text={scene.a.label} x={(botX / 100) * 1920 * 0.5 - 40} k={label} accent={th.accent} />
      <SideLabel text={scene.b.label} x={1920 - (1920 - (topX / 100) * 1920) * 0.5 + 40} k={label} accent={th.accent} />

      {scene.divider ? (
        <div
          style={{
            position: 'absolute',
            left: 960 - 200,
            width: 400,
            top: 440,
            textAlign: 'center',
            fontFamily: 'Cormorant Garamond',
            fontStyle: 'italic',
            fontSize: 44,
            color: '#f6efe0',
            opacity: dividerK * (1 - cine(t, dur - 1.2, dur - 0.2)),
            letterSpacing: `${0.14 - 0.1 * dividerK}em`,
            textShadow: '0 0 30px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.8)',
          }}
        >
          {scene.divider}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const SideLabel: React.FC<{ text: string; x: number; k: number; accent: string }> = ({ text, x, k, accent }) => (
  <div
    style={{
      position: 'absolute',
      top: 86,
      left: x - 300,
      width: 600,
      textAlign: 'center',
      opacity: k,
      transform: `translateY(${(1 - k) * -10}px)`,
    }}
  >
    <div
      style={{
        fontFamily: FONT.label,
        fontWeight: 600,
        fontSize: 17,
        letterSpacing: '0.36em',
        textTransform: 'uppercase',
        color: '#f3eee4',
        textShadow: '0 1px 12px rgba(0,0,0,0.9)',
      }}
    >
      {text}
    </div>
    <div style={{ margin: '14px auto 0', width: 60 * k, height: 1, background: accent, opacity: 0.8 }} />
  </div>
);
