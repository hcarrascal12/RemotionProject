import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Credit, Footage, Grade } from '../Footage';
import { ACTS, actIndexAt, type EditorialScene } from '../plan';
import { useSceneTime } from '../SceneShell';
import { themeAt } from '../atmosphere';
import { FONT, cine } from '../theme';

// Layout 2: the framed picture, for analytic passages. Larger than the old box (73% of the width), with a reactive
// background made from the same clip (pre-blurred, at 15%), a soft drop shadow, corner marks that draw themselves,
// and a slight parallax between frame and background. `left` and `right` offset the frame and set the act numeral,
// huge and faint, in the free column.

const W = { center: 1400, side: 1240 };
const ASPECT = 0.5; // frame height / width: 2:1, room for captions underneath

export const EditorialFrame: React.FC<{ scene: EditorialScene }> = ({ scene }) => {
  const { t, dur, lead, abs } = useSceneTime(scene);
  const th = themeAt(abs);
  const act = ACTS[actIndexAt(scene.s + 0.01)];
  const w = scene.align === 'center' ? W.center : W.side;
  const h = Math.round(w * ASPECT);
  const left = scene.align === 'center' ? (1920 - w) / 2 : scene.align === 'left' ? 110 : 1920 - 110 - w;
  const top = 96;
  const k = Math.min(1, Math.max(0, (t + lead) / (dur + lead * 2)));
  // Parallax: the frame drifts one way, the background the other.
  const px = (k - 0.5) * 24;
  const enter = cine(t, -lead, 1.1);
  const draw = cine(t, 0.1, 1.3);

  return (
    <AbsoluteFill>
      {/* Reactive background: same clip, blurred, 15%. */}
      <Footage clip={scene.clip} lead={lead} blurred transform={`translateX(${-px * 2}px) scale(1.18)`} style={{ opacity: 0.15 }} />
      <Grade tint={th.grade} strength={0.8} />

      {scene.align !== 'center' && act.numeral ? (
        <div
          style={{
            position: 'absolute',
            top: 230,
            left: scene.align === 'left' ? left + w + 40 : 40,
            width: 1920 - w - 110 - 80,
            textAlign: 'center',
            fontFamily: FONT.serif,
            fontSize: 360,
            lineHeight: 1,
            color: th.accent,
            opacity: 0.09 * cine(t, 0, 2),
            transform: `translateY(${(1 - cine(t, 0, 2)) * 30 - px}px)`,
          }}
        >
          {act.numeral === '·' ? '' : act.numeral}
        </div>
      ) : null}

      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          transform: `translateX(${px}px) scale(${0.975 + 0.025 * enter})`,
          opacity: enter,
        }}
      >
        {/* Soft shadow: a blurred-looking dark pool under the frame, made with a gradient, not a filter. */}
        <div
          style={{
            position: 'absolute',
            inset: -90,
            background: 'radial-gradient(closest-side, rgba(0,0,0,0.75), rgba(0,0,0,0))',
            transform: 'translateY(26px)',
          }}
        />
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 3 }}>
          <Footage clip={scene.clip} lead={lead} transform={`scale(${1.02 + 0.03 * k})`} />
          <Grade tint={th.grade} strength={0.55} />
        </div>
        <Corners w={w} h={h} draw={draw} color={th.accent} />
        {act.title ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: -44,
              fontFamily: FONT.label,
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: 'rgba(240,235,225,0.7)',
              opacity: cine(t, 0.4, 1.6),
            }}
          >
            <span style={{ color: th.accent, marginRight: 14 }}>{act.numeral}</span>
            {act.title}
          </div>
        ) : null}
      </div>
      <Credit text={scene.clip.credit} />
    </AbsoluteFill>
  );
};

/** Four corner marks, 18 px outside the frame, drawn with strokeDashoffset. */
const Corners: React.FC<{ w: number; h: number; draw: number; color: string }> = ({ w, h, draw, color }) => {
  const o = 18;
  const L = 46;
  const paths = [
    `M ${-o} ${-o + L} L ${-o} ${-o} L ${-o + L} ${-o}`,
    `M ${w + o - L} ${-o} L ${w + o} ${-o} L ${w + o} ${-o + L}`,
    `M ${w + o} ${h + o - L} L ${w + o} ${h + o} L ${w + o - L} ${h + o}`,
    `M ${-o + L} ${h + o} L ${-o} ${h + o} L ${-o} ${h + o - L}`,
  ];
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeOpacity={0.75}
          strokeWidth={1.5}
          strokeDasharray="1 1"
          strokeDashoffset={1 - draw}
        />
      ))}
    </svg>
  );
};
