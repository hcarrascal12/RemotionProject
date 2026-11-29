/**
 * Caso Nº 06 · Polybius — kit de escenarios 3D (CSS 3D: perspective + preserve-3d + translate3d/rotate).
 * Un «mundo» es un contenedor con perspectiva; la cámara es una transformación del mundo (<Camera>) con keyframes
 * anclados a timeline.json. Los objetos (<Obj>) viven en coordenadas del mundo (x→derecha, y→abajo, z→hacia el espectador,
 * origen en el centro de la pantalla). Escenarios: <CrtBody> (monitor), <BoardSurface>/<DeskSurface> (tablero y mesa),
 * <Polaroid3D>, <String3D>, <SplitFlap>, <FolderMemo>, <RetroBrowser> y <MagazineDrop>.
 * Identidad del canal: papel hueso, rojo #E3262F, cinta de rotuladora (Dymo), cinta a rayas, sellos.
 */
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { COL, H, HEAD, MONO, W, ci, rnd } from './theme';
import { enter } from './kit';

export const ELITE = 'P8 Elite';
loadFont({ family: ELITE, url: staticFile('fonts/special-elite.woff2') });

export const CLIPS = {
  sala: '01-sala-arcade-1981.mp4',
  crt: '02-cabinete-crt-brillando.mp4',
  vector: '03-pantalla-vector-parpadeo.mp4',
  negro: '04-hombres-de-negro-silueta.mp4',
  calle: '05-calle-noche-1981.mp4',
  redada: '06-redada-arcade.mp4',
  estatica: '07-pantalla-sin-senal.mp4',
  fila: '08-fila-cabinetes.mp4',
};
export const IMG = {
  cabinet: 'polybius08/cabinete-DocAtRS-CC-BY-SA-3.0.jpg',
  asteroids: 'polybius08/asteroids-Joho345-CC-BY-4.0.jpg',
  coinop: 'polybius08/coinop-wayback-2003-real.png',
  title: 'polybius08/coinop-titulo.jpeg',
};
export const IA = 'RECREACIÓN · IMAGEN GENERADA CON IA';

