import React, { useMemo } from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import type { MapScene } from '../plan';
import { useSceneTime } from '../SceneShell';
import { themeAt } from '../atmosphere';
import { CINE, FONT, cine, rand } from '../theme';

// Layout 5: a map with a virtual camera. A world twice the size of the frame holds nodes, the path between them,
// cards with stills from the game and guide lines; the camera pans and zooms from node to node on the beat of the
// text. Times are absolute seconds, so when a later scene returns to the same map it finds it as it was left
// (revealed nodes stay revealed, drawn paths stay drawn).

const WW = 3840;
const WH = 2160;

type Node = {
  id: string;
  x: number;
  y: number;
  label: string;
  sub?: string;
  thumb?: string;
  /** Second at which the node appears. */
  at: number;
  /** Context-only node: faint, no card. */
  dim?: boolean;
  /** Diamond instead of a dot. */
  diamond?: boolean;
};
type Edge = { from: string; to: string; at: number };
type Key = { t: number; x: number; y: number; z: number; node?: string };
type MapDef = { nodes: Node[]; edges: Edge[]; keys: Key[] };

const at = (n: Node, z: number, t: number, extra: Partial<Key> = {}): Key => ({ t, x: n.x, y: n.y - 140, z, node: n.id, ...extra });

const MAPS: Record<MapScene['map'], MapDef> = (() => {
  // The intro's thesis: three losses on a line, the temple map between the second and the third.
  const hogar: Node = { id: 'hogar', x: 820, y: 1220, label: 'I · Hogar', sub: 'la primera pérdida', thumb: 'hogar', at: 40.8 };
  const tiempo: Node = { id: 'tiempo', x: 1640, y: 1060, label: 'II · Tiempo', sub: 'la segunda', thumb: 'tiempo', at: 42.5 };
  const mapa: Node = { id: 'mapa', x: 2330, y: 1260, label: 'El mapa de templos', sub: 'lo que Link no sabe decir', at: 51.0, diamond: true };
  const lugar: Node = { id: 'lugar', x: 3020, y: 1080, label: 'III · Lugar', sub: 'la tercera', thumb: 'lugar', at: 44.6 };
  const perdidas: MapDef = {
    nodes: [hogar, tiempo, mapa, lugar],
    edges: [
      { from: 'hogar', to: 'tiempo', at: 42.5 },
      { from: 'tiempo', to: 'mapa', at: 44.6 },
      { from: 'mapa', to: 'lugar', at: 44.9 },
    ],
    keys: [
      { t: 35.3, x: 1920, y: 1100, z: 0.52 },
      { t: 40.2, x: 1920, y: 1100, z: 0.56 },
      at(hogar, 0.9, 41.4),
      at(tiempo, 0.9, 43.0),
      at(lugar, 0.9, 45.4),
      at(lugar, 0.9, 49.6),
      at(mapa, 1.0, 51.6),
      at(mapa, 1.0, 53.6),
      { t: 56.0, x: 1920, y: 1100, z: 0.55 },
    ],
  };

  // The temple map: the temples that "say what Link cannot", on a falling and rising line. Fire and Spirit are context.
  const bosque: Node = { id: 'bosque', x: 640, y: 1180, label: 'Bosque', sub: 'volver atrás', thumb: 'bosque', at: 148.4 };
  const fuego: Node = { id: 'fuego', x: 1200, y: 760, label: 'Fuego', at: 149.0, dim: true };
  const agua: Node = { id: 'agua', x: 1760, y: 1330, label: 'Agua', sub: 'lo que no aceptas', thumb: 'agua', at: 149.6 };
  const pozo: Node = { id: 'pozo', x: 2420, y: 1560, label: 'Pozo', sub: 'crecer y volver', thumb: 'pozo', at: 150.2 };
  const sombras: Node = { id: 'sombras', x: 2960, y: 1060, label: 'Sombras', sub: 'lo que siempre estuvo', thumb: 'sombras', at: 150.8 };
  const espiritu: Node = { id: 'espiritu', x: 3500, y: 640, label: 'Espíritu', at: 151.4, dim: true };
  const templos: MapDef = {
    nodes: [bosque, fuego, agua, pozo, sombras, espiritu],
    edges: [
      { from: 'bosque', to: 'agua', at: 209.8 },
      { from: 'agua', to: 'pozo', at: 241.8 },
      { from: 'pozo', to: 'sombras', at: 244.6 },
    ],
    keys: [
      { t: 143.9, x: 1980, y: 1120, z: 0.44 },
      { t: 152.0, x: 1980, y: 1120, z: 0.5 },
      at(bosque, 0.95, 157.4),
      at(bosque, 0.95, 209.6),
      at(agua, 0.95, 211.6),
      at(agua, 0.95, 234.2),
      at(sombras, 0.9, 236.8),
      at(sombras, 0.9, 241.6),
      at(pozo, 0.95, 244.0),
      at(pozo, 0.95, 247.4),
      { t: 250.6, x: 1980, y: 1140, z: 0.47 },
    ],
  };
  return { perdidas, templos };
})();

/** Camera at second t: eased moves between consecutive keys, holds where two keys match. */
const cameraAt = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t <= b.t) {
      const p = CINE(interpolate(t, [a.t, b.t], [0, 1]));
      return { t, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: a.z + (b.z - a.z) * p, node: p > 0.5 ? b.node : a.node };
    }
  }
  return keys[keys.length - 1];
};

const edgePath = (a: Node, b: Node) => {
  const mx = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
};

