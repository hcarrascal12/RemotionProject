import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/fonts';
import TL from './timeline.json';
import { Floaters3D, Heart3D, Star3D } from '../cei/Three3D';

// Promo vertical 1080x1920, 60 s. Gancho de apertura, voz en off, subtítulos karaoke por bloques,
// tarjetas explicativas entre escenas, transiciones, sacudidas, partículas, 3D y cierre.
loadFont({ family: 'PromoInter', url: staticFile('fonts/Inter-Black.otf'), weight: '900' });
const FONT = "'PromoInter', 'Noto Color Emoji', sans-serif";
const FPS = 30;
const W = 1080;
const H = 1920;
const GOLD = '#ffc23a';
const RED = '#e3112f';
const GREEN = '#1d8a55';
const NAVY = '#123f63';
const sec = (t: number) => Math.round(t * FPS);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Card = { at: number; title: string; cols?: number; items: string[][]; kind?: string; times?: number[] };
type Scene = { from: number; to: number; photo: string; pos: string; kick: string; title: string; card?: Card; float?: boolean };
const scenes = TL.scenes as Scene[];
const montage = TL.montage as { from: number; to: number; photo: string }[];
const LINES = TL.lines as string[];
const DURS = TL.durs as number[];
const VO = TL.vo as number[];
const HOOK_FRAMES = 118;

// ---------- fondo fotográfico con movimiento ----------
const Photo: React.FC<{ src: string; pos: string; dur: number; dir?: number; push?: boolean; blurIn?: boolean; dim?: number }> = ({ src, pos, dur, dir = 1, push = true, blurIn = true, dim = 1 }) => {
  const frame = useCurrentFrame();
  const z = push ? interpolate(frame, [0, dur], [1.16, 1.02], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 1.05;
  const x = interpolate(frame, [0, dur], [-16 * dir, 16 * dir], { extrapolateRight: 'clamp' });
  const bl = blurIn ? interpolate(frame, [0, 9], [16, 0], { extrapolateRight: 'clamp' }) : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <img src={staticFile(`promo/${src}`)} style={{ position: 'absolute', inset: -40, width: W + 80, height: H + 80, objectFit: 'cover', objectPosition: pos, transform: `translateX(${x}px) scale(${z})`, filter: `contrast(1.12) saturate(1.5) blur(${bl}px)` }} />
      <AbsoluteFill style={{ background: RED, mixBlendMode: 'color', opacity: 0.25 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)' }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg,rgba(0,0,0,${0.35 * dim}) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 45%,rgba(0,0,0,${0.55 * dim}) 70%,rgba(0,0,0,${0.85 * dim}) 100%)` }} />
    </AbsoluteFill>
  );
};

const LightSweep: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 24) return null;
  const x = interpolate(f, [0, 24], [-700, 1300]);
  return <div style={{ position: 'absolute', top: -300, bottom: -300, left: x, width: 300, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent)', transform: 'skewX(-16deg)', mixBlendMode: 'screen' }} />;
};

