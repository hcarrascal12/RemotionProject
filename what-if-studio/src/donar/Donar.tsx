import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/fonts';
import TL from './timeline.json';
import { Gift3D, Heart3D, Star3D } from '../cei/Three3D';

// "Navidad que Transforma" - Fundación Transformando Mi Realidad. Video vertical 1080x1920 que explica QUÉ se necesita
// para donar: presentación de la campaña, lista (checklist) por grupos con ticks sincronizados con la voz y cómo donar.
// Sin efectos en bucle (nada late ni parpadea): cada elemento entra una vez y se queda.
loadFont({ family: 'DonarInter', url: staticFile('fonts/Inter-Black.otf'), weight: '900' });
const FONT = "'DonarInter', 'Noto Color Emoji', sans-serif";
const FPS = 30;
const W = 1080;
const GOLD = '#ffc23a';
const NAVY = '#123f63';
const GREEN = '#1d8a55';
const RED = '#e3112f';
const sec = (t: number) => Math.round(t * FPS);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Sc = any; // eslint-disable-line
const scenes = TL.scenes as Sc[];
const LINES = TL.lines as string[];
const DURS = TL.durs as number[];
const VO = TL.vo as number[];

const Appear: React.FC<{ at: number; from: number; style?: React.CSSProperties; dx?: number; dy?: number; children: React.ReactNode }> = ({ at, from, style, dx = 0, dy = 50, children }) => {
  const frame = useCurrentFrame();
  const f = frame - sec(at - from);
  if (f < 0) return null;
  const p = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 180 } });
  return <div style={{ ...style, opacity: Math.min(1, p * 1.8), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)` }}>{children}</div>;
};

const Shell: React.FC<{ bg: string; slide: boolean; children: React.ReactNode }> = ({ bg, slide, children }) => {
  const frame = useCurrentFrame();
  const e = slide ? interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 1;
  return (
    <AbsoluteFill style={{ background: bg, transform: `translateX(${(1 - e) * W}px)`, boxShadow: slide ? '-30px 0 60px rgba(0,0,0,.35)' : 'none', overflow: 'hidden' }}>
      {children}
    </AbsoluteFill>
  );
};

const PhotoCard: React.FC<{ src: string; pos: string; top: number; h: number; dur: number }> = ({ src, pos, top, h, dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur], [1.12, 1.0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', left: 60, top, width: 960, height: h, borderRadius: 44, overflow: 'hidden', border: '10px solid #fff', boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,.35)' }}>
      <img src={staticFile(`promo/${src}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter: 'saturate(1.25) contrast(1.06)' }} />
    </div>
  );
};

const Txt: React.FC<{ size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, color = '#fff', children, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -1, color, textShadow: '0 4px 18px rgba(0,0,0,.28)', ...style }}>{children}</div>
);

// ---------------------------------------------------------------- escenas de presentación
const TitleScene: React.FC<{ sc: Sc }> = ({ sc }) => {
  const frame = useCurrentFrame();
  const u = frame / FPS;
  const dur = sec(sc.to - sc.from);
  const gs = spring({ frame: frame - sec(sc.t_camp + 0.2), fps: FPS, config: { damping: 11, stiffness: 120 } });
  return (
    <Shell bg="linear-gradient(160deg,#d3122f 0%,#7d0819 100%)" slide={false}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 80% 20%, rgba(255,194,58,.35) 0%, rgba(255,194,58,0) 45%)' }} />
      <PhotoCard src={sc.photo} pos="50% 40%" top={230} h={520} dur={dur} />
      <div style={{ position: 'absolute', left: 500, top: 120, width: 600, height: 600 }}>
        <ThreeCanvas width={600} height={600} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 6]} intensity={2.4} />
          <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
          <Gift3D color="#c8102e" ribbon="#ffc23a" scale={2.7 * gs} position={[0.2, -0.2, 0]} rot={[0.3, 0.45 + Math.sin(u * 1.1) * 0.3, 0.05]} />
        </ThreeCanvas>
      </div>
      <Appear at={sc.t_camp} from={sc.from} dx={-80} dy={0} style={{ position: 'absolute', left: 60, top: 770 }}>
        <div style={{ display: 'inline-block', background: GOLD, color: '#7a1206', fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: 8, padding: '12px 36px', borderRadius: 999, boxShadow: '0 10px 24px rgba(0,0,0,.3)' }}>CAMPAÑA</div>
      </Appear>
      <Appear at={sc.t_nav} from={sc.from} style={{ position: 'absolute', left: 60, top: 850 }}>
        <Txt size={200} style={{ letterSpacing: -5 }}>Navidad</Txt>
      </Appear>
      <Appear at={sc.t_nav + 0.35} from={sc.from} style={{ position: 'absolute', left: 60, top: 1040 }}>
        <Txt size={118} color={GOLD} style={{ letterSpacing: -3 }}>que Transforma</Txt>
      </Appear>
      <Appear at={sc.t_fund} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 1200 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#ffe9a6', marginBottom: 14 }}>de la</div>
        <div style={{ display: 'inline-block', background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 900, fontSize: 44, padding: '20px 32px', borderRadius: 28, whiteSpace: 'nowrap', boxShadow: '0 14px 34px rgba(0,0,0,.3)' }}>Fundación Transformando Mi Realidad</div>
      </Appear>
    </Shell>
  );
};

