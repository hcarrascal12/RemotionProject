import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACTS, CHAPTER, MILESTONES, type Act } from './plan';
import { themeAt } from './atmosphere';
import { FONT, cine, lin } from './theme';

// The old fixed timeline bar, turned into the bridge between acts. For ~3.2 s it takes the whole screen: the camera
// pushes in on the timeline, a point of light travels with a soft trail from the previous milestone to the next,
// the chapter title arrives, and the camera dives into the milestone while the next scene shows through.
// "Volver al principio" sends the light backwards, to the start.

const LINE_X0 = 260;
const LINE_X1 = 1660;
const LINE_Y = 600;
const xAt = (u: number) => LINE_X0 + (LINE_X1 - LINE_X0) * u;

export const ChapterTransitions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  for (let i = 1; i < ACTS.length; i++) {
    const s = ACTS[i].s - CHAPTER.lead;
    if (t >= s && t < s + CHAPTER.duration) return <Chapter from={ACTS[i - 1]} to={ACTS[i]} t={t - s} abs={t} />;
  }
  return null;
};

const Chapter: React.FC<{ from: Act; to: Act; t: number; abs: number }> = ({ from, to, t, abs }) => {
  const D = CHAPTER.duration;
  const th = themeAt(abs);
  // Phases (seconds into the transition).
  const inK = cine(t, 0, 0.55); // overlay rises over the outgoing scene
  const travel = cine(t, 0.35, 1.75); // the light moves
  const titleK = cine(t, 0.8, 2.0);
  const dive = interpolate(t, [D - 0.95, D], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * x });
  const outK = lin(t, D - 0.7, D);

  const fromX = xAt(from.mark);
  const toX = xAt(to.mark);
  const dotX = fromX + (toX - fromX) * travel;
  // Trail: the last stretch behind the light, fading out once it arrives.
  const trailLen = Math.min(Math.abs(toX - fromX), 260) * (1 - cine(t, 1.75, 2.4));
  const trailDir = toX >= fromX ? -1 : 1;

  // Camera: starts pushed in on the departure point, settles wider, then dives into the arrival point.
  const settle = cine(t, 0, 1.2);
  const focusX = fromX + (toX - fromX) * travel;
  const zoom = 1.5 - 0.35 * settle + dive * 2.2;
  const camX = 960 - focusX * zoom;
  const camY = 540 - LINE_Y * zoom;

  return (
    <AbsoluteFill style={{ opacity: inK * (1 - outK) }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 55%, ${th.glow} 0%, ${th.base} 75%)` }} />
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${camX}px, ${camY}px) scale(${zoom})` }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id="trail" x1={trailDir < 0 ? '1' : '0'} y1="0" x2={trailDir < 0 ? '0' : '1'} y2="0">
              <stop offset="0%" stopColor={th.accent} stopOpacity={0.9} />
              <stop offset="100%" stopColor={th.accent} stopOpacity={0} />
            </linearGradient>
            <radialGradient id="dotglow">
              <stop offset="0%" stopColor="#fff6dc" stopOpacity={1} />
              <stop offset="30%" stopColor={th.accent} stopOpacity={0.6} />
              <stop offset="100%" stopColor={th.accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <line x1={LINE_X0} y1={LINE_Y} x2={LINE_X1} y2={LINE_Y} stroke="#f2efe6" strokeOpacity={0.22} strokeWidth={1.2} />
          {MILESTONES.map((m) => {
            const x = xAt(m.at);
            const reached = Math.abs(m.at - to.mark) < 0.001 && travel > 0.98;
            return (
              <g key={m.label}>
                <circle cx={x} cy={LINE_Y} r={7} fill={reached ? th.accent : '#0c0f14'} stroke={th.accent} strokeOpacity={reached ? 1 : 0.55} strokeWidth={1.4} />
                <text
                  x={x}
                  y={LINE_Y + 40}
                  textAnchor="middle"
                  fontFamily={FONT.label}
                  fontWeight={600}
                  fontSize={13}
                  letterSpacing="0.3em"
                  fill={reached ? th.accent : '#efece4'}
                  fillOpacity={reached ? 1 : 0.5}
                >
                  {m.label.toUpperCase()}
                </text>
                {m.sub ? (
                  <text x={x} y={LINE_Y + 64} textAnchor="middle" fontFamily={FONT.serif} fontStyle="italic" fontSize={17} fill={th.accent} fillOpacity={0.7}>
                    {m.sub}
                  </text>
                ) : null}
              </g>
            );
          })}
          {trailLen > 1 ? (
            <rect x={trailDir < 0 ? dotX - trailLen : dotX} y={LINE_Y - 1.5} width={trailLen} height={3} fill="url(#trail)" />
          ) : null}
          <circle cx={dotX} cy={LINE_Y} r={34} fill="url(#dotglow)" />
          <circle cx={dotX} cy={LINE_Y} r={4.5} fill="#fff8e6" />
        </svg>
      </AbsoluteFill>

      {/* Title: outside the camera group so it stays sharp and steady while the timeline moves. */}
      <AbsoluteFill style={{ alignItems: 'center', top: 330, opacity: titleK * (1 - dive) }}>
        {to.numeral && to.numeral !== '·' ? (
          <div style={{ fontFamily: FONT.serif, fontWeight: 500, fontSize: 34, letterSpacing: '0.3em', color: th.accent, marginBottom: 8 }}>
            {to.numeral}
          </div>
        ) : (
          <div style={{ width: 6, height: 6, borderRadius: 3, background: th.accent, marginBottom: 30 }} />
        )}
        <div
          style={{
            fontFamily: FONT.serif,
            fontWeight: 500,
            fontSize: 92,
            color: '#f5f0e5',
            letterSpacing: `${0.22 - 0.18 * titleK}em`,
            filter: titleK < 1 ? `blur(${(1 - titleK) * 8}px)` : undefined,
            transform: `translateY(${(1 - titleK) * 14}px)`,
          }}
        >
          {to.title}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
