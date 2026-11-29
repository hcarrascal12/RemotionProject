/**
 * Caso · Shazaam (efecto Mandela de internet). Versión silenciosa (borrador sin voz).
 * Idea visual: la ficha de videoclub de los 90. Los datos se escriben a mano sobre la ficha y el título queda vacío.
 * Guion y fuentes: canal/no-presiones/caso-shazaam/GUION.md (pendiente). Tiempos en frames a 30 fps (40 s).
 * Las pantallas de 2009 y 2016 son RECREACIONES con texto propio, no capturas reales.
 */
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { COL, HEAD, MONO, W } from '../polybius08/theme';

export const SHAZAAM09 = { fps: 30, width: 1080, height: 1920, duration: 40 };

/* ---------- piezas básicas ---------- */

const Bg: React.FC = () => (
  <AbsoluteFill style={{ background: COL.paper }}>
    <Img src={staticFile('cicada01/grain1.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.14, mixBlendMode: 'multiply' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 65% at 50% 44%, rgba(246,242,235,0.6), rgba(200,186,170,0.35))' }} />
  </AbsoluteFill>
);

/** Texto que se escribe letra a letra desde el frame `at`. */
const Type: React.FC<{ text: string; at: number; cps?: number }> = ({ text, at, cps = 26 }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((f - at) * cps) / 30)));
  return <>{text.slice(0, n)}</>;
};

/** Etiqueta de cinta Dymo. */
const Dymo: React.FC<{ text: string; x: number; y: number; at: number; until: number; rot?: number; size?: number }> = ({ text, x, y, at, until, rot = -2, size = 58 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = spring({ frame: f - at, fps: 30, config: { damping: 14 } });
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${p})`, transformOrigin: 'left center',
        background: '#F2EDE0', color: COL.ink, fontFamily: HEAD, fontWeight: 900, fontSize: size,
        padding: '18px 26px', borderLeft: `12px solid ${COL.red}`, boxShadow: '0 10px 24px rgba(40,30,20,0.25)',
        textTransform: 'uppercase', letterSpacing: 1, lineHeight: 1.1, maxWidth: W - 200,
      }}
    >
      {text}
    </div>
  );
};

/** Sello rojo que cae sobre la escena. */
const Stamp: React.FC<{ text: string; x: number; y: number; at: number; until: number; rot?: number; size?: number }> = ({ text, x, y, at, until, rot = -8, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = spring({ frame: f - at, fps: 30, config: { damping: 9, stiffness: 180 }, from: 1.7, to: 1 });
  const op = interpolate(f - at, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${p})`, opacity: op,
        border: `10px solid ${COL.red}`, color: COL.red, fontFamily: HEAD, fontWeight: 900, fontSize: size,
        padding: '8px 26px', letterSpacing: 3, background: 'rgba(233,230,224,0.55)', whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Ficha de videoclub: los campos se escriben a mano (texto con cursor). */
const Ficha: React.FC<{ at: number; until: number; x?: number; y?: number; rot?: number; lines: { k: string; v: string; at: number }[] }> = ({ at, until, x = 90, y = 470, rot = -1.5, lines }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = spring({ frame: f - at, fps: 30, config: { damping: 16 } });
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: 900, height: 520, boxSizing: 'border-box', padding: '40px 48px',
        background: '#FBFAF6', border: '3px solid #bdb6aa', boxShadow: '0 18px 40px rgba(40,30,20,0.28)',
        transform: `translateY(${(1 - p) * 120}px) rotate(${rot}deg)`, opacity: p,
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: COL.muted, letterSpacing: 3 }}>VIDEOCLUB · FICHA</div>
      <div style={{ height: 4, background: COL.red, margin: '16px 0 26px' }} />
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: MONO, fontWeight: 500, fontSize: 40, color: COL.ink, margin: '22px 0', borderBottom: '2px dashed #b5ad9f', paddingBottom: 8, minHeight: 56 }}>
          <span style={{ color: COL.muted }}>{l.k}: </span>
          <Type text={l.v} at={l.at} />
        </div>
      ))}
    </div>
  );
};