const WhereScene: React.FC<{ sc: Sc }> = ({ sc }) => (
  <Shell bg="linear-gradient(170deg,#22b5e8 0%,#0e6fa8 100%)" slide>
    <PhotoCard src={sc.photo} pos="50% 45%" top={230} h={440} dur={sec(sc.to - sc.from)} />
    <Appear at={sc.t_lleve} from={sc.from} style={{ position: 'absolute', left: 60, top: 700 }}>
      <Txt size={44} color={GOLD} style={{ letterSpacing: 6, textTransform: 'uppercase' }}>Llevemos</Txt>
    </Appear>
    <Appear at={sc.t_aleg} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 760 }}>
      <Txt size={94}>alegría, amor</Txt>
      <Txt size={94}>y <span style={{ color: GOLD }}>esperanza</span></Txt>
    </Appear>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 990, background: '#fff', borderRadius: 40, padding: '30px 38px 34px', boxShadow: '0 24px 60px rgba(0,0,0,.35)', fontFamily: FONT, color: NAVY }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: GOLD }} />
      <div style={{ fontWeight: 800, fontSize: 34, color: '#5b6b7b', marginTop: 8 }}>a los niños de</div>
      <Appear at={sc.t_villa} from={sc.from} style={{}}>
        <div style={{ fontWeight: 900, fontSize: 90, lineHeight: 1.05, marginTop: 4 }}>📍 <span style={{ color: RED }}>Villa Caracas</span></div>
      </Appear>
      <Appear at={sc.t_otras} from={sc.from} style={{}}>
        <div style={{ fontWeight: 800, fontSize: 40, marginTop: 10 }}>y otras 3 comunidades vulnerables</div>
      </Appear>
      <Appear at={sc.t_malambo} from={sc.from} style={{}}>
        <div style={{ display: 'inline-block', marginTop: 16, background: GREEN, color: '#fff', fontWeight: 900, fontSize: 40, padding: '10px 30px', borderRadius: 999 }}>del municipio de Malambo</div>
      </Appear>
    </div>
  </Shell>
);