export const TempleMap: React.FC<{ scene: MapScene }> = ({ scene }) => {
  const { abs } = useSceneTime(scene);
  const th = themeAt(abs);
  const def = MAPS[scene.map];
  const cam = cameraAt(def.keys, abs);
  const byId = useMemo(() => Object.fromEntries(def.nodes.map((n) => [n.id, n])), [def]);
  const stars = useMemo(
    () => Array.from({ length: 140 }, (_, i) => ({ x: rand(i * 3 + 1) * WW, y: rand(i * 3 + 2) * WH, r: 0.8 + rand(i * 3 + 3) * 2.2 })),
    [],
  );
  const tx = 960 - cam.x * cam.z;
  const ty = 540 - cam.y * cam.z;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.z})` }}>
        <svg width={WW} height={WH} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <radialGradient id={`glow-${scene.id}`}>
              <stop offset="0%" stopColor={th.accent} stopOpacity={0.55} />
              <stop offset="100%" stopColor={th.accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* Faint survey marks: concentric rings and a star field, the "paper" of the map. */}
          {[500, 900, 1300, 1700].map((r) => (
            <ellipse key={r} cx={WW / 2} cy={WH / 2} rx={r * 1.4} ry={r * 0.8} fill="none" stroke={th.accent} strokeOpacity={0.05} strokeWidth={2} />
          ))}
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#dfe6ff" opacity={0.12 + 0.1 * Math.sin(abs * 0.8 + i)} />
          ))}
          {/* Base route, faint, between every pair of consecutive nodes. */}
          {def.nodes.slice(1).map((n, i) => (
            <path
              key={n.id}
              d={edgePath(def.nodes[i], n)}
              fill="none"
              stroke="#e8ecf8"
              strokeOpacity={0.1 * cine(abs, n.at, n.at + 1)}
              strokeWidth={2}
              strokeDasharray="6 14"
            />
          ))}
          {/* The path Link actually takes, drawn with strokeDashoffset as the text reaches it. */}
          {def.edges.map((e) => {
            const k = cine(abs, e.at, e.at + 1.8);
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={edgePath(byId[e.from], byId[e.to])}
                pathLength={1}
                fill="none"
                stroke={th.accent}
                strokeOpacity={0.85}
                strokeWidth={4}
                strokeDasharray="1 1"
                strokeDashoffset={1 - k}
              />
            );
          })}
          {def.nodes.map((n) => {
            const k = cine(abs, n.at, n.at + 0.9);
            if (k <= 0) return null;
            const active = cam.node === n.id;
            const pulse = 0.75 + 0.25 * Math.sin(abs * 2.2);
            const r = n.dim ? 9 : 14;
            return (
              <g key={n.id} opacity={k * (n.dim ? 0.4 : 1)}>
                {active ? <circle cx={n.x} cy={n.y} r={150} fill={`url(#glow-${scene.id})`} opacity={pulse} /> : null}
                {n.diamond ? (
                  <rect x={n.x - r} y={n.y - r} width={r * 2} height={r * 2} transform={`rotate(45 ${n.x} ${n.y})`} fill={active ? th.accent : 'none'} stroke={th.accent} strokeWidth={3} />
                ) : (
                  <>
                    <circle cx={n.x} cy={n.y} r={r + 12} fill="none" stroke={th.accent} strokeOpacity={active ? 0.7 : 0.3} strokeWidth={2} />
                    <circle cx={n.x} cy={n.y} r={r} fill={active ? th.accent : '#0b1020'} stroke={th.accent} strokeWidth={3} />
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {def.nodes.map((n) => {
          const k = cine(abs, n.at, n.at + 0.9);
          if (k <= 0) return null;
          const active = cam.node === n.id;
          return (
            <React.Fragment key={n.id}>
              <div
                style={{
                  position: 'absolute',
                  left: n.x - 300,
                  top: n.y + 46,
                  width: 600,
                  textAlign: 'center',
                  opacity: k * (n.dim ? 0.4 : active ? 1 : 0.7),
                }}
              >
                <div style={{ fontFamily: FONT.label, fontWeight: 600, fontSize: 30, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#eef0f6' }}>
                  {n.label}
                </div>
                {n.sub ? (
                  <div style={{ marginTop: 10, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 40, color: th.accent }}>{n.sub}</div>
                ) : null}
              </div>
              {n.thumb && !n.dim ? <Card node={n} abs={abs} accent={th.accent} active={active} /> : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const CARD_W = 560;
const CARD_H = 224;

/** Still from the game above its node, joined by a guide line that draws down to the dot. */
const Card: React.FC<{ node: Node; abs: number; accent: string; active: boolean }> = ({ node, abs, accent, active }) => {
  const k = cine(abs, node.at + 0.3, node.at + 1.4);
  const line = cine(abs, node.at + 0.1, node.at + 1.0);
  const left = node.x - CARD_W / 2;
  const top = node.y - 90 - CARD_H - 60;
  return (
    <>
      <svg width={4} height={120} style={{ position: 'absolute', left: node.x - 2, top: node.y - 90 - 60, overflow: 'visible' }}>
        <line x1={2} y1={120 - 30} x2={2} y2={0} pathLength={1} stroke={accent} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="1 1" strokeDashoffset={1 - line} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: CARD_W,
          height: CARD_H,
          opacity: k * (active ? 1 : 0.55),
          transform: `translateY(${(1 - k) * 24}px) scale(${active ? 1.04 : 1})`,
          transformOrigin: '50% 100%',
        }}
      >
        <div style={{ position: 'absolute', inset: -60, background: 'radial-gradient(closest-side, rgba(0,0,0,0.7), rgba(0,0,0,0))' }} />
        <Img src={staticFile(`oot/thumbs/${node.thumb}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} />
        <div style={{ position: 'absolute', inset: 0, border: `2px solid ${accent}`, opacity: active ? 0.7 : 0.3, borderRadius: 4 }} />
      </div>
    </>
  );
};