/* ------------------------------------------------------------------ */
/* Cámara                                                              */
/* ------------------------------------------------------------------ */
export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number };
export type Key = Pose & { f: number; e?: 'io' | 'out' | 'lin' };
export const pose = (p: Partial<Pose> = {}): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, ...p });
/** Keyframe: `p` es la transformación del MUNDO (para mirar un objeto en (nx,ny): x=-nx, y=-ny, z>0 acerca). */
export const K = (f: number, p: Partial<Pose> = {}, e: 'io' | 'out' | 'lin' = 'io'): Key => ({ f, e, ...pose(p) });
const EASE_FN = { io: (t: number) => t * t * (3 - 2 * t), out: (t: number) => 1 - Math.pow(1 - t, 3), lin: (t: number) => t };
export const poseAt = (keys: Key[], f: number): Pose => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = b.f === a.f ? 1 : (f - a.f) / (b.f - a.f);
      const k = EASE_FN[b.e ?? 'io'](t);
      const L = (u: number, v: number) => u + (v - u) * k;
      return { x: L(a.x, b.x), y: L(a.y, b.y), z: L(a.z, b.z), rx: L(a.rx, b.rx), ry: L(a.ry, b.ry), rz: L(a.rz, b.rz) };
    }
  }
  return keys[keys.length - 1];
};
/** Cámara con pose directa (el desenfoque de movimiento va en el contenedor de la perspectiva, no en el preserve-3d). */
export const CameraPose: React.FC<{ pose: Pose; blur?: number; persp?: number; children: React.ReactNode }> = ({ pose: p, blur = 0, persp = 1400, children }) => (
  <AbsoluteFill style={{ perspective: persp, perspectiveOrigin: '50% 46%', overflow: 'hidden', filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
    <div style={{ position: 'absolute', left: W / 2, top: H / 2, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg)` }}>{children}</div>
  </AbsoluteFill>
);
export const Camera: React.FC<{ keys: Key[]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame();
  const p = poseAt(keys, f);
  const q = poseAt(keys, f - 1);
  const sp = Math.hypot(p.x - q.x, p.y - q.y, (p.z - q.z) * 0.6) + (Math.abs(p.ry - q.ry) + Math.abs(p.rx - q.rx)) * 8;
  const blur = Math.min(12, Math.max(0, (sp - 16) * 0.12)); // solo en los barridos rápidos
  return <CameraPose pose={p} blur={blur}>{children}</CameraPose>;
};

/** Objeto en coordenadas del mundo (centrado en x,y,z). */
export const Obj: React.FC<{ x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; w: number; h: number; s?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, w, h, s = 1, style, children }) => (
  <div style={{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transformStyle: 'preserve-3d', transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`, ...style }}>{children}</div>
);

/* ------------------------------------------------------------------ */
/* Superficies: tablero de evidencias, mesa y sala                      */
/* ------------------------------------------------------------------ */
export const BoardSurface: React.FC = () => (
  <Obj w={3800} h={4600} z={-70} style={{ background: 'radial-gradient(ellipse 34% 26% at 50% 50%, rgba(255,226,170,0.12) 0%, rgba(0,0,0,0) 70%), radial-gradient(circle at 30px 30px, rgba(255,255,255,0.07) 2px, rgba(0,0,0,0) 3px) 0 0 / 60px 60px, linear-gradient(180deg, #121312, #0a0b0b)' }} />
);
export const DeskSurface: React.FC = () => (
  <Obj w={3800} h={4600} z={-20} style={{ background: 'radial-gradient(ellipse 30% 22% at 50% 50%, rgba(255,226,170,0.20) 0%, rgba(0,0,0,0) 72%), repeating-linear-gradient(92deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 22px), linear-gradient(180deg, #141210, #080807)' }} />
);
export const RoomGlow: React.FC<{ color?: string }> = ({ color = 'rgba(111,211,176,0.20)' }) => (
  <Obj w={3600} h={4200} z={-520} style={{ background: `radial-gradient(ellipse 28% 22% at 50% 44%, ${color} 0%, rgba(0,0,0,0) 70%), #050606` }} />
);

/* ------------------------------------------------------------------ */
/* Piezas de la identidad: cinta Dymo, cinta a rayas, alfiler           */
/* ------------------------------------------------------------------ */
export const Dymo: React.FC<{ text: string; size?: number; red?: boolean; style?: React.CSSProperties }> = ({ text, size = 30, red = false, style }) => (
  <div style={{ display: 'inline-block', padding: `${size * 0.16}px ${size * 0.34}px ${size * 0.12}px`, borderRadius: size * 0.1, background: red ? `linear-gradient(180deg, #F0434B 0%, ${COL.red} 45%, #B9151E 100%)` : 'linear-gradient(180deg, #2E2E2E 0%, #141414 50%, #050505 100%)', boxShadow: '0 10px 20px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -3px 0 rgba(0,0,0,0.35)', ...style }}>
    <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#F4F1EA', whiteSpace: 'nowrap', textShadow: '0 -2px 0 rgba(0,0,0,0.45), 0 2px 0 rgba(255,255,255,0.28)' }}>{text}</span>
  </div>
);
const STRIPE = 'repeating-linear-gradient(90deg, rgba(227,38,47,0.9) 0px, rgba(227,38,47,0.9) 18px, rgba(255,255,255,0.93) 18px, rgba(255,255,255,0.93) 36px)';
export const Pin: React.FC<{ x: number; y: number; z?: number }> = ({ x, y, z = 14 }) => (
  <Obj w={44} h={44} x={x} y={y} z={z}>
    <div style={{ width: 44, height: 44, borderRadius: 22, background: 'radial-gradient(circle at 35% 30%, #FF7A80 0%, #E3262F 45%, #7A0E14 100%)', boxShadow: '0 8px 14px rgba(0,0,0,0.55)' }} />
  </Obj>
);

export const Vid: React.FC<{ file: string; startFrom?: number; pos?: string; filter?: string; zoom?: number }> = ({ file, startFrom = 0, pos = '50% 50%', filter = 'contrast(1.08) saturate(0.95)', zoom = 1 }) => (
  <OffthreadVideo src={staticFile(`polybius08/clips/${file}`)} muted startFrom={startFrom} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter, transform: `scale(${zoom})` }} />
);
export const Pic: React.FC<{ src: string; pos?: string; fit?: 'cover' | 'contain'; pixel?: boolean; filter?: string }> = ({ src, pos = '50% 50%', fit = 'cover', pixel, filter = 'contrast(1.08) saturate(0.95)' }) => (
  <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: pos, imageRendering: pixel ? 'pixelated' : undefined, filter }} />
);

