import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../growing/theme';

// Comercial de matrículas 2027 del Centro de Educación Integral (Fundación Transformando mi Realidad).
// La imagen 3D sale de blender/cei; aquí van los textos, el cierre y el audio.
export const MATRICULAS_FPS = 24;
export const MATRICULAS_FRAMES = 720;

const SHOT = { A: 0, B: 132, C: 250, D: 372, E: 454, F: 581 } as const;
const WHATSAPP = '319 325 8780';
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Rise: React.FC<{ at: number; out?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, dy = 34, style, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 20], [0, 1], { ...clamp, easing: OUT });
  const o = out === undefined ? 1 : interpolate(f, [out, out + 9], [1, 0], clamp);
  return <div style={{ ...style, opacity: p * o, transform: `translateY(${(1 - p) * dy}px)` }}>{children}</div>;
};

/** Degradado navy que sostiene el texto sin tapar la escena. */
const Shade: React.FC<{ from: 'top' | 'bottom'; strength: number; size: number; at?: number; out?: number }> = ({ from, strength, size, at = 0, out }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 18], [0, 1], clamp) * (out === undefined ? 1 : interpolate(f, [out, out + 9], [1, 0], clamp));
  const dir = from === 'top' ? 'to bottom' : 'to top';
  return <AbsoluteFill style={{ opacity: o, background: `linear-gradient(${dir}, rgba(15,31,61,${strength}) 0%, rgba(15,31,61,${strength * 0.7}) ${size * 0.45}%, rgba(15,31,61,${strength * 0.22}) ${size * 0.78}%, rgba(15,31,61,0) ${size}%)` }} />;
};

const Super: React.FC<{ lines: string[]; at: number; out: number }> = ({ lines, at, out }) => (
  <>
    <Shade from="bottom" strength={0.66} size={54} at={at - 6} out={out} />
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 372, fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 74, lineHeight: 1.12, letterSpacing: -1.8, color: '#fff', textShadow: '0 2px 22px rgba(10,22,46,.6)' }}>
      {lines.map((l, i) => (
        <Rise key={l} at={at + i * 6} out={out}>{l}</Rise>
      ))}
    </div>
  </>
);

const Cupos: React.FC<{ second?: number; out?: number }> = ({ second = 50, out }) => (
  <>
    <Shade from="bottom" strength={0.7} size={56} at={2} out={out} />
    <div style={{ position: 'absolute', left: 84, right: 84, bottom: 360, color: '#fff', fontFamily: FONT_TITLE }}>
      <Rise at={6} out={out} style={{ fontWeight: 800, fontSize: 104, lineHeight: 1, letterSpacing: -3.4, textShadow: '0 2px 20px rgba(10,22,46,.45)' }}>Cupos limitados</Rise>
      <Rise at={second} out={out} style={{ marginTop: 26, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 48, lineHeight: 1.2, letterSpacing: -0.6 }}>
        Inscribe a tu hijo <span style={{ fontWeight: 700, color: COLORS.gold }}>hoy mismo</span>
      </Rise>
    </div>
  </>
);

const WhatsAppIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Cierre: React.FC = () => (
  <>
    <Shade from="top" strength={0.8} size={76} at={0} />
    <div style={{ position: 'absolute', left: 84, right: 84, top: 206, color: '#fff', fontFamily: FONT_TITLE, textAlign: 'center' }}>
      <Rise at={2} dy={20}>
        <Img src={staticFile('logo-fundacion.png')} style={{ width: 396, filter: 'brightness(0) invert(1)' }} />
      </Rise>
      <Rise at={6} style={{ marginTop: 18, fontWeight: 600, fontSize: 38, letterSpacing: -0.4 }}>Centro de Educación Integral</Rise>
      <Rise at={10} style={{ marginTop: 40, fontWeight: 800, fontSize: 112, lineHeight: 1, letterSpacing: -4 }}>
        Matrículas
        <br />
        abiertas <span style={{ color: COLORS.gold }}>2027</span>
      </Rise>
      <Rise at={18} style={{ marginTop: 34, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 45, lineHeight: 1.25, letterSpacing: -0.5 }}>
        Cupos limitados
      </Rise>
      <Rise at={26} style={{ marginTop: 46, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#1FAF55', borderRadius: 28, padding: '26px 46px 26px 38px', boxShadow: '0 18px 44px rgba(8,18,40,.35)' }}>
          <WhatsAppIcon size={66} />
          <span style={{ fontWeight: 800, fontSize: 66, letterSpacing: -1.4, fontVariantNumeric: 'tabular-nums' }}>{WHATSAPP}</span>
        </div>
      </Rise>
      <Rise at={36} style={{ marginTop: 26, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 36, opacity: 0.94 }}>Valores por mensaje privado</Rise>
    </div>
  </>
);

export const MatriculasSpot: React.FC = () => {
  const f = useCurrentFrame();
  const black = interpolate(f, [0, 10], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F1F3D' }}>
      <OffthreadVideo src={staticFile('cei/plate.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <Sequence from={SHOT.A} durationInFrames={SHOT.B}><Super lines={['Cada mañana', 'empieza algo grande']} at={42} out={118} /></Sequence>
      <Sequence from={SHOT.B} durationInFrames={SHOT.C - SHOT.B}><Super lines={['Aprender se', 'llena de color']} at={14} out={105} /></Sequence>
      <Sequence from={SHOT.E} durationInFrames={SHOT.F - SHOT.E}><Cupos /></Sequence>
      <Sequence from={SHOT.F}><Cierre /></Sequence>
      <AbsoluteFill style={{ backgroundColor: '#0F1F3D', opacity: black }} />
      <Audio src={staticFile('cei/mix.wav')} />
    </AbsoluteFill>
  );
};

/** Versión 2: 13 planos con cámara en movimiento y un avión de papel que termina en la silla vacía. */
const V2 = { suelo: 62, crayones: 132, cenital: 170, torre: 206, mochilas: 454, silla: 581 } as const;

export const MatriculasSpotV2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F1F3D' }}>
      <OffthreadVideo src={staticFile('cei/plate2.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <Sequence from={V2.suelo} durationInFrames={V2.crayones - V2.suelo}><Super lines={['Cada mañana', 'empieza algo grande']} at={6} out={59} /></Sequence>
      <Sequence from={V2.crayones} durationInFrames={V2.torre - V2.crayones}><Super lines={['Aprender se', 'llena de color']} at={8} out={64} /></Sequence>
      <Sequence from={V2.mochilas} durationInFrames={V2.silla - V2.mochilas}><Cupos second={58} out={104} /></Sequence>
      <Sequence from={V2.silla}><Cierre /></Sequence>
      <AbsoluteFill style={{ backgroundColor: '#0F1F3D', opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
      <Audio src={staticFile('cei/mix2.wav')} />
    </AbsoluteFill>
  );
};

/** Versión 3: mixta. Fotos y videos reales del CEI entre los planos 3D; los cortes caen en el pulso de la música. */
const V3 = { creativa: 39, crayones: 129, mami: 206, salida: 283, escudo: 309, cupos: 454, silla: 581 } as const;

const PORTADA = 3; // cuadros (125 ms)

export const MatriculasSpotV3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F1F3D' }}>
      <OffthreadVideo src={staticFile('cei/plate3.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <AbsoluteFill style={{ backgroundColor: '#FFF3DC', opacity: interpolate(f, [35, 39, 44], [0, 0.55, 0], clamp) }} />
      <Sequence from={V3.creativa} durationInFrames={V3.crayones - V3.creativa}><Super lines={['Cada mañana', 'empieza algo grande']} at={6} out={80} /></Sequence>
      <Sequence from={V3.crayones} durationInFrames={V3.mami - V3.crayones}><Super lines={['Aprender se', 'llena de color']} at={8} out={67} /></Sequence>
      <Sequence from={V3.salida} durationInFrames={V3.escudo - V3.salida}><Super lines={['Salidas recreativas']} at={1} out={30} /></Sequence>
      <Sequence from={V3.cupos} durationInFrames={V3.silla - V3.cupos}><Cupos second={58} out={104} /></Sequence>
      <Sequence from={V3.silla}><Cierre /></Sequence>
      {/* Portada: WhatsApp toma el primer cuadro como miniatura */}
      {f < PORTADA && <Img src={staticFile('cei/portada.png')} style={{ position: 'absolute', width: '100%', height: '100%' }} />}
      <Audio src={staticFile('cei/mix3.wav')} />
    </AbsoluteFill>
  );
};
