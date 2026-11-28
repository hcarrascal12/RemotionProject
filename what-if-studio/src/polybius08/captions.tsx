/**
 * Subtítulos palabra por palabra al estilo de los Shorts ganadores analizados: 2–3 palabras enormes, centradas,
 * blancas con contorno negro y la palabra clave en el ROJO del canal (identidad). Cada palabra "salta" al entrar.
 * Los tiempos de cada palabra son los de la voz real (words.json, generado por tools/polybius08_voz.py).
 */
import React from 'react';
import { AbsoluteFill, Sequence, spring, useCurrentFrame } from 'remotion';
import { FPS, HEAD } from './theme';
import words from './words.json';

export const KEY = '#E3262F'; // acento único del canal

/** Palabras de la voz real (tools/polybius08_voz.py → words.json, en segundos). */
type Word = { t: string; key: boolean; s: number; e: number };
const buildWords = (): Word[] => (words as Word[]).map((w) => ({ ...w, s: Math.round(w.s * FPS), e: Math.round(w.e * FPS) }));

type Chunk = { words: Word[]; s: number; e: number };
const buildChunks = (): Chunk[] => {
  const ws = buildWords();
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  ws.forEach((w, i) => {
    cur.push(w);
    const chars = cur.map((x) => x.t).join(' ').length;
    const endSentence = /[.?!…:»]$/.test(w.t);
    const lineEnd = i === ws.length - 1 || ws[i + 1].s - w.e > 6; // pausa real en la voz (> 0,2 s)
    const loneShort = cur.length === 1 && w.t.replace(/[¿?¡!.,…]/g, '').length <= 2 && i < ws.length - 1; // «o», «y», «a»: nunca solos
    if (!loneShort && (cur.length >= 3 || chars >= 19 || endSentence || lineEnd)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  return chunks.map((words, k) => {
    const next = chunks[k + 1];
    const last = words[words.length - 1];
    const e = next && next[0].s - last.e <= 2 ? next[0].s : last.e + 6;
    return { words, s: words[0].s, e };
  });
};
const CHUNKS = buildChunks();

const ChunkView: React.FC<{ c: Chunk }> = ({ c }) => {
  const f = useCurrentFrame();
  const chars = c.words.map((w) => w.t).join(' ').length;
  const size = Math.min(100, Math.floor(950 / (chars * 0.72 + c.words.length * 0.36))); // tamaño fijo; solo baja si el bloque no cabe
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 1110, display: 'flex', justifyContent: 'center', gap: Math.round(size * 0.36), flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
      {c.words.map((w, i) => {
        // una palabra corta («o», «te», «lo»…) nunca se queda sola: la siguiente entra a la vez que ella
        let at = w.s;
        for (let k = i; k > 0 && c.words[k - 1].t.replace(/[¿?¡!.,…]/g, '').length <= 2; k--) at = c.words[k - 1].s;
        const t = f - (at - c.s);
        if (t < 0) return null;
        const k = spring({ frame: t, fps: FPS, config: { damping: 11, stiffness: 320 } });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: HEAD,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.05,
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
              color: w.key ? KEY : '#FFFFFF',
              WebkitTextStroke: `${Math.round(size * 0.12)}px #000`,
              paintOrder: 'stroke fill',
              textShadow: '0 10px 0 rgba(0,0,0,0.85), 0 14px 26px rgba(0,0,0,0.6)',
              transform: `scale(${0.7 + 0.3 * k}) translateY(${(1 - k) * 14}px)`,
              opacity: Math.min(1, k * 2),
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

export const Captions: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {CHUNKS.map((c, i) => (
      <Sequence key={i} from={c.s} durationInFrames={Math.max(4, c.e - c.s)}>
        <ChunkView c={c} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