const HowScene: React.FC<{ sc: Sc }> = ({ sc }) => {
  const row = (at: number, ic: string, label: string, y: number, col: string) => (
    <Appear at={at} from={sc.from} dx={140} dy={0} style={{ position: 'absolute', left: 60, right: 60, top: y }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#fff', borderRadius: 34, padding: '20px 30px', boxShadow: '0 14px 34px rgba(0,0,0,.15)', fontFamily: FONT, color: NAVY, fontWeight: 900, fontSize: 50 }}>
        <div style={{ width: 104, height: 104, borderRadius: 52, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, flexShrink: 0 }}>{ic}</div>
        {label}
      </div>
    </Appear>
  );
  return (
    <Shell bg="linear-gradient(170deg,#fff7e6 0%,#ffe3ad 100%)" slide>
      <PhotoCard src={sc.photo} pos="50% 35%" top={215} h={340} dur={sec(sc.to - sc.from)} />
      <Appear at={sc.t_head} from={sc.from} dx={-100} dy={0} style={{ position: 'absolute', left: 60, top: 590 }}>
        <div style={{ display: 'inline-block', background: '#0f8f8f', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: '14px 40px', borderRadius: 999, boxShadow: '0 10px 24px rgba(0,0,0,.2)' }}>¿Cómo puedes ser parte?</div>
      </Appear>
      {row(sc.t_det, '🎁', 'Un detalle especial', 710, GOLD)}
      {row(sc.t_des, '🥪', 'Un delicioso desayuno', 860, '#9be3b4')}
      {row(sc.t_men, '💌', 'Un mensaje de amor', 1010, '#ffb3c6')}
      <Appear at={sc.t_esto} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 1190 }}>
        <div style={{ background: RED, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 54, textAlign: 'center', padding: '26px 20px', borderRadius: 34, boxShadow: '0 14px 34px rgba(0,0,0,.3)' }}>Esto es lo que necesitamos 👇</div>
      </Appear>
    </Shell>
  );
};

// ---------------------------------------------------------------- lista (checklist) por grupos
const STEPS = ['Regalos', 'Desayuno', 'Peinados', 'Uñas', 'Cortes'];
const Stepper: React.FC<{ n: number; color: string }> = ({ n, color }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top: 1660, display: 'flex', gap: 12 }}>
    {STEPS.map((s, i) => {
      const st = i + 1 < n ? 'done' : i + 1 === n ? 'now' : 'next';
      return (
        <div key={s} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 999, fontFamily: FONT, fontWeight: 900, fontSize: 23, background: st === 'now' ? GOLD : st === 'done' ? '#fff' : 'rgba(255,255,255,.22)', color: st === 'now' ? '#5a3a00' : st === 'done' ? color : 'rgba(255,255,255,.85)' }}>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: st === 'now' ? '#fff' : st === 'done' ? color : 'rgba(255,255,255,.3)', color: st === 'done' ? '#fff' : st === 'now' ? '#5a3a00' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{st === 'done' ? '✓' : i + 1}</div>
          {s}
        </div>
      );
    })}
  </div>
);

const CheckItem: React.FC<{ it: any[]; idx: number; color: string; from: number; rowH: number; span: boolean }> = ({ it, idx, color, from, rowH, span }) => {
  const frame = useCurrentFrame();
  const [ic, label, sub, t, extra] = it;
  const sub2 = extra || sub;
  const enter = spring({ frame: frame - 10 - idx * 3, fps: FPS, config: { damping: 15, stiffness: 170 } });
  const tf = frame - sec(t - from);
  const done = tf >= 0;
  const tp = spring({ frame: tf, fps: FPS, config: { damping: 10, stiffness: 260 } });
  const hl = done ? interpolate(tf, [0, 24], [0.9, 0], { extrapolateRight: 'clamp' }) : 0;
  return (
    <div style={{ position: 'relative', gridColumn: span ? 'span 2' : 'auto', height: rowH, background: '#fff', borderRadius: 28, overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontFamily: FONT, color: NAVY, boxShadow: '0 10px 24px rgba(0,0,0,.18)', opacity: Math.min(1, enter * 1.8), transform: `translateY(${(1 - enter) * 60}px)` }}>
      <div style={{ position: 'absolute', inset: 0, background: GOLD, opacity: hl }} />
      <div style={{ position: 'relative', width: 58, height: 58, borderRadius: 16, border: `5px solid ${done ? color : '#cfd6dd'}`, background: done ? color : '#fff', color: '#fff', fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `scale(${done ? 0.7 + 0.3 * tp : 1})` }}>{done ? '✓' : ''}</div>
      <div style={{ position: 'relative', fontSize: 50, flexShrink: 0 }}>{ic}</div>
      <div style={{ position: 'relative', minWidth: 0 }}>
        <div style={{ fontWeight: 900, fontSize: 36, lineHeight: 1.08 }}>{label}</div>
        {sub2 ? <div style={{ fontWeight: 700, fontSize: 22, color: '#5b6b7b', lineHeight: 1.15, marginTop: 3 }}>{sub2}</div> : null}
      </div>
    </div>
  );
};