/* ------------------------------------------------------------------ */
/* Polaroid 3D: cae al tablero con profundidad; el medio va dentro      */
/* ------------------------------------------------------------------ */
export const Polaroid3D: React.FC<{ x: number; y: number; w?: number; h?: number; rz?: number; at: number; caption?: string; label?: string; redLabel?: boolean; pin?: boolean; children: React.ReactNode }> = ({ x, y, w = 440, h = 540, rz = 0, at, caption, label, redLabel = false, pin = true, children }) => {
  const f = useCurrentFrame();
  const k = enter(f, at, 230, 13);
  if (k <= 0.001) return null;
  return (
    <Obj w={w} h={h} x={x} y={y} z={(1 - k) * 520} rz={rz + (1 - k) * 9} style={{ opacity: Math.min(1, k * 2.2) }}>
      <div style={{ position: 'absolute', inset: 0, background: COL.card, padding: '18px 18px 0', boxSizing: 'border-box', boxShadow: '0 30px 56px rgba(30,20,10,0.42), inset 0 0 0 1px rgba(0,0,0,0.08)' }}>
        <div style={{ position: 'relative', width: '100%', height: h - 18 - 104, overflow: 'hidden', background: '#000' }}>{children}</div>
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 12, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 16, lineHeight: 1.3, letterSpacing: 1.5, color: COL.muted }}>{caption}</div>
      </div>
      <div style={{ position: 'absolute', left: -30, top: -16, width: 150, height: 40, background: STRIPE, transform: 'rotate(-26deg)', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }} />
      <div style={{ position: 'absolute', right: -30, top: -16, width: 150, height: 40, background: STRIPE, transform: 'rotate(24deg)', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }} />
      {label ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: -34, display: 'flex', justifyContent: 'center', transform: 'translateZ(8px) rotate(-1.5deg)' }}><Dymo text={label} size={label.length > 22 ? 26 : 32} red={redLabel} /></div> : null}
      {pin ? <div style={{ position: 'absolute', left: w / 2 - 20, top: -22, width: 40, height: 40, borderRadius: 20, background: 'radial-gradient(circle at 35% 30%, #FF7A80 0%, #E3262F 45%, #7A0E14 100%)', boxShadow: '0 8px 14px rgba(0,0,0,0.55)', transform: 'translateZ(6px)' }} /> : null}
    </Obj>
  );
};

