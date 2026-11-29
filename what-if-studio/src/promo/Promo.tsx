import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/fonts';
import TL from './timeline.json';
import { Floaters3D, Heart3D } from '../cei/Three3D';

// Promo vertical 1080x1920, 60 s: voz en off + música + fotos + texto animado + 3D.
loadFont({ family: 'PromoInter', url: staticFile('fonts/Inter-Black.otf'), weight: '900' });
const FONT = "'PromoInter', 'Noto Color Emoji', sans-serif";
const FPS = 30;
const W = 1080;
const H = 1920;
const GOLD = '#ffc23a';
const RED = '#e3112f';
const GREEN = '#1d8a55';
const sec = (t: number) => Math.round(t * FPS);

type Scene = { from: number; to: number; photo: string; pos: string; kick: string; title: string };
const scenes = TL.scenes as Scene[];
const montage = TL.montage as { from: number; to: number; photo: string }[];

const Photo: React.FC<{ src: string; pos: string; dur: number; push?: boolean }> = ({ src, pos, dur, push = true }) => {
  const frame = useCurrentFrame();
  const s = push
    ? interpolate(frame, [0, dur], [1.12, 1.0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
    : interpolate(frame, [0, dur], [1.0, 1.1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <img src={staticFile(`promo/${src}`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${s})`, filter: 'contrast(1.1) saturate(1.45)' }} />
      <AbsoluteFill style={{ background: RED, mixBlendMode: 'color', opacity: 0.25 }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,0) 38%,rgba(0,0,0,.5) 62%,rgba(0,0,0,.8) 100%)' }} />
    </AbsoluteFill>
  );
};

const Words: React.FC<{ text: string; from: number; size: number; hl?: number[]; color?: string }> = ({ text, from, size, hl = [], color = '#fff' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -2, textShadow: '0 6px 26px rgba(0,0,0,.55)' }}>
      {words.map((w, i) => {
        const d = from + i * 4;
        const p = spring({ frame: frame - d, fps, config: { damping: 11, stiffness: 170 } });
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: size * 0.22, color: hl.includes(i) ? GOLD : color, opacity: frame >= d ? 1 : 0, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})` }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Chrome: React.FC<{ until: number }> = ({ until }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const prog = Math.min(1, frame / until);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 70, width: 320, height: 130, background: '#fff', borderRadius: 999, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,.25)', opacity: o }}>
        <img src={staticFile('promo/f10.jpg')} style={{ width: 320, height: 320, marginTop: -95, display: 'block', mixBlendMode: 'multiply' }} />
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 60, height: 12, borderRadius: 12, background: 'rgba(255,255,255,.3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${prog * 100}%`, background: GOLD, borderRadius: 12 }} />
      </div>
      {durationInFrames < 0 ? null : null}
    </>
  );
};

const SceneView: React.FC<{ sc: Scene; idx: number }> = ({ sc, idx }) => {
  const frame = useCurrentFrame();
  const dur = sec(sc.to) - sec(sc.from);
  const kickP = spring({ frame, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const hasFloat = idx === 1 || idx === 4;
  const wordsFrom = 10;
  const titleWords = sc.title.split(' ');
  return (
    <AbsoluteFill>
      <Photo src={sc.photo} pos={sc.pos} dur={dur} />
      {hasFloat && (
        <AbsoluteFill>
          <Floaters3D from={0} to={(sc.to - sc.from)} fps={FPS} density={0.7} />
        </AbsoluteFill>
      )}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1080 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, letterSpacing: 5, textTransform: 'uppercase', color: GOLD, opacity: kickP, transform: `translateX(${(1 - kickP) * -60}px)`, textShadow: '0 3px 12px rgba(0,0,0,.6)' }}>
          {sc.kick}
        </div>
        <div style={{ marginTop: 18 }}>
          <Words text={sc.title} from={wordsFrom} size={titleWords.length > 4 ? 84 : 102} hl={[titleWords.length - 1]} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const t of TL.flashes as number[]) {
    const f = frame - sec(t);
    if (f >= 0 && f < 5) o = Math.max(o, (1 - f / 5) * 0.6);
  }
  return o > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: o }} /> : null;
};

const MontageView: React.FC<{ photo: string }> = ({ photo }) => (
  <AbsoluteFill>
    <Photo src={photo} pos="50% 40%" dur={30} push={false} />
  </AbsoluteFill>
);

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => spring({ frame: frame - d, fps, config: { damping: 12, stiffness: 150 } });
  const u = frame / FPS;
  const pulse = 1 + 0.04 * Math.sin(u * 7);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, #ff4b5c 0%, rgba(255,75,92,0) 55%), linear-gradient(170deg,#c8102e 0%,#7d0819 100%)`, color: '#fff', fontFamily: FONT, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, height: 620 }}>
        <ThreeCanvas width={W} height={620} camera={{ fov: 40, position: [0, 0, 10] }} style={{ position: 'absolute', inset: 0 }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 6]} intensity={2.4} />
          <pointLight position={[-3, -2, 4]} intensity={18} color="#ffd9a0" />
          <Heart3D scale={1.9 * Math.min(1, p(0) * 1.2)} position={[0, 0, 0]} rot={[Math.sin(u) * 0.12, u * 1.1, 0]} />
        </ThreeCanvas>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 860, textAlign: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: -3, transform: `scale(${0.8 + 0.2 * p(6)})`, opacity: p(6) }}>
          ¡Súmate <span style={{ color: GOLD }}>hoy!</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: 46, marginTop: 34, lineHeight: 1.3, opacity: p(14) }}>
          Tu aporte transforma la vida de niños, jóvenes y madres
        </div>
        <div style={{ display: 'inline-block', marginTop: 50, background: GREEN, borderRadius: 999, padding: '26px 52px', fontWeight: 900, fontSize: 66, whiteSpace: 'nowrap', boxShadow: '0 16px 34px rgba(0,0,0,.35)', transform: `scale(${pulse * p(20)})` }}>
          💬 319 325 8780
        </div>
        <div style={{ fontWeight: 900, fontSize: 40, marginTop: 56, color: '#ffe9a6', opacity: p(30) }}>
          Juntos hagamos de esta una Navidad inolvidable
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, marginTop: 24, opacity: 0.9 * p(36) }}>
          Transformando Mi Realidad · Growing with Purpose
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Promo: React.FC = () => {
  const total = sec(TL.duration);
  const endFrom = sec((TL.endcard as { from: number }).from);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('promo/mix.wav')} volume={1} />
      {scenes.map((sc, i) => (
        <Sequence key={`s${i}`} from={sec(sc.from)} durationInFrames={sec(sc.to) - sec(sc.from)}>
          <SceneView sc={sc} idx={i} />
        </Sequence>
      ))}
      {montage.map((m, i) => (
        <Sequence key={`m${i}`} from={sec(m.from)} durationInFrames={sec(m.to) - sec(m.from)}>
          <MontageView photo={m.photo} />
        </Sequence>
      ))}
      <Sequence from={0} durationInFrames={endFrom}>
        <Chrome until={endFrom} />
      </Sequence>
      <Sequence from={endFrom} durationInFrames={total - endFrom}>
        <EndCard />
      </Sequence>
      <Flashes />
    </AbsoluteFill>
  );
};