/** Recreación de una pantalla de preguntas de 2009 (texto propio, sin logos). */
const Browser: React.FC<{ at: number; end: number }> = ({ at, end }) => {
  const f = useCurrentFrame();
  if (f < at || f >= end) return null;
  const p = spring({ frame: f - at, fps: 30, config: { damping: 18 } });
  const answer = f >= at + 110;
  return (
    <div style={{ position: 'absolute', left: 60, top: 430, width: 960, height: 600, background: '#FFFFFF', border: '3px solid #bdb6aa', boxShadow: '0 18px 40px rgba(40,30,20,0.25)', transform: `scale(${0.95 + 0.05 * p})`, opacity: p, overflow: 'hidden' }}>
      <div style={{ background: '#E4E0D8', padding: '16px 24px', fontFamily: MONO, fontSize: 26, color: COL.muted }}>preguntas-y-respuestas · RECREACIÓN</div>
      <div style={{ padding: '40px 46px', fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: COL.ink, lineHeight: 1.15 }}>
        <Type text="¿Alguien recuerda una película de Sinbad como genio?" at={at + 8} cps={24} />
      </div>
      {answer && (
        <div style={{ margin: '0 46px', padding: '26px 30px', background: '#F4F1EA', borderLeft: `10px solid ${COL.red}`, fontFamily: MONO, fontWeight: 500, fontSize: 36, color: COL.ink }}>
          Nadie confirma haberla visto.
        </div>
      )}
    </div>
  );
};

/** Recreación de un hilo de debate de 2016 (texto propio). */
const Thread: React.FC<{ at: number; end: number }> = ({ at, end }) => {
  const f = useCurrentFrame();
  if (f < at || f >= end) return null;
  const rows = ['Yo también la recuerdo', '¿Alguien tiene el VHS?', 'Eso es Kazaam, ¿no?', 'Ya es un hilo enorme'];
  return (
    <div style={{ position: 'absolute', left: 60, top: 430, width: 960, height: 600, background: '#FFFFFF', border: '3px solid #bdb6aa', boxShadow: '0 18px 40px rgba(40,30,20,0.25)', overflow: 'hidden' }}>
      <div style={{ background: '#E4E0D8', padding: '16px 24px', fontFamily: MONO, fontSize: 26, color: COL.muted }}>foro de debate · RECREACIÓN</div>
      <div style={{ padding: '30px 46px', fontFamily: HEAD, fontWeight: 900, fontSize: 46, color: COL.ink }}>¿Alguien más recuerda a Sinbad de genio?</div>
      {rows.map((r, i) => {
        const s = spring({ frame: f - (at + 30 + i * 28), fps: 30, config: { damping: 15 } });
        return (
          <div key={i} style={{ margin: '0 46px 18px', padding: '22px 28px', background: '#F4F1EA', fontFamily: MONO, fontWeight: 500, fontSize: 34, color: COL.ink, transform: `translateX(${(1 - s) * 80}px)`, opacity: s }}>
            {r}
          </div>
        );
      })}
    </div>
  );
};

/** Imágenes libres ya descargadas (public/shazaam09/). Si falta una, la carátula muestra señal VHS dibujada en código. */
export const HAS = { videoclub: false, vhs1: false, vhs2: false };
const IMG = { videoclub: 'shazaam09/videoclub-CC0.jpg', vhs1: 'shazaam09/vhs-1-CCBY4.jpg', vhs2: 'shazaam09/vhs-2-CCBY4.jpg' };

/** Señal VHS sin imagen: grano que cambia cada frame, banda de tracking y texto. */
const VhsStatic: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const band = (f * 9) % 520;
  return (
    <AbsoluteFill style={{ background: '#1B1A19' }}>
      <Img src={staticFile(`cicada01/grain${(f % 6) + 1}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.55, filter: 'contrast(1.6)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: band, height: 38, background: 'rgba(255,255,255,0.16)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 40, color: '#EDE7DD', letterSpacing: 4, textAlign: 'center', padding: 30 }}>{text}</div>
    </AbsoluteFill>
  );
};

/**
 * Carátula de VHS: entra deslizando desde la derecha, el tracking tiembla los primeros frames y sale antes del corte.
 * Es el "clip o imagen cada pocos segundos", pero siempre dentro del mundo del videoclub.
 */
const Sleeve: React.FC<{ at: number; until: number; label: string; src?: string; staticText?: string; x?: number; y?: number; rot?: number; w?: number; h?: number }> = ({ at, until, label, src, staticText = 'SIN SEÑAL', x = 150, y = 1070, rot = 2, w = 780, h = 470 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const inn = spring({ frame: f - at, fps: 30, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [until - 10, until], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const jitter = f - at < 8 ? Math.sin((f - at) * 5) * (8 - (f - at)) * 3 : 0;
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateX(${(1 - inn) * 900 + out * 900}px) rotate(${rot}deg)`, background: '#111', padding: 18, boxSizing: 'border-box', borderRadius: 10, boxShadow: '0 22px 46px rgba(40,30,20,0.35)' }}>
      <div style={{ position: 'relative', width: '100%', height: h - 18 * 2 - 64, overflow: 'hidden', transform: `translateX(${jitter}px)` }}>
        {src ? <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.35) contrast(1.1) saturate(0.9)' }} /> : <VhsStatic text={staticText} />}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, padding: '0 6px', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: '#EDE7DD', letterSpacing: 2 }}>
        <span>{label}</span>
        <span style={{ color: COL.red, opacity: blink ? 1 : 0.25 }}>● REC</span>
      </div>
    </div>
  );
};