const KitScene: React.FC<{ sc: Sc }> = ({ sc }) => {
  const frame = useCurrentFrame();
  const bad = interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Shell bg={`linear-gradient(175deg, ${sc.color} 0%, ${sc.dark} 100%)`} slide>
      <PhotoCard src={sc.photo} pos={sc.pos} top={215} h={440} dur={sec(sc.to - sc.from)} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 685, display: 'flex', alignItems: 'center', gap: 24, opacity: bad }}>
        <div style={{ width: 104, height: 104, borderRadius: 52, background: '#fff', color: sc.color, fontFamily: FONT, fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,.3)', flexShrink: 0 }}>{sc.n}</div>
        <div>
          <Txt size={68}>{sc.title}</Txt>
          <Txt size={32} style={{ fontWeight: 800, marginTop: 6, color: 'rgba(255,255,255,.92)' }}>{sc.sub}</Txt>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 830, display: 'grid', gridTemplateColumns: sc.cols === 2 ? '1fr 1fr' : '1fr', gap: 14 }}>
        {sc.items.map((it: any[], i: number) => (
          <CheckItem key={i} it={it} idx={i} color={sc.dark} from={sc.from} rowH={sc.rowH} span={sc.cols === 2 && (sc.span as number[]).includes(i)} />
        ))}
      </div>
      <Stepper n={sc.n} color={sc.dark} />
    </Shell>
  );
};

// ---------------------------------------------------------------- cierre: aporte + cómo donar
const SumScene: React.FC<{ sc: Sc }> = ({ sc }) => {
  const frame = useCurrentFrame();
  const u = frame / FPS;
  const icons = ['🎁', '🥪', '🎀', '💅', '💇'];
  const gs = spring({ frame: frame - 8, fps: FPS, config: { damping: 13, stiffness: 110 } });
  const lastLand = sc.t_peq + 0.5 * 4 + 0.55;
  const bounce = spring({ frame: frame - sec(lastLand - sc.from), fps: FPS, config: { damping: 8, stiffness: 160 } });
  const gscale = 3.4 * gs * (1 + 0.12 * (frame >= sec(lastLand - sc.from) ? bounce - (bounce > 1 ? 0 : 0) : 0) * 0 + 0.1 * clamp(bounce, 0, 1.2) * (frame >= sec(lastLand - sc.from) ? 1 : 0));
  return (
    <Shell bg="linear-gradient(170deg,#123f63 0%,#0b2a45 100%)" slide>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,194,58,.22) 0%, rgba(255,194,58,0) 55%)' }} />
      <Appear at={sc.t_don} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 240, textAlign: 'center' }}>
        <Txt size={60} color={GOLD} style={{ letterSpacing: 4, textTransform: 'uppercase' }}>Tu donación</Txt>
      </Appear>
      <Appear at={sc.t_peq} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center' }}>
        <Txt size={52}>por pequeña que parezca</Txt>
      </Appear>
      <Appear at={sc.t_gran} from={sc.from} style={{ position: 'absolute', left: 40, right: 40, top: 410, textAlign: 'center' }}>
        <Txt size={96}>hace una <span style={{ color: GOLD }}>gran diferencia</span></Txt>
      </Appear>
      <Appear at={sc.t_vida} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 640, textAlign: 'center' }}>
        <Txt size={52}>en la vida de un niño</Txt>
      </Appear>
      <div style={{ position: 'absolute', left: 0, top: 700, width: W, height: 640 }}>
        <ThreeCanvas width={W} height={640} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 6]} intensity={2.4} />
          <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
          <Gift3D color="#c8102e" ribbon="#ffc23a" scale={gscale} position={[0, -0.6, 0]} rot={[0.3, 0.4 + Math.sin(u * 1.1) * 0.3, 0.04]} />
          {[0, 1, 2, 3].map((i) => (
            <Star3D key={i} scale={0.34 * gs} position={[Math.cos(u * 0.8 + i * 1.6) * 2.6, 1.3 + Math.sin(u * 0.8 + i * 1.6) * 0.5, 0.8]} rot={[0.2, Math.sin(u * 1.2 + i) * 0.6, 0]} />
          ))}
        </ThreeCanvas>
      </div>
      {icons.map((ic, i) => {
        const start = sec(sc.t_peq - sc.from + i * 0.5);
        const d = clamp((frame - start) / 16, 0, 1);
        const e = Easing.inOut(Easing.cubic)(d);
        const x0 = 150 + i * 195;
        const y0 = 1340;
        const x = x0 + (W / 2 - x0) * e;
        const y = y0 + (1010 - y0) * e - Math.sin(e * Math.PI) * 90;
        if (frame < start - 20 || d >= 1) return frame < start - 20 ? (
          <div key={i} style={{ position: 'absolute', left: x0 - 55, top: y0 - 55, width: 110, height: 110, borderRadius: 55, background: 'rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, boxShadow: '0 10px 24px rgba(0,0,0,.3)', opacity: interpolate(frame, [6, 18], [0, 1], { extrapolateRight: 'clamp' }) }}>{ic}</div>
        ) : null;
        return <div key={i} style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: 55, background: 'rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, boxShadow: '0 10px 24px rgba(0,0,0,.3)', transform: `scale(${1 - 0.7 * e})`, opacity: 1 - 0.8 * e }}>{ic}</div>;
      })}
    </Shell>
  );
};

