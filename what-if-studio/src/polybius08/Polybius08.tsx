/**
 * No Presiones · Casos reales de internet · Caso Nº 06 · Polybius — 1080x1920, 30 fps, ~42 s, loop.
 * Escenas 3D con una cámara continua (src/polybius08/scenes3d.tsx + world.tsx): CRT, expediente, navegador de 2003 y
 * tablero de evidencias. Los cortes salen de la voz: tools/polybius08_voz.py escribe timeline.json y words.json.
 * Audio: public/polybius08/mix.wav (tools/polybius08_audio.py) y render con --props='{"audio":true}'.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame } from 'remotion';
import { DURATION, FPS, H, W } from './theme';
import timeline from './timeline.json';
import { Finish, HatWipe, ProgressLight, StatusBarLight } from './kit';
import { Captions } from './captions';
import { BoardSeg1, BoardSeg2, HookSeq, LegendScene, LoopSeq, MagazineScene, NadieScene, QuoteScene, TermScene, WebScene } from './scenes3d';

const WITH_AUDIO = Boolean((getInputProps() as { audio?: boolean }).audio);

const T = timeline.shots;
/** Escenas 3D (storyboard del 29-nov-2026). from/to salen de timeline.json: la voz manda. */
const SEQS: { from: number; to: number; el: (len: number) => React.ReactNode }[] = [
  { from: T.hook, to: T.legend, el: () => <HookSeq /> }, // CRT con «0 MÁQUINAS ENCONTRADAS» (el frame 0)
  { from: T.legend, to: T.quote, el: (l) => <LegendScene len={l} /> }, // la cámara atraviesa el cristal: sala de arcade
  { from: T.quote, to: T.web, el: (l) => <QuoteScene len={l} /> }, // expediente que se abre + cita de Inverse
  { from: T.web, to: T.aunque, el: (l) => <WebScene len={l} /> }, // navegador de 2003 con la captura de Wayback
  { from: T.aunque, to: T.nadie, el: (l) => <BoardSeg1 len={l} /> }, // calle, año que gira y alfiler «1981 · PORTLAND»
  { from: T.nadie, to: T.magazines, el: (l) => <NadieScene len={l} /> },
  { from: T.magazines, to: T.termA, el: (l) => <MagazineScene len={l} /> },
  { from: T.termA, to: T.termB, el: (l) => <TermScene len={l} lines={['> buscar polybius.rom', '0 resultados']} plate="ILUSTRACIÓN · NINGÚN ROM HA SALIDO JAMÁS" speed={4} /> },
  { from: T.termB, to: T.migrana, el: (l) => <TermScene len={l} lines={['> buscar Sinneslöschen', '0 resultados']} plate="ILUSTRACIÓN · SIN REGISTRO DE LA EMPRESA · INVERSE" speed={3.5} flip /> },
  { from: T.migrana, to: T.loop, el: (l) => <BoardSeg2 len={l} /> }, // tablero de evidencias: de Tempest a los hombres de negro
  { from: T.loop, to: DURATION, el: (l) => <LoopSeq len={l} /> }, // el CRT del frame 0
];

/** Fondo del canal (el papel con rayas y grano de Momo y Gato). En el cierre el tiempo corre hacia atrás, así el último frame = el primero. */
const PaperLoop: React.FC = () => {
  const f = useCurrentFrame();
  const pf = f >= T.loop ? DURATION - 1 - f : f;
  return (
    <AbsoluteFill style={{ background: '#EDE7DD', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -800, top: -800, width: W + 1600, height: H + 1600, transform: `rotate(-24deg) translateX(${(pf * 1.2) % 360}px)`, backgroundImage: 'repeating-linear-gradient(90deg, #EDE7DD 0px, #EDE7DD 180px, #E8D8CF 180px, #E8D8CF 360px)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 65% at 50% 44%, rgba(246,242,235,0.85) 0%, rgba(246,242,235,0.35) 55%, rgba(200,186,170,0.35) 100%)' }} />
      <Img src={staticFile(`cicada01/grain${(pf % 6) + 1}.jpg`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.16, mixBlendMode: 'multiply' }} />
    </AbsoluteFill>
  );
};

/** Barra de estado del canal (no aparece en el gancho ni en el cierre). */
const DATES: [number, string][] = [[0, '1981'], [T.quote, '2020'], [T.aunque, '1981'], [T.migrana, 'PORTLAND 1981'], [T.loop, '¿?']];
const Bar: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.legend || f >= T.loop) return null;
  const d = [...DATES].reverse().find(([at]) => f >= at)?.[1];
  return <StatusBarLight date={d} />;
};

export const Polybius08: React.FC = () => (
  <AbsoluteFill style={{ background: '#EDE7DD' }}>
    <PaperLoop />
    {SEQS.map((q, i) => (
      <Sequence key={i} from={q.from} durationInFrames={q.to - q.from}>
        {q.el(q.to - q.from)}
      </Sequence>
    ))}
    {[T.nadie, T.migrana].map((at) => <HatWipe key={at} at={at - 8} />)}
    <Bar />
    <Captions />
    <ProgressLight />
    <Finish />
    {WITH_AUDIO ? <Audio src={staticFile('polybius08/mix.wav')} /> : null}
  </AbsoluteFill>
);

export const POLYBIUS08 = { fps: FPS, width: W, height: H, durationInFrames: DURATION };
