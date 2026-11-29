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
import { ApuestasShot, AsteroidsShot, CLIPS, CaptureFull, CeroShot, ClipTag, FbiShot, HookShot, InventadaShot, LoopShot, MagazinesShot, MigrañaShot, QuoteClip, TerminalShot, YearShot } from './shots';

const WITH_AUDIO = Boolean((getInputProps() as { audio?: boolean }).audio);

const T = timeline.shots;
const ORDER: [keyof typeof T, (len: number) => React.ReactNode][] = [
  // 1 · gancho: «Todos te cuentan que la máquina arcade Polybius volvía locos a los niños…» (el cabinete con el «0» del frame 0)
  ['hook', () => <HookShot />],
  ['legend', (l) => <ClipTag len={l} file={CLIPS.sala} tag="LA LEYENDA: VOLVÍA LOCOS A LOS NIÑOS" startFrom={0} card />],
  // 2 · el veredicto: «Pero casi seguro la máquina se inventó para promocionar una web de arcades»
  ['quote', (l) => <QuoteClip len={l} />],
  ['web', (l) => <CaptureFull len={l} cx={70} cy={18} ring={{ rx: 250, ry: 70, at: 12 }} z0={1.3} z1={1.6} />],
  // 3 · la promesa: «Aunque lo que sí pasó en 1981 explica de dónde salió»
  ['aunque', (l) => <ClipTag len={l} file={CLIPS.calle} tag="PORTLAND · OREGÓN" startFrom={0} pos="65% 70%" z0={1.2} z1={1.35} />],
  ['year', (l) => <YearShot len={l} />],
  ['origen', (l) => <ClipTag len={l} file={CLIPS.crt} tag="DE AQUÍ SALIÓ LA LEYENDA" startFrom={60} pos="55% 50%" z0={1.2} z1={1.4} card />],
  // 4 · las pruebas que faltan: «Nadie ha encontrado una sola máquina: ni revistas, ni archivos, ni rastro de su empresa»
  ['nadie', (l) => <ClipTag len={l} file={CLIPS.fila} tag="NI UNA SOLA MÁQUINA ENCONTRADA" startFrom={0} pos="50% 70%" z0={1.3} z1={1.5} />],
  ['magazines', (l) => <MagazinesShot len={l} />],
  ['termA', (l) => <TerminalShot len={l} lines={['> buscar polybius.rom', '0 resultados']} tag="ILUSTRACIÓN · NINGÚN ROM HA SALIDO JAMÁS" clip={CLIPS.vector} />],
  ['termB', (l) => <TerminalShot len={l} lines={['> buscar empresa Sinneslöschen', '0 resultados']} tag="ILUSTRACIÓN · SIN REGISTRO DE LA EMPRESA · INVERSE" clip={CLIPS.estatica} />],
  // 5 · lo que sí pasó: los dos jugadores, las redadas y el FBI
  ['migrana', (l) => <MigrañaShot len={l} />],
  ['asteroids', (l) => <AsteroidsShot len={l} />],
  ['apuestas', (l) => <ApuestasShot len={l} />],
  ['fbiA', (l) => <FbiShot len={l} part="a" />],
  ['records', (l) => <ClipTag len={l} file={CLIPS.crt} tag="INICIALES DE LOS RÉCORDS · SKEPTOID" startFrom={30} pos="45% 50%" z0={1.2} z1={1.4} />],
  ['fbiB', (l) => <FbiShot len={l} part="b" />],
  // 6 · el puente: «De ahí sacó la leyenda su parte real. Lo que se inventó fue la máquina.»
  ['parte', (l) => <ClipTag len={l} file={CLIPS.calle} tag="LA PARTE REAL" startFrom={30} pos="65% 70%" z0={1.2} z1={1.35} card />],
  ['inventada', (l) => <InventadaShot len={l} />],
  // 7 · «Cero máquinas encontradas»: vuelve el sello del gancho sobre el cabinete encendiéndose
  ['cero', (l) => <CeroShot len={l} />],
  ['loop', (l) => <LoopShot len={l} />],
];
const SHOTS = ORDER.map(([k, el], i) => {
  const from = T[k];
  const to = i + 1 < ORDER.length ? T[ORDER[i + 1][0]] : DURATION;
  return { from, len: to - from, el };
});

/** Barra de estado del canal (no aparece en el gancho ni en el cierre, que son el cabinete). */
const DATES: [number, string][] = [[0, '1981'], [T.quote, '2020'], [T.year, '1981'], [T.migrana, 'PORTLAND 1981'], [T.cero, '¿?']];
const Bar: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.legend || f >= T.loop) return null;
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
    {[T.quote, T.nadie, T.migrana].map((at) => <HatWipe key={at} at={at - 8} />)}
    <Bar />
    <Captions />
    <ProgressLight />
    <Finish />
    {WITH_AUDIO ? <Audio src={staticFile('polybius08/mix.wav')} /> : null}
  </AbsoluteFill>
);

export const POLYBIUS08 = { fps: FPS, width: W, height: H, durationInFrames: DURATION };