const CtaScene: React.FC<{ sc: Sc }> = ({ sc }) => {
  const frame = useCurrentFrame();
  const u = frame / FPS;
  const hs = spring({ frame: frame - sec(sc.t_juntos - sc.from), fps: FPS, config: { damping: 12, stiffness: 110 } });
  return (
    <Shell bg="linear-gradient(170deg,#1d8a55 0%,#0b4f30 100%)" slide>
      <PhotoCard src={sc.photo} pos="50% 35%" top={215} h={380} dur={sec(sc.to - sc.from)} />
      {frame >= sec(sc.t_juntos - sc.from) - 2 && (
        <div style={{ position: 'absolute', left: 520, top: 80, width: 560, height: 560 }}>
          <ThreeCanvas width={560} height={560} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
            <ambientLight intensity={1.1} />
            <directionalLight position={[3, 5, 6]} intensity={2.4} />
            <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
            <Heart3D scale={2.2 * hs} position={[0, 0, 0]} rot={[0.05, Math.sin(u * 1.2) * 0.5, 0]} />
          </ThreeCanvas>
        </div>
      )}
      <Appear at={sc.t_wa} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 630 }}>
        <div style={{ background: '#fff', borderRadius: 40, padding: '28px 36px 34px', boxShadow: '0 24px 60px rgba(0,0,0,.35)', fontFamily: FONT, color: NAVY, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: GOLD }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 8 }}>
            <div style={{ width: 96, height: 96, borderRadius: 48, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, flexShrink: 0 }}>💬</div>
            <div style={{ fontWeight: 900, fontSize: 48, lineHeight: 1.1 }}>Escríbenos al WhatsApp</div>
          </div>
          <Appear at={sc.t_num} from={sc.from} dy={30} style={{}}>
            <div style={{ fontWeight: 900, fontSize: 108, color: GREEN, letterSpacing: -2, marginTop: 14, whiteSpace: 'nowrap' }}>319 325 8780</div>
          </Appear>
        </div>
      </Appear>
      <Appear at={sc.t_cuenta} from={sc.from} dx={140} dy={0} style={{ position: 'absolute', left: 60, right: 60, top: 1010 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 34, padding: '22px 30px', boxShadow: '0 14px 34px rgba(0,0,0,.25)', fontFamily: FONT, color: NAVY, fontWeight: 900, fontSize: 44, lineHeight: 1.12 }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, flexShrink: 0 }}>🗣️</div>
          Cuéntanos con qué deseas apoyar
        </div>
      </Appear>
      <Appear at={sc.t_juntos} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 1190 }}>
        <div style={{ background: GOLD, color: '#5a3a00', fontFamily: FONT, fontWeight: 900, fontSize: 50, lineHeight: 1.12, textAlign: 'center', padding: '24px 28px', borderRadius: 34, boxShadow: '0 14px 34px rgba(0,0,0,.3)' }}>Juntos hagamos de esta una Navidad inolvidable</div>
      </Appear>
      <Appear at={sc.t_juntos + 0.4} from={sc.from} style={{ position: 'absolute', left: 60, right: 60, top: 1650, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,.16)', border: '2px solid rgba(255,255,255,.4)', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 36, padding: '14px 34px', borderRadius: 999 }}>Fundación Transformando Mi Realidad</div>
      </Appear>
    </Shell>
  );
};