/** Estantería de videoclub con un hueco vacío (gancho). */
const Shelf: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const colors = ['#8E6F5B', '#5D7A8C', '#A7AE7A', '#B0584B', '#6F6A8F', '#C3A56B'];
  return (
    <div style={{ position: 'absolute', left: 90, top: 1290, width: 900, height: 230 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: COL.ink }} />
      {colors.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: i * 150, bottom: 14, width: 130, height: 200, background: c, opacity: 0.85 }} />
      ))}
      <div style={{ position: 'absolute', left: 3 * 150, bottom: 14, width: 130, height: 200, border: `6px dashed ${COL.red}`, boxSizing: 'border-box' }} />
    </div>
  );
};

/* ---------- composición ---------- */

export const Shazaam09: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [1180, 1200], [1, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <Bg />

      {/* 0–2 s · gancho */}
      <Shelf end={60} />
      <Ficha at={4} until={60} lines={[{ k: 'TÍTULO', v: '', at: 0 }, { k: 'PROTAGONISTA', v: '', at: 0 }]} />
      <Dymo text="Sinbad · genio" x={70} y={250} at={16} until={60} size={60} />
      <Stamp text="¿RECUERDAS?" x={130} y={560} at={36} until={60} size={92} />
      <Dymo text="Pues nunca existió" x={70} y={1080} at={52} until={60} size={60} rot={-2} />

      {/* 2–8 s · la pregunta de 2009 */}
      <Browser at={60} end={240} />
      <Dymo text="2009" x={70} y={250} at={66} until={240} size={70} />
      <Sleeve at={96} until={236} label="VIDEOCLUB" src={HAS.videoclub ? IMG.videoclub : undefined} staticText="VIDEOCLUB" rot={2} />

      {/* 8–15 s · nadie la había visto */}
      <Ficha at={240} until={450} lines={[{ k: 'TÍTULO', v: '', at: 0 }, { k: 'PROTAGONISTA', v: 'Sinbad', at: 250 }]} />
      <Dymo text="Pero la historia sigue" x={70} y={250} at={270} until={450} size={56} />
      <Stamp text="NADIE LA HABÍA VISTO" x={60} y={640} at={300} until={450} size={70} rot={-5} />
      <Sleeve at={330} until={446} label="SIN IMAGEN" staticText="NO HAY NI UNA FOTO" rot={-2} x={150} />

      {/* 15–23 s · el hilo de 2016 */}
      <Thread at={450} end={690} />
      <Dymo text="2016 · el hilo crece" x={70} y={250} at={455} until={690} size={58} />
      <Sleeve at={500} until={686} label="CINTA VHS" src={HAS.vhs1 ? IMG.vhs1 : undefined} staticText="CINTA VHS" rot={2} />

      {/* 23–30 s · la confusión */}
      <Ficha at={690} until={900} lines={[{ k: 'TÍTULO', v: 'Kazaam', at: 700 }, { k: 'PROTAGONISTA', v: 'Shaq', at: 720 }]} />
      <Dymo text="¿Confusión?" x={70} y={250} at={728} until={900} size={64} />
      <Stamp text="PROBABLE" x={300} y={640} at={790} until={900} size={90} rot={-6} />
      <Sleeve at={740} until={896} label="OTRO GENIO" src={HAS.vhs2 ? IMG.vhs2 : undefined} staticText="OTRA PELÍCULA" rot={-2} />

      {/* 30–35 s · la negación */}
      <Ficha at={900} until={1050} rot={1} lines={[{ k: 'TÍTULO', v: '', at: 0 }, { k: 'PROTAGONISTA', v: 'Sinbad', at: 0 }]} />
      <Stamp text="NEGADO" x={250} y={700} at={920} until={1050} size={130} rot={-10} />
      <Dymo text="Sinbad lo ha negado" x={70} y={250} at={945} until={1050} size={58} />
      <Sleeve at={960} until={1046} label="SIN CARÁTULA" staticText="NADIE LA VIO" rot={2} />

      {/* 35–40 s · la pregunta final */}
      <Ficha at={1050} until={1200} lines={[{ k: 'TÍTULO', v: '', at: 0 }, { k: 'AÑO', v: '', at: 0 }]} />
      <Stamp text="NO EXISTE" x={120} y={680} at={1110} until={1200} size={120} rot={-7} />
      <Dymo text="¿La viste o la recuerdas?" x={70} y={250} at={1130} until={1200} size={70} rot={-2} />
      <Sleeve at={1075} until={1200} label="HUECO VACÍO" staticText="¿LA VISTE?" rot={-2} />
      <Dymo text="Escríbelo en comentarios" x={70} y={372} at={1165} until={1200} size={44} rot={-1} />
    </AbsoluteFill>
  );
};