/** Hilo rojo entre dos puntos del tablero (se dibuja). */
export const String3D: React.FC<{ a: [number, number]; b: [number, number]; at: number; dur?: number; z?: number }> = ({ a, b, at, dur = 12, z = 24 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ci(f, at, at + dur, 0, 1, (x) => x);
  const d = `M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 36} ${b[0]} ${b[1]}`;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.12;
  return (
    <div style={{ position: 'absolute', left: -1900, top: -2300, width: 3800, height: 4600, transform: `translateZ(${z}px)`, pointerEvents: 'none' }}>
      <svg width={3800} height={4600} viewBox="-1900 -2300 3800 4600" style={{ overflow: 'visible' }}>
        <path d={d} fill="none" stroke="rgba(30,20,10,0.35)" strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform="translate(6 12)" />
        <path d={d} fill="none" stroke={COL.red} strokeWidth={7} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Monitor CRT con volumen: bisel, cristal y cuatro caras laterales     */
/* ------------------------------------------------------------------ */
export const CrtBody: React.FC<{ plate?: string; x?: number; y?: number; z?: number; rx?: number; ry?: number; s?: number; ft?: number; children: React.ReactNode }> = ({ plate, x = 0, y = -120, z = 0, rx = 0, ry = 0, s = 1, ft, children }) => {
  const f0 = useCurrentFrame();
  const f = ft ?? f0; // ft: el cierre (cuenta atrás) pasa su propio tiempo para que el último frame sea idéntico al primero
  const BW = 900, BH = 1060, D = 240;
  const flick = 0.94 + 0.06 * Math.sin(f * 1.9) + (f % 29 === 0 ? 0.05 : 0);
  const face = 'linear-gradient(180deg, #1B1E1D 0%, #0A0C0B 100%)';
  return (
    <Obj w={BW} h={BH} x={x} y={y} z={z} rx={rx} ry={ry} s={s}>
      {/* caras laterales (dan paralaje cuando la cámara orbita) */}
      <div style={{ position: 'absolute', left: BW / 2 - D / 2, top: 0, width: D, height: BH, background: face, transform: `translate3d(${-BW / 2}px, 0, ${-D / 2}px) rotateY(90deg)` }} />
      <div style={{ position: 'absolute', left: BW / 2 - D / 2, top: 0, width: D, height: BH, background: face, transform: `translate3d(${BW / 2}px, 0, ${-D / 2}px) rotateY(90deg)` }} />
      <div style={{ position: 'absolute', left: 0, top: BH / 2 - D / 2, width: BW, height: D, background: '#0E100F', transform: `translate3d(0, ${-BH / 2}px, ${-D / 2}px) rotateX(90deg)` }} />
      <div style={{ position: 'absolute', left: 0, top: BH / 2 - D / 2, width: BW, height: D, background: '#050606', transform: `translate3d(0, ${BH / 2}px, ${-D / 2}px) rotateX(90deg)` }} />
      {/* bisel frontal */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 64, background: 'linear-gradient(150deg, #20231F 0%, #0B0D0C 60%, #151816 100%)', boxShadow: '0 60px 90px rgba(30,20,10,0.5), inset 0 2px 0 rgba(255,255,255,0.08), inset 0 -4px 0 rgba(0,0,0,0.6)' }}>
        <div style={{ position: 'absolute', left: 60, top: 56, width: BW - 120, height: BH - 56 - 150, borderRadius: '90px / 70px', overflow: 'hidden', background: '#020303', boxShadow: 'inset 0 0 110px rgba(0,0,0,0.9), 0 0 0 10px #060707' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: flick }}>{children}</div>
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 78% 74% at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.7) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 22%, rgba(255,255,255,0) 40%)' }} />
        </div>
        {plate ? (
          <div style={{ position: 'absolute', left: 90, right: 90, bottom: 40, height: 64, borderRadius: 8, background: 'linear-gradient(180deg, #2A2D2B, #151716)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 6px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 19, letterSpacing: 2.5, color: '#B9C4BE', textAlign: 'center', lineHeight: 1.2, padding: '0 18px' }}>{plate}</div>
        ) : null}
      </div>
    </Obj>
  );
};
/** Texto diegético en la pantalla (OSD verde). */
export const Osd: React.FC<{ children: React.ReactNode; top?: number | string; left?: number | string; right?: number | string; bottom?: number | string; red?: boolean; size?: number }> = ({ children, top, left, right, bottom, red = false, size = 26 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', top, left, right, bottom, fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: 3, color: red ? '#FF5A62' : '#7CF0C4', textShadow: `0 0 14px ${red ? 'rgba(227,38,47,0.9)' : 'rgba(111,211,176,0.8)'}`, opacity: 0.8 + 0.2 * Math.sin(f / 4) }}>{children}</div>;
};

/** Terminal que se escribe sola dentro de la pantalla. */
export const TermContent: React.FC<{ lines: string[]; speed?: number }> = ({ lines, speed = 1.6 }) => {
  const f = useCurrentFrame();
  let left = Math.max(0, Math.floor((f - 4) * speed));
  return (
    <AbsoluteFill style={{ background: '#030706', padding: '70px 54px', boxSizing: 'border-box', fontFamily: MONO, fontWeight: 800, fontSize: 40, lineHeight: 1.55, color: '#7CF0C4' }}>
      {lines.map((ln, i) => {
        const show = Math.max(0, Math.min(ln.length, left));
        left -= ln.length + 3;
        const bad = ln.startsWith('0 ');
        return (
          <div key={i} style={{ color: bad ? '#FF5A62' : '#7CF0C4', fontSize: bad ? 74 : 40, minHeight: 62, marginTop: bad ? 10 : 0, textShadow: bad ? '0 0 20px rgba(227,38,47,0.8)' : '0 0 12px rgba(111,211,176,0.7)' }}>
            {show > 0 ? ln.slice(0, show) : ''}
            {show > 0 && show < ln.length && Math.floor(f / 4) % 2 === 0 ? '▌' : ''}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Tabla de récords de un arcade (ilustrativa: las iniciales son de ejemplo). */
export const HighScores: React.FC = () => {
  const rows: [string, string, string][] = [['1ST', 'AAA', '048200'], ['2ND', 'KRT', '031750'], ['3RD', 'MJO', '027400'], ['4TH', 'ZED', '019900'], ['5TH', 'LRB', '012300']];
  return (
    <AbsoluteFill style={{ background: '#020403', fontFamily: MONO, fontWeight: 800, color: '#7CF0C4', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70, boxSizing: 'border-box' }}>
      <div style={{ fontSize: 56, letterSpacing: 8, color: '#FF5A62', textShadow: '0 0 24px rgba(227,38,47,0.9)' }}>HIGH SCORES</div>
      <div style={{ marginTop: 50, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {rows.map(([r, i, s], k) => (
          <div key={r} style={{ display: 'flex', gap: 44, fontSize: 52, letterSpacing: 6, color: k === 0 ? '#FFFFFF' : '#7CF0C4', textShadow: '0 0 14px rgba(111,211,176,0.8)' }}>
            <span>{r}</span><span style={{ color: '#FF5A62' }}>{i}</span><span>{s}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 56, fontSize: 24, letterSpacing: 4, opacity: 0.75 }}>ILUSTRACIÓN · INICIALES DE EJEMPLO</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Marcador de vuelta de páginas (split-flap): 2026 → 1981              */
/* ------------------------------------------------------------------ */
const SEQ = [[2, 1], [0, 9], [2, 1, 0, 9, 8], [6, 5, 4, 3, 2, 1]];
const FlapDigit: React.FC<{ cur: number; prev: number; p: number }> = ({ cur, prev, p }) => {
  const half = (d: number, top: boolean): React.CSSProperties => ({ position: 'absolute', left: 0, right: 0, top: top ? 0 : '-100%', height: '200%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: 190, color: '#F4F1EA' });
  return (
    <div style={{ position: 'relative', width: 132, height: 210, perspective: 600 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '50%', overflow: 'hidden', background: '#101010', borderRadius: '12px 12px 0 0' }}><div style={half(cur, true)}>{cur}</div></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%', overflow: 'hidden', background: '#0B0B0B', borderRadius: '0 0 12px 12px' }}><div style={half(p < 0.5 ? prev : cur, false)}>{p < 0.5 ? prev : cur}</div></div>
      {p < 1 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '50%', overflow: 'hidden', background: '#151515', borderRadius: '12px 12px 0 0', transformOrigin: 'bottom', transform: `rotateX(${-90 * p}deg)` }}><div style={half(prev, true)}>{prev}</div></div> : null}
      <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 4, marginTop: -2, background: '#000' }} />
    </div>
  );
};
export const SplitFlap: React.FC<{ x: number; y: number; at: number; z?: number }> = ({ x, y, at, z = 20 }) => {
  const f = useCurrentFrame();
  const k = enter(f, at - 6, 240, 14);
  if (k <= 0.001) return null;
  return (
    <Obj w={640} h={250} x={x} y={y} z={z + (1 - k) * 300} style={{ opacity: Math.min(1, k * 2) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 24, background: '#060606', boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 0 0 4px #1d1d1d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        {SEQ.map((seq, i) => {
          const steps = seq.length - 1;
          const start = at + i * 4;
          const n = Math.max(0, Math.min(steps, Math.floor((f - start) / 4)));
          const p = n === 0 || n >= steps && f - (start + 4 * n) >= 3 ? 1 : Math.min(1, (f - (start + 4 * n)) / 3);
          return <FlapDigit key={i} cur={seq[n]} prev={seq[Math.max(0, n - 1)]} p={p} />;
        })}
      </div>
    </Obj>
  );
};

/* ------------------------------------------------------------------ */
/* Contador «+10 DÍAS» (placa negra con cifras rojas)                   */
/* ------------------------------------------------------------------ */
export const CounterPlate: React.FC<{ x: number; y: number; at: number; label: string; to: number; prefix?: string; suffix?: string; dur?: number }> = ({ x, y, at, label, to, prefix = '+', suffix = ' DÍAS', dur = 24 }) => {
  const f = useCurrentFrame();
  const k = enter(f, at, 230, 13);
  if (k <= 0.001) return null;
  const v = Math.round(ci(f, at + 4, at + 4 + dur, 0, to));
  return (
    <Obj w={480} h={230} x={x} y={y} z={(1 - k) * 480} rz={-2 + (1 - k) * 8} style={{ opacity: Math.min(1, k * 2.2) }}>
      <div style={{ position: 'absolute', inset: 0, background: '#0A0A0A', boxShadow: '0 30px 56px rgba(30,20,10,0.5), inset 0 0 0 5px #222, inset 0 0 0 7px #000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 92, lineHeight: 1, whiteSpace: 'nowrap', color: COL.red, textShadow: '0 0 28px rgba(227,38,47,0.7)', letterSpacing: '-0.02em' }}>{prefix}{v}{suffix}</div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontWeight: 800, fontSize: 19, letterSpacing: 3, color: '#B8B2A6' }}>{label}</div>
      </div>
      <div style={{ position: 'absolute', left: -26, top: -14, width: 130, height: 36, background: STRIPE, transform: 'rotate(-24deg)' }} />
      <div style={{ position: 'absolute', right: -26, bottom: -14, width: 130, height: 36, background: STRIPE, transform: 'rotate(-24deg)' }} />
    </Obj>
  );
};

/* ------------------------------------------------------------------ */
/* Expediente: carpeta que se abre y hoja con la cita que se escribe     */
/* ------------------------------------------------------------------ */
const QA = ['ALMOST CERTAINLY', 'INVENTED …', 'TO PROMOTE HIS WEBSITE'];
export const FolderMemo: React.FC = () => {
  const f = useCurrentFrame();
  const open = ci(f, 2, 18, 0, 1, (x) => 1 - Math.pow(1 - x, 3));
  let left = Math.max(0, Math.floor((f - 14) * 1.6));
  const hl = ci(f, 50, 66, 0, 1);
  return (
    <>
      <Obj w={860} h={1120} y={40} z={0} style={{ background: '#161616', boxShadow: '0 40px 80px rgba(30,20,10,0.55)' }}>
        <div style={{ position: 'absolute', left: 80, top: -52, width: 360, height: 62, background: '#161616', borderRadius: '14px 14px 0 0' }} />
      </Obj>
      <Obj w={760} h={980} y={30} z={6} rz={-1.2} style={{ background: '#F6F2E9', boxShadow: '0 8px 20px rgba(30,20,10,0.35)', padding: '60px 54px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: ELITE, fontSize: 26, letterSpacing: 4, color: COL.muted }}>INVERSE · 31 OCT 2020</div>
        <div style={{ marginTop: 12, height: 4, background: COL.ink }} />
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 170, lineHeight: 0.7, color: COL.red, marginTop: 40 }}>“</div>
        <div style={{ fontFamily: ELITE, fontSize: 64, lineHeight: 1.18, color: COL.ink, marginTop: 8 }}>
          {QA.map((ln, i) => {
            const before = QA.slice(0, i).reduce((a, s) => a + s.length + 2, 0);
            const show = Math.max(0, Math.min(ln.length, left - before));
            const key = i === 2;
            return (
              <div key={i} style={{ position: 'relative', minHeight: 76 }}>
                {key ? <div style={{ position: 'absolute', left: -8, top: 14, height: 52, width: `${hl * 102}%`, background: 'rgba(255,214,0,0.8)', mixBlendMode: 'multiply' }} /> : null}
                <span style={{ position: 'relative', color: i === 1 ? COL.red : COL.ink }}>{ln.slice(0, show)}</span>
              </div>
            );
          })}
        </div>
      </Obj>
      {/* tapa que se abre (bisagra arriba) */}
      <Obj w={860} h={1120} y={40} z={10} rx={-128 * open} style={{ transformOrigin: '50% 0%', background: 'linear-gradient(180deg, #2B2B2B, #151515)', boxShadow: '0 30px 60px rgba(30,20,10,0.5)', backfaceVisibility: 'visible' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center' }}><Dymo text="CASO Nº 06" size={64} red /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: '#D9D5CD' }}>CASOS REALES · NO PRESIONES</div>
      </Obj>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Navegador retro con la copia real de Wayback (abr-2003)              */
/* ------------------------------------------------------------------ */
const CAPK = 1920 / 869;
export const RetroBrowser: React.FC<{ cx: number; cy: number; fy?: number; z0: number; z1: number; len: number; ring: { rx: number; ry: number; at: number } }> = ({ cx, cy, fy = 0.42, z0, z1, len, ring }) => {
  const f = useCurrentFrame();
  const WW = 940, CH = 780;
  const zoom = ci(f, 0, len, z0, z1, (x) => x);
  const K0 = (CH / 869) * zoom;
  const left = WW / 2 - cx * K0;
  const top = CH * fy - cy * K0;
  const p = ci(f, ring.at, ring.at + 12, 0, 1, (x) => x);
  const rr = ring.rx;
  const pr = Math.PI * 2 * 1.1;
  const len2 = (3.0 * (ring.rx + ring.ry)) * 1.2;
  void rr; void pr;
  return (
    <Obj w={WW} h={CH + 118} y={-60} ry={-9 + 5 * ci(f, 0, len, 0, 1)} rx={4} style={{ background: '#C9C9C9', boxShadow: '0 50px 90px rgba(30,20,10,0.55), inset 0 0 0 4px #E8E8E8, inset -4px -4px 0 4px #7A7A7A' }}>
      <div style={{ position: 'absolute', left: 6, right: 6, top: 6, height: 50, background: 'linear-gradient(90deg, #0F0F0F, #2B2B2B)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', fontFamily: MONO, fontWeight: 800, fontSize: 21, letterSpacing: 2, color: '#F4F1EA' }}>
        <span>coinop.org · Polybius — Wayback Machine</span>
        <span style={{ background: COL.red, width: 30, height: 30, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>×</span>
      </div>
      <div style={{ position: 'absolute', left: 6, right: 6, top: 60, height: 52, background: '#D4D4D4', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: MONO, fontWeight: 800, fontSize: 17, color: '#222' }}>
        <div style={{ flex: 1, background: '#fff', border: '3px inset #999', padding: '6px 12px', whiteSpace: 'nowrap', overflow: 'hidden' }}>web.archive.org/web/20030429175240/http://coinop.org:80/g.aspx/103223/Polybius.html</div>
      </div>
      <div style={{ position: 'absolute', left: 14, top: 118, width: WW - 28, height: CH - 14, overflow: 'hidden', background: '#fff', boxShadow: 'inset 0 0 0 3px #888' }}>
        <Img src={staticFile(IMG.coinop)} style={{ position: 'absolute', left, top, width: 1920 * K0 / 1, height: 869 * K0, maxWidth: 'none' }} />
        <svg width={WW - 28} height={CH - 14} style={{ position: 'absolute', inset: 0 }}>
          <ellipse cx={(WW - 28) / 2} cy={CH * fy} rx={ring.rx} ry={ring.ry} fill="none" stroke={COL.red} strokeWidth={11} strokeLinecap="round" strokeDasharray={len2} strokeDashoffset={len2 * (1 - p)} />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 6, right: 6, bottom: 6, height: 30, background: '#B8B8B8', fontFamily: MONO, fontWeight: 800, fontSize: 15, letterSpacing: 2, color: '#333', display: 'flex', alignItems: 'center', padding: '0 14px' }}>COPIA ARCHIVADA · ABR 2003 · WAYBACK MACHINE</div>
    </Obj>
  );
};

/* ------------------------------------------------------------------ */
/* Portadas que caen sobre la mesa y reciben el sello «SIN MENCIÓN»      */
/* ------------------------------------------------------------------ */
export const MagazineDrop: React.FC<{ len: number }> = () => {
  const f = useCurrentFrame();
  const cols = 4, rows = 2, cw = 210, ch = 290, gx = 36, gy = 40;
  return (
    <>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = (c - (cols - 1) / 2) * (cw + gx);
        const y = (r - 0.5) * (ch + gy) - 60;
        const k = enter(f, i, 300, 11);
        if (k <= 0.001) return null;
        const stamped = f > i + 6;
        return (
          <Obj key={i} w={cw} h={ch} x={x} y={y} z={(1 - k) * 700} rx={(1 - k) * 70} rz={(rnd(i + 3) - 0.5) * 9} style={{ background: COL.card, boxShadow: '0 20px 34px rgba(30,20,10,0.45), inset 0 0 0 1px rgba(0,0,0,0.1)', opacity: Math.min(1, k * 2) }}>
            <div style={{ position: 'absolute', left: 14, top: 14, right: 14, height: 26, background: COL.ink, opacity: 0.85 }} />
            <div style={{ position: 'absolute', left: 14, top: 56, width: 100, height: 120, background: COL.paper2 }} />
            <div style={{ position: 'absolute', left: 128, top: 56, right: 14, height: 14, background: COL.paper2 }} />
            <div style={{ position: 'absolute', left: 128, top: 82, right: 14, height: 14, background: COL.paper2 }} />
            {stamped ? <div style={{ position: 'absolute', left: -8, right: -8, top: 110, textAlign: 'center', transform: `rotate(-14deg) scale(${1 + 0.4 * Math.max(0, 1 - (f - 7 - i) / 3)})`, fontFamily: HEAD, fontWeight: 900, fontSize: 40, color: COL.red, border: `6px solid ${COL.red}`, background: 'rgba(255,255,255,0.78)', padding: '2px 4px' }}>SIN MENCIÓN</div> : null}
          </Obj>
        );
      })}
      <Obj w={760} h={100} y={560} z={4} rz={-1} style={{ background: COL.card, boxShadow: '0 12px 24px rgba(30,20,10,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 21, letterSpacing: 2.5, color: COL.ink, textAlign: 'center', lineHeight: 1.25 }}>
        ELECTRONIC GAMES 1981–84 · SKEPTOID<br />ILUSTRACIÓN · PORTADAS DE EJEMPLO
      </Obj>
    </>
  );
};

export { COL, H, W };