// ---------------------------------------------------------------- subtítulos karaoke (caja fija, solo cambia el color)
const Karaoke: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let k = -1;
  for (let i = 0; i < LINES.length; i++) if (t >= VO[i] - 0.05 && t < VO[i] + DURS[i] + 0.25) k = i;
  if (k < 0) return null;
  const words = LINES[k].split(' ');
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const starts = words.map((w) => { const s = VO[k] + DURS[k] * (acc / total); acc += w.length + 1; return s; });
  const chunks: { from: number; to: number }[] = [];
  for (let i = 0; i < words.length; i += 4) chunks.push({ from: i, to: Math.min(words.length, i + 4) });
  let c = chunks.length - 1;
  for (let j = 0; j < chunks.length; j++) if (t >= starts[chunks[j].from] - 0.05) c = j;
  const ch = chunks[c];
  const out = interpolate(t, [VO[k] + DURS[k], VO[k] + DURS[k] + 0.25], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fin = clamp((frame - sec(starts[ch.from])) / 3, 0, 1);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 1440, display: 'flex', justifyContent: 'center', opacity: out * fin }}>
      <div style={{ background: 'rgba(8,8,20,.74)', borderRadius: 32, padding: '20px 34px', maxWidth: 980, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: 1.2, color: '#fff', boxShadow: '0 14px 40px rgba(0,0,0,.35)' }}>
        {words.slice(ch.from, ch.to).map((w, i) => {
          const wi = ch.from + i;
          const spoken = t >= starts[wi];
          return <span key={wi} style={{ display: 'inline-block', marginRight: 18, color: spoken ? GOLD : '#fff', opacity: spoken ? 1 : 0.6 }}>{w}</span>;
        })}
      </div>
    </div>
  );
};

const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const tagO = interpolate(frame, [sec(scenes[1].from), sec(scenes[1].from) + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const prog = clamp(frame / sec(TL.duration - 2), 0, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 70, width: 320, height: 130, background: '#fff', borderRadius: 999, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,.25)', opacity: o }}>
        <img src={staticFile('promo/f21.jpg')} style={{ width: 320, height: 320, marginTop: -95, display: 'block', mixBlendMode: 'multiply' }} />
      </div>
      <div style={{ position: 'absolute', right: 60, top: 98, background: 'rgba(200,16,46,.95)', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 30, padding: '14px 28px', borderRadius: 999, boxShadow: '0 8px 22px rgba(0,0,0,.3)', opacity: tagO }}>🎄 Navidad que Transforma</div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 56, height: 10, borderRadius: 10, background: 'rgba(255,255,255,.3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${prog * 100}%`, background: GOLD, borderRadius: 10 }} />
      </div>
    </>
  );
};

export const Donar: React.FC = () => {
  const total = sec(TL.duration);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('donar/mix.wav')} volume={1} />
      {scenes.map((sc, i) => {
        const dur = sec(sc.to) - sec(sc.from) + (i < scenes.length - 1 ? 16 : 0);
        return (
          <Sequence key={i} from={sec(sc.from)} durationInFrames={Math.min(dur, total - sec(sc.from))}>
            {sc.kind === 'title' && <TitleScene sc={sc} />}
            {sc.kind === 'where' && <WhereScene sc={sc} />}
            {sc.kind === 'how' && <HowScene sc={sc} />}
            {sc.kind === 'kit' && <KitScene sc={sc} />}
            {sc.kind === 'sum' && <SumScene sc={sc} />}
            {sc.kind === 'cta' && <CtaScene sc={sc} />}
          </Sequence>
        );
      })}
      <Chrome />
      <Karaoke />
    </AbsoluteFill>
  );
};