const Words: React.FC<{ text: string; from: number; size: number; hl?: number[]; color?: string; stagger?: number }> = ({ text, from, size, hl = [], color = '#fff', stagger = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, textShadow: '0 6px 26px rgba(0,0,0,.6)' }}>
      {words.map((w, i) => {
        const d = from + i * stagger;
        const p = spring({ frame: frame - d, fps, config: { damping: 10, stiffness: 220 } });
        const isHl = hl.includes(i);
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: size * 0.2, color: isHl ? GOLD : color, opacity: frame >= d ? 1 : 0, transform: `translateY(${(1 - p) * 70}px) scale(${1.25 - 0.25 * p}) rotate(${(1 - p) * -5}deg)`, transformOrigin: 'left bottom' }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- gancho de apertura: cada frase sale cuando la voz la dice ----------
// Voz: "¿Sabías que un pequeño gesto puede cambiar el día de un niño?" (0,4 s a 3,7 s)
type HookLine = { t: string; size: number; color: string; at: number };
const HOOK_PHRASES: { from: number; to: number; lines: HookLine[] }[] = [
  { from: 0.3, to: 1.95, lines: [
    { t: '¿SABÍAS QUE', size: 62, color: '#fff', at: 0.35 },
    { t: 'UN PEQUEÑO', size: 128, color: '#fff', at: 1.0 },
    { t: 'GESTO', size: 190, color: GOLD, at: 1.22 },
  ] },
  { from: 1.95, to: 2.65, lines: [
    { t: 'PUEDE', size: 120, color: '#fff', at: 1.95 },
    { t: 'CAMBIAR', size: 176, color: GOLD, at: 2.1 },
  ] },
  { from: 2.65, to: 4.0, lines: [
    { t: 'EL DÍA DE', size: 120, color: '#fff', at: 2.65 },
    { t: 'UN NIÑO', size: 200, color: GOLD, at: 2.85 },
  ] },
];
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const out = interpolate(frame, [HOOK_FRAMES - 6, HOOK_FRAMES], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let ph = 0;
  for (let i = 0; i < HOOK_PHRASES.length; i++) if (t >= HOOK_PHRASES[i].from) ph = i;
  const phrase = HOOK_PHRASES[ph];
  const bg = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const heartAt = sec(3.15);
  const hp = spring({ frame: frame - heartAt, fps, config: { damping: 9, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(8,8,20,.12) 0%, rgba(8,8,20,.6) 100%)`, opacity: bg }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, rgba(255,194,58,.28) 0%, rgba(255,194,58,0) 55%)', opacity: bg }} />
      <div style={{ position: 'absolute', left: 30, right: 30, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1, perspective: 1200 }}>
        {phrase.lines.map((ln, i) => {
          const f = frame - sec(ln.at);
          const p = spring({ frame: f, fps, config: { damping: 11, stiffness: 240 } });
          const bar = interpolate(f, [4, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
          const gold = ln.color === GOLD;
          return (
            <div key={`${ph}-${i}`} style={{ position: 'relative', display: 'inline-block', width: '100%', marginBottom: 6, opacity: f >= 0 ? 1 : 0, transform: `translateY(${(1 - p) * 70}px) scale(${1.35 - 0.35 * p}) rotateX(${(1 - p) * 55}deg)`, transformOrigin: '50% 100%' }}>
              <span style={{ position: 'relative', display: 'inline-block', fontSize: ln.size, color: ln.color, letterSpacing: ln.size > 100 ? -4 : 6, textShadow: '0 10px 40px rgba(0,0,0,.65)' }}>
                {gold && <span style={{ position: 'absolute', left: -14, right: -14, bottom: 6, height: ln.size * 0.2, background: 'rgba(227,17,47,.85)', borderRadius: 8, transform: `scaleX(${bar})`, transformOrigin: 'left center', zIndex: -1 }} />}
                {ln.t}
              </span>
            </div>
          );
        })}
      </div>
      {frame >= heartAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 120, height: 460 }}>
            <ThreeCanvas width={W} height={460} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
              <ambientLight intensity={1.1} />
              <directionalLight position={[3, 5, 6]} intensity={2.4} />
              <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
              <Heart3D scale={1.5 * hp} position={[0, 0, 0]} rot={[0, Math.sin((frame - heartAt) * 0.1) * 0.5, 0]} />
            </ThreeCanvas>
          </div>
          {Array.from({ length: 36 }).map((_, i) => {
            const age = (frame - heartAt) / fps;
            if (age < 0 || age > 1.1) return null;
            const ang = (i / 36) * Math.PI * 2 + (i % 3) * 0.3;
            const sp = 380 + ((i * 53) % 340);
            const x = W / 2 + Math.cos(ang) * sp * age;
            const y = 350 + Math.sin(ang) * sp * age * 0.8 + 380 * age * age;
            const cols = [GOLD, '#fff', RED, '#ff7a8a'];
            return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 16, height: 26, background: cols[i % 4], opacity: Math.max(0, 1 - age / 1.1), transform: `rotate(${age * (240 + i * 20)}deg)` }} />;
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- tarjeta explicativa que sigue lo que dice la voz ----------
const ExplainerCard: React.FC<{ card: Card; sceneStart: number }> = ({ card, sceneStart }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = sec(card.at);
  const enter = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
  const exit = interpolate(frame, [sec(card.at) + 0, sec(card.at) + 1], [1, 1], { extrapolateRight: 'clamp' });
  if (frame < at - 2) return null;
  const rowW = card.cols === 2 ? 400 : 820;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 360, opacity: exit, transform: `translateX(${(1 - enter) * 720}px)`, background: '#fff', borderRadius: 40, padding: '34px 38px 40px', boxShadow: '0 30px 70px rgba(0,0,0,.4)', fontFamily: FONT, color: NAVY, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: GOLD }} />
      <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: -1, marginTop: 8 }}>{card.title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 28 }}>
        {card.items.map(([ic, label], i) => {
          const d = sec(card.times ? card.times[i] : card.at + 0.27 + i * 0.3);
          const p = spring({ frame: frame - d, fps, config: { damping: 12, stiffness: 200 } });
          if (frame < d) return null;
          return (
            <div key={i} style={{ position: 'relative', width: rowW, display: 'flex', alignItems: 'center', gap: 18, background: '#fff6df', borderRadius: 26, padding: '16px 20px', opacity: frame >= d ? 1 : 0, transform: `translateX(${(1 - p) * (i % 2 ? 80 : -80)}px) scale(${0.9 + 0.1 * p})` }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 26, background: GOLD, opacity: interpolate(frame - d, [0, 16], [0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />
              <div style={{ width: 84, height: 84, borderRadius: 42, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, flexShrink: 0 }}>{ic}</div>
              <div style={{ fontWeight: 900, fontSize: card.cols === 2 ? 34 : 40, lineHeight: 1.1 }}>{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- subtítulos karaoke por bloques de 4 palabras ----------
const Karaoke: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let k = -1;
  for (let i = 0; i < LINES.length; i++) if (t >= VO[i] - 0.05 && t < VO[i] + DURS[i] + 0.3) k = i;
  if (k < 0 || k === 0) return null;
  const words = LINES[k].split(' ');
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const starts = words.map((w) => {
    const s = VO[k] + DURS[k] * (acc / total);
    acc += w.length + 1;
    return s;
  });
  // bloques de hasta 4 palabras
  const chunks: { from: number; to: number }[] = [];
  for (let i = 0; i < words.length; i += 4) chunks.push({ from: i, to: Math.min(words.length, i + 4) });
  let c = chunks.length - 1;
  for (let j = 0; j < chunks.length; j++) if (t >= starts[chunks[j].from] - 0.05) c = j;
  const ch = chunks[c];
  const chunkStartFrame = sec(starts[ch.from]);
  const enter = spring({ frame: frame - chunkStartFrame, fps, config: { damping: 14, stiffness: 220 } });
  const out = interpolate(t, [VO[k] + DURS[k], VO[k] + DURS[k] + 0.3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1380, display: 'flex', justifyContent: 'center', opacity: out }}>
      <div style={{ background: 'rgba(8,8,20,.7)', borderRadius: 34, padding: '24px 36px', maxWidth: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.22, color: '#fff', opacity: interpolate(frame - chunkStartFrame, [0, 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), boxShadow: '0 14px 40px rgba(0,0,0,.35)' }}>
        {words.slice(ch.from, ch.to).map((w, i) => {
          const wi = ch.from + i;
          const wf = sec(starts[wi]);
          const spoken = frame >= wf;
          const p = spring({ frame: frame - wf, fps, config: { damping: 12, stiffness: 260 } });
          const active = spoken && (wi === words.length - 1 || frame < sec(starts[wi + 1] ?? starts[wi] + 0.4));
          return (
            <span key={wi} style={{ display: 'inline-block', marginRight: 22, color: spoken ? GOLD : '#fff', opacity: spoken ? 1 : 0.6, textShadow: '0 3px 10px rgba(0,0,0,.5)' }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- partículas ----------
const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const items = Array.from({ length: 26 }, (_, i) => {
    const seed = (i * 7919) % 1000;
    const speed = 1.2 + (seed % 7) * 0.25;
    const y = H - ((frame * speed + seed * 3) % (H + 200)) + 100;
    const x = ((seed * 1.37) % W) + Math.sin(frame / 25 + i) * 30;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 14 + i));
    const size = 6 + (seed % 9);
    const col = i % 3 === 0 ? GOLD : '#fff';
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: col, opacity: 0.5, boxShadow: `0 0 ${size * 2}px ${col}` }} />;
  });
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{items}</AbsoluteFill>;
};

const Chrome: React.FC<{ until: number }> = ({ until }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const prog = Math.min(1, frame / until);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 70, width: 320, height: 130, background: '#fff', borderRadius: 999, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,.25)', opacity: o, transform: `scale(${0.8 + 0.2 * o})`, transformOrigin: 'left top' }}>
        <img src={staticFile('promo/f21.jpg')} style={{ width: 320, height: 320, marginTop: -95, display: 'block', mixBlendMode: 'multiply' }} />
      </div>
      <div style={{ position: 'absolute', right: 60, top: 98, background: 'rgba(200,16,46,.92)', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 30, padding: '14px 28px', borderRadius: 999, boxShadow: '0 8px 22px rgba(0,0,0,.3)', opacity: o }}>🎄 Navidad que Transforma</div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 60, height: 12, borderRadius: 12, background: 'rgba(255,255,255,.3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${prog * 100}%`, background: GOLD, borderRadius: 12 }} />
      </div>
    </>
  );
};

// ---------- tarjeta de flujo: tres pasos conectados con flechas que se dibujan ----------
const FlowCard: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = sec(card.at);
  const n = card.items.length;
  const head = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
  if (frame < at - 2) return null;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 420, background: '#fff', borderRadius: 40, padding: '40px 34px 46px', boxShadow: '0 30px 70px rgba(0,0,0,.4)', fontFamily: FONT, color: NAVY, opacity: head, transform: `translateY(${(1 - head) * 90}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: GOLD }} />
      <div style={{ fontWeight: 900, fontSize: 56, letterSpacing: -1, marginTop: 6, marginBottom: 34 }}>{card.title}</div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        {card.items.map(([ic, label], i) => {
          const d = sec(card.times ? card.times[i] : card.at + i * 1.3);
          const p = spring({ frame: frame - d, fps, config: { damping: 11, stiffness: 200 } });
          const last = i === n - 1;
          return (
            <React.Fragment key={i}>
              <div style={{ width: 230, textAlign: 'center', opacity: frame >= d ? 1 : 0, transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)` }}>
                <div style={{ width: 150, height: 150, borderRadius: 75, margin: '0 auto', background: last ? GREEN : GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, boxShadow: '0 14px 30px rgba(0,0,0,.2)' }}>{ic}</div>
                <div style={{ fontWeight: 900, fontSize: 34, marginTop: 18, lineHeight: 1.15 }}>{label}</div>
              </div>
              {!last && (
                <div style={{ width: 46, height: 10, borderRadius: 10, background: GOLD, transform: `scaleX(${interpolate(frame, [d + 20, d + 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})`, transformOrigin: 'left center', marginTop: 70, flexShrink: 0 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ---------- tarjeta de pasos: lista vertical con conectores que crecen ----------
const StepsCard: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = sec(card.at);
  const head = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 160 } });
  if (frame < at - 2) return null;
  const rowH = 150;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 380, background: '#fff', borderRadius: 40, padding: '40px 40px 36px', boxShadow: '0 30px 70px rgba(0,0,0,.4)', fontFamily: FONT, color: NAVY, opacity: head, transform: `translateY(${(1 - head) * 90}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: GOLD }} />
      <div style={{ fontWeight: 900, fontSize: 56, letterSpacing: -1, marginTop: 6, marginBottom: 22 }}>{card.title}</div>
      <div style={{ position: 'relative' }}>
        {card.items.map(([ic, label, sub], i) => {
          const d = sec(card.times ? card.times[i] : card.at + i * 1.25);
          const p = spring({ frame: frame - d, fps, config: { damping: 12, stiffness: 200 } });
          const last = i === card.items.length - 1;
          const seg = interpolate(frame, [d + 14, d + 30], [0, rowH - 104], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return (
            <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 26, height: rowH, opacity: frame >= d ? 1 : 0, transform: `translateX(${(1 - p) * -80}px)` }}>
              {!last && <div style={{ position: 'absolute', left: 48, top: (rowH - 104) / 2 + 104, width: 8, height: seg, background: GOLD, borderRadius: 8 }} />}
              <div style={{ width: 104, height: 104, borderRadius: 52, background: last ? GREEN : GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, flexShrink: 0, boxShadow: '0 10px 22px rgba(0,0,0,.2)', transform: `scale(${0.6 + 0.4 * p})` }}>{ic}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: sub ? 36 : 40, lineHeight: 1.12 }}>{label}</div>
                {sub && <div style={{ fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: GREEN, marginTop: 4, letterSpacing: -1 }}>{sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- barrido de color entre escenas (reemplaza el destello blanco) ----------
const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 18], [-1500, 1300], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -120, bottom: -120, left: x, width: 1300, transform: 'skewX(-12deg)', background: `linear-gradient(90deg, ${GOLD} 0px, ${GOLD} 36px, ${RED} 36px, #7d0819 100%)` }} />
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ sc: Scene; idx: number }> = ({ sc, idx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sec(sc.to) - sec(sc.from);
  const dir = idx % 2 ? -1 : 1;
  const off = idx === 0 ? HOOK_FRAMES : 0; // el título espera al gancho
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 130 } });
  const kickP = spring({ frame: frame - off - 2, fps, config: { damping: 14, stiffness: 160 } });
  const floats = !!sc.float;
  const titleWords = sc.title.split(' ');
  const cardOn = sc.card ? sec(sc.card.at) : Infinity;
  const titleOut = sc.card ? interpolate(frame, [cardOn, cardOn + 8], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${(1 - enter) * dir * 160}px)` }}>
        <Photo src={sc.photo} pos={sc.pos} dur={dur} dir={dir} dim={sc.card ? 1.25 : 1} />
      </AbsoluteFill>
      <LightSweep at={off} />
      {floats && (
        <AbsoluteFill>
          <Floaters3D from={0} to={sc.to - sc.from} fps={fps} density={0.7} />
        </AbsoluteFill>
      )}
      {sc.card && sc.card.kind === 'flow' && <FlowCard card={sc.card} />}
      {sc.card && sc.card.kind === 'steps' && <StepsCard card={sc.card} />}
      {sc.card && !sc.card.kind && <ExplainerCard card={sc.card} sceneStart={0} />}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1000, opacity: idx === 0 || sc.card ? 0 : 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ height: 6, width: 130 * kickP, background: GOLD, borderRadius: 6 }} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 5, textTransform: 'uppercase', color: GOLD, opacity: kickP, transform: `translateX(${(1 - kickP) * -60}px)`, textShadow: '0 3px 12px rgba(0,0,0,.6)' }}>
            {sc.kick}
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <Words text={sc.title} from={off + 8} size={titleWords.length > 4 ? 84 : 100} hl={[titleWords.length - 1]} />
        </div>
        <div style={{ height: 9, width: 300 * spring({ frame: frame - off - 22, fps, config: { damping: 16, stiffness: 120 } }), background: GOLD, borderRadius: 9, marginTop: 20, boxShadow: '0 4px 14px rgba(255,194,58,.5)' }} />
      </div>
    </AbsoluteFill>
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const t of TL.flashes as number[]) {
    const f = frame - sec(t);
    if (f >= 0 && f < 4) o = Math.max(o, (1 - f / 4) * 0.2);
  }
  return o > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: o }} /> : null;
};

const shakeAt = (frame: number) => {
  let x = 0;
  let y = 0;
  for (const t of TL.flashes as number[]) {
    const f = frame - sec(t);
    if (f >= 0 && f < 8) {
      const a = 3 * (1 - f / 8);
      x += Math.sin(f * 2.3) * a;
      y += Math.cos(f * 1.7) * a * 0.6;
    }
  }
  return { x, y };
};

const MontageView: React.FC<{ photo: string; idx: number }> = ({ photo, idx }) => {
  const frame = useCurrentFrame();
  const slam = interpolate(frame, [0, 6], [1.1, 1.0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `scale(${slam})` }}>
      <Photo src={photo} pos="50% 40%" dur={40} push={false} dir={idx % 2 ? -1 : 1} blurIn={false} />
    </AbsoluteFill>
  );
};

// Cierre: sin latidos. Entrada única con resortes y rayos suaves.
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => spring({ frame: frame - d, fps, config: { damping: 14, stiffness: 150 } });
  const u = frame / FPS;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(170deg,#c8102e 0%,#7d0819 100%)', color: '#fff', fontFamily: FONT, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 28%, rgba(255,120,130,.55) 0%, rgba(255,120,130,0) 55%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, height: 640 }}>
        <ThreeCanvas width={W} height={640} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 6]} intensity={2.4} />
          <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
          <Heart3D scale={2.7 * p(0)} position={[0, 0, 0]} rot={[Math.sin(u * 0.8) * 0.1, Math.sin(u * 1.1) * 0.55, 0]} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = u * 0.9 + (i / 6) * Math.PI * 2;
            return <Star3D key={i} scale={0.32 * p(10)} position={[Math.cos(a) * 2.3, Math.sin(a) * 0.9, Math.sin(a) * 1.2]} rot={[Math.sin(u * 1.7 + i) * 0.4, Math.sin(u * 2 + i) * 0.8, 0]} color="#ffd23f" />;
          })}
        </ThreeCanvas>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 860, textAlign: 'center' }}>
        <Words text="¡Súmate hoy!" from={6} size={150} hl={[1]} stagger={6} />
        <div style={{ fontWeight: 700, fontSize: 46, marginTop: 34, lineHeight: 1.3, opacity: p(18), transform: `translateY(${(1 - p(18)) * 30}px)` }}>
          Tu aporte transforma la vida de niños, jóvenes y madres
        </div>
        <div style={{ display: 'inline-block', marginTop: 50, background: GREEN, borderRadius: 999, padding: '26px 52px', fontWeight: 900, fontSize: 66, whiteSpace: 'nowrap', boxShadow: '0 16px 34px rgba(0,0,0,.35)', transform: `scale(${p(26)})`, opacity: p(26) }}>
          💬 319 325 8780
        </div>
        <div style={{ fontWeight: 900, fontSize: 40, marginTop: 56, color: '#ffe9a6', opacity: p(36), transform: `translateY(${(1 - p(36)) * 30}px)` }}>
          Juntos hagamos de esta una Navidad inolvidable
        </div>
        <div style={{ fontWeight: 700, fontSize: 38, marginTop: 24, opacity: 0.9 * p(42) }}>
          Transformando Mi Realidad · Growing with Purpose
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const total = sec(TL.duration);
  const endFrom = sec((TL.endcard as { from: number }).from);
  const sh = shakeAt(frame);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('promo/mix.wav')} volume={1} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {scenes.map((sc, i) => (
          <Sequence key={`s${i}`} from={sec(sc.from)} durationInFrames={sec(sc.to) - sec(sc.from)}>
            <SceneView sc={sc} idx={i} />
          </Sequence>
        ))}
        <Sequence from={0} durationInFrames={HOOK_FRAMES}>
          <Hook />
        </Sequence>
        {montage.map((m, i) => (
          <Sequence key={`m${i}`} from={sec(m.from)} durationInFrames={sec(m.to) - sec(m.from)}>
            <MontageView photo={m.photo} idx={i} />
          </Sequence>
        ))}
        {scenes.slice(1).map((sc, i) => (
          <Sequence key={`w${i}`} from={sec(sc.from) - 9} durationInFrames={19}>
            <Wipe />
          </Sequence>
        ))}
        <Particles />
        <Sequence from={0} durationInFrames={endFrom}>
          <Chrome until={endFrom} />
          <Karaoke />
        </Sequence>
      </AbsoluteFill>
      <Sequence from={endFrom} durationInFrames={total - endFrom}>
        <EndCard />
      </Sequence>
      <Flashes />
    </AbsoluteFill>
  );
};
