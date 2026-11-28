/**
 * No Presiones · Casos reales de internet · Caso Nº 06 · Polybius — 1080x1920, 30 fps, 40 s, loop. Sin voz todavía.
 * ≈80 % estilo ganadores (un medio a pantalla completa en cada plano, cortes cada 2–3 s, subtítulos palabra por palabra,
 * el dato encima de la imagen) y ≈20 % identidad del canal (rojo, sellos, barra de estado, cortinilla, papel en documentos).
 * Los cortes salen de la voz: tools/polybius08_voz.py escribe timeline.json (inicio de cada plano) y words.json.
 * Audio: public/polybius08/mix.wav (tools/polybius08_audio.py) y render con --props='{"audio":true}'.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile, useCurrentFrame } from 'remotion';
import { DURATION, FPS, H, W } from './theme';
import timeline from './timeline.json';
import { Finish, Flash, HatWipe, ProgressLight, StatusBarLight } from './kit';
import { Captions } from './captions';
import { CeroShot, FbiShot, YearShot, ApuestasShot, AsteroidsShot, CLIPS, CaptureFull, HookShot, LoopShot, MagazinesShot, MigrañaShot, NadieShot, PiezasShot, PortlandShot, QuoteClip, SalaShot, TerminalShot, TitleShot } from './shots';

const WITH_AUDIO = Boolean((getInputProps() as { audio?: boolean }).audio);

const T = timeline.shots;
const ORDER: [keyof typeof T, (len: number) => React.ReactNode][] = [
  // gancho en 3 cortes (el sello «0» solo en el primero)
  ['hook', () => <HookShot />],
  ['sala', (l) => <SalaShot len={l} />],
  ['nadie', (l) => <NadieShot len={l} />],
  ['title', (l) => <TitleShot len={l} />],
  ['portland', (l) => <PortlandShot len={l} />],
  ['magazines', (l) => <MagazinesShot len={l} />],
  ['termA', (l) => <TerminalShot len={l} lines={['> buscar polybius.rom', '0 resultados']} tag="ILUSTRACIÓN · NINGÚN ROM HA SALIDO JAMÁS" clip={CLIPS.vector} />],
  ['termB', (l) => <TerminalShot len={l} lines={['> buscar empresa Sinneslöschen', '0 resultados']} tag="ILUSTRACIÓN · SIN REGISTRO DE LA EMPRESA · INVERSE" clip={CLIPS.estatica} />],
  // la captura de coinop.org a pantalla completa, con círculo rojo
  ['capA', (l) => <CaptureFull len={l} cx={90} cy={110} ring={{ rx: 300, ry: 90, at: 14 }} z0={1.45} z1={1.75} />],
  ['capB', (l) => <CaptureFull len={l} cx={407} cy={331} ring={{ rx: 250, ry: 70, at: 20 }} z0={1.25} z1={1.55} marker={{ left: 331, top: 322, w: 152, h: 20 }} />],
  // el veredicto antes de las piezas reales: «Según Inverse…» y «…para promocionar esa web»
  ['quote', (l) => <QuoteClip len={l} />],
  ['web', (l) => <CaptureFull len={l} cx={70} cy={18} ring={{ rx: 250, ry: 70, at: 14 }} z0={1.1} z1={1.3} />],
  // por qué resultó creíble: piezas reales de 1981
  ['piezas', (l) => <PiezasShot len={l} />],
  ['year', (l) => <YearShot len={l} />],
  ['migrana', (l) => <MigrañaShot len={l} />],
  ['asteroids', (l) => <AsteroidsShot len={l} />],
  ['apuestas', (l) => <ApuestasShot len={l} />],
  ['fbiA', (l) => <FbiShot len={l} part="a" />],
  ['fbiB', (l) => <FbiShot len={l} part="b" />],
  // «Cero máquinas encontradas»: vuelve el sello del gancho sobre el cabinete encendiéndose
  ['cero', (l) => <CeroShot len={l} />],
  ['loop', (l) => <LoopShot len={l} />],
];
const SHOTS = ORDER.map(([k, el], i) => {
  const from = T[k];
  const to = i + 1 < ORDER.length ? T[ORDER[i + 1][0]] : DURATION;
  return { from, len: to - from, el };
});

/** Barra de estado del canal (no aparece en el gancho ni en el cierre, que son el cabinete). */
const DATES: [number, string][] = [[0, '1981'], [T.capA, '2000–2003'], [T.quote, '2020'], [T.piezas, 'PORTLAND 1981'], [T.cero, '¿?']];
const Bar: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.sala || f >= T.loop) return null;
  const d = [...DATES].reverse().find(([at]) => f >= at)?.[1];
  return <StatusBarLight date={d} />;
};

export const Polybius08: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.len}>
        {s.el(s.len)}
      </Sequence>
    ))}
    <Flash at={SHOTS.slice(1).map((s) => s.from)} amp={0.16} />
    {[T.magazines, T.quote, T.piezas].map((at) => <HatWipe key={at} at={at - 8} />)}
    <Bar />
    <Captions />
    <ProgressLight />
    <Finish />
    {WITH_AUDIO ? <Audio src={staticFile('polybius08/mix.wav')} /> : null}
  </AbsoluteFill>
);

export const POLYBIUS08 = { fps: FPS, width: W, height: H, durationInFrames: DURATION };
