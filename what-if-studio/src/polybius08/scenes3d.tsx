/**
 * Caso Nº 06 · Polybius — escenas 3D (storyboard aprobado el 29-nov-2026). Una cámara continua atraviesa tres escenarios:
 * un monitor CRT (arcade), un navegador de 2003 y un tablero de evidencias. Los cortes salen de timeline.json (la voz).
 * Identidad: rojo #E3262F, papel hueso, Dymo, cinta a rayas, sellos. El subtítulo (captions.tsx) no cambia.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COL, HEAD, MONO, ci } from './theme';
import { Headline, Stamp } from './kit';
import timeline from './timeline.json';
import {
  CameraPose, Camera, CLIPS, CounterPlate, CrtBody, Dymo, FolderMemo, HighScores, IA, IMG, K, MagazineDrop, Obj,
  Osd, Pic, Pin, Polaroid3D, RetroBrowser, SplitFlap, String3D, TermContent, Vid, pose,
} from './world';

const T = timeline.shots;
const R = (k: keyof typeof T, base: keyof typeof T) => T[k] - T[base];

/* ------------------------------------------------------------------ */
/* 1 · Gancho y cierre: el CRT con «0 MÁQUINAS ENCONTRADAS»              */
/* HookScene(t=0) es también el último frame: el cierre (cuenta atrás)    */
/* retrocede la cámara hasta esta misma imagen.                          */
/* ------------------------------------------------------------------ */
const HookScreen: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: '#020303' }}>
    <div style={{ position: 'absolute', left: 40, right: 40, top: 450, height: 320 }}>
      <Pic src={IMG.title} fit="contain" pixel filter="contrast(1.2) saturate(1.3)" />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: 320, lineHeight: 1, color: COL.red, textShadow: '0 0 46px rgba(227,38,47,0.85)', opacity: 0.88 + 0.12 * Math.sin(t * 0.9) }}>0</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#7CF0C4', textShadow: '0 0 16px rgba(111,211,176,0.8)' }}>MÁQUINAS ENCONTRADAS</div>
  </AbsoluteFill>
);
export const HookScene: React.FC<{ t: number; titles?: boolean }> = ({ t, titles = true }) => {
  const hit = Math.exp(-t / 4.5);
  const vib = t < 24 ? Math.sin(t * 2.5) * 5 : 0;
  const p = pose({ x: vib, z: ci(t, 0, 66, 20, 170) + 60 * hit, rx: 3, ry: -6 * (1 - ci(t, 0, 66, 0, 1)) });
  const flash = titles && t >= 1 && t < 7 ? 0.9 * (1 - (t - 1) / 6) : 0;
  return (
    <AbsoluteFill>
      <CameraPose pose={p}>
        <CrtBody plate="SUPUESTA PANTALLA DE TÍTULO · COINOP.ORG" ft={t}>
          <HookScreen t={t} />
        </CrtBody>
      </CameraPose>
      {flash > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: flash, pointerEvents: 'none' }} /> : null}
      {titles ? <Headline text="VOLVÍA LOCOS|A LOS *NIÑOS*" at={4} y={300} size={112} stagger={6} /> : null}
    </AbsoluteFill>
  );
};
export const HookSeq: React.FC = () => <HookScene t={useCurrentFrame()} />;
export const LoopSeq: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  return <HookScene t={Math.max(0, len - 1 - f)} titles={false} />;
};

/* ------------------------------------------------------------------ */
/* Escena CRT genérica: la cámara orbita y el medio vive dentro          */
/* ------------------------------------------------------------------ */
const CrtScene: React.FC<{ len: number; keys: ReturnType<typeof K>[]; plate: string; children: React.ReactNode }> = ({ len, keys, plate, children }) => (
  <AbsoluteFill>
    <Camera keys={keys}>
      <CrtBody plate={plate}>{children}</CrtBody>
    </Camera>
  </AbsoluteFill>
);

/** 2 · «…volvía locos a los niños en Portland»: la cámara atraviesa el cristal y aparece la sala de arcade. */
export const LegendScene: React.FC<{ len: number }> = ({ len }) => (
  <CrtScene len={len} plate={IA} keys={[K(0, { z: 60, ry: 0, rx: 3 }), K(len, { z: 230, ry: 5, rx: 1 })]}>
    <Vid file={CLIPS.sala} />
    <Osd top={30} left={36}>▶ PLAY · 1981</Osd>
    <Osd top={30} right={36} red>● REC</Osd>
  </CrtScene>
);

/** «…las pruebas que faltan»: pasillo de cabinetes con el hueco de la máquina que no está. */
export const NadieScene: React.FC<{ len: number }> = ({ len }) => (
  <CrtScene len={len} plate={IA} keys={[K(0, { z: -140, ry: -8, rx: 2 }), K(len, { z: 130, ry: 5, rx: 0 })]}>
    <Vid file={CLIPS.fila} pos="50% 70%" zoom={1.25} />
    <Osd top={30} left={36} red size={34}>NO ENCONTRADA</Osd>
  </CrtScene>
);

/** Terminal diegética: se escribe sola en la pantalla del CRT. */
export const TermScene: React.FC<{ len: number; lines: string[]; plate: string; speed: number; flip?: boolean }> = ({ len, lines, plate, speed, flip }) => (
  <CrtScene len={len} plate={plate} keys={[K(0, { z: -60, ry: flip ? 6 : -6, rx: 2 }), K(len, { z: 150, ry: flip ? -3 : 3, rx: 0 })]}>
    <TermContent lines={lines} speed={speed} />
  </CrtScene>
);

/* ------------------------------------------------------------------ */
/* 3 · El veredicto: expediente que se abre y navegador de 2003           */
/* ------------------------------------------------------------------ */
export const QuoteScene: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <Camera keys={[K(0, { y: -30, z: -140, rx: 40 }), K(len, { y: -30, z: 150, rx: 24 })]}>
      <FolderMemo />
    </Camera>
  </AbsoluteFill>
);
export const WebScene: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <Camera keys={[K(0, { z: -80, rx: 2 }), K(len, { z: 150, rx: 0 })]}>
      <RetroBrowser cx={74} cy={20} fy={0.2} z0={2.4} z1={3.0} len={len} ring={{ rx: 215, ry: 64, at: 12 }} />
    </Camera>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Mapa del tablero (posiciones en el mundo)                             */
/* ------------------------------------------------------------------ */
const N = {
  pin: [0, -880], tempest: [-330, -300], asteroids: [330, -300], counter: [0, 250], redada: [-330, 640],
  monitor: [330, 640], records: [0, 1150], mito: [-410, 1250], maqueta: [410, 1250],
} as const;
const STRINGS: [[number, number], [number, number]][] = [
  [[0, -880], [-330, -570]], [[0, -880], [330, -570]], [[330, -30], [0, 135]], [[0, 365], [-330, 370]],
  [[-110, 640], [110, 640]], [[330, 910], [0, 915]], [[-190, 1130], [-190, 1230]], [[-410, 1520], [410, 1520]],
];
const PinCard: React.FC = () => (
  <Obj w={440} h={120} x={N.pin[0]} y={N.pin[1]} z={10} style={{ background: COL.card, boxShadow: '0 20px 40px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Dymo text="1981 · PORTLAND" size={44} red />
  </Obj>
);

/** 4 · «Aunque lo que sí pasó en 1981 explica de dónde salió»: la calle, el año que gira y el alfiler del que salen los hilos. */
export const BoardSeg1: React.FC<{ len: number }> = ({ len }) => {
  const yr = R('year', 'aunque');
  const or = R('origen', 'aunque');
  return (
    <AbsoluteFill>
      <Camera keys={[
        K(0, { x: 330, y: 560, z: 420, rx: 8, ry: -10 }), K(yr - 10, { x: 340, y: 560, z: 450, rx: 8, ry: -8 }),
        K(yr, { x: 0, y: 1100, z: 420, rx: 4, ry: 0 }), K(or - 10, { x: 0, y: 1110, z: 450, rx: 4, ry: 0 }),
        K(or, { x: 0, y: 880, z: 560, rx: 6, ry: 0 }), K(len, { x: 0, y: 800, z: 720, rx: 8, ry: 0 }),
      ]}>
        <Polaroid3D x={-330} y={-560} rz={-4} at={3} caption={IA} label="PORTLAND · OREGÓN"><Vid file={CLIPS.calle} pos="65% 70%" zoom={1.2} /></Polaroid3D>
        <SplitFlap x={0} y={-1100} at={yr} />
        <PinCard />
        <Pin x={0} y={-940} />
        <String3D a={STRINGS[0][0]} b={STRINGS[0][1]} at={or + 4} dur={14} />
        <String3D a={STRINGS[1][0]} b={STRINGS[1][1]} at={or + 10} dur={14} />
      </Camera>
    </AbsoluteFill>
  );
};

/** Foto que se «borra»: se desatura, se oscurece y se llena de ruido (lo inventado). */
const ErasingPhoto: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const e = ci(f, at, at + 26, 0, 1, (x) => x);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, filter: `grayscale(${e}) brightness(${1 - 0.65 * e}) contrast(${1 + 0.4 * e})`, opacity: 1 - 0.35 * e }}><Pic src={IMG.cabinet} pos="50% 20%" /></div>
      {e > 0 && e < 1 ? <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,${0.18 * e}) 0px, rgba(255,255,255,${0.18 * e}) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 9px)`, transform: `translateX(${Math.sin(f * 3) * 8}px)` }} /> : null}
    </AbsoluteFill>
  );
};

/** 6 · «Lo que sí pasó»: la cámara salta de nodo en nodo y los hilos rojos conectan 1981 → Tempest/Asteroids → redadas → FBI → mito. */
export const BoardSeg2: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const r = (k: keyof typeof T) => R(k, 'migrana');
  const rec = r('records');
  const showScores = f >= rec;
  const flash = f >= rec + 10 && f < rec + 17 ? 0.95 * (1 - (f - rec - 10) / 7) : 0;
  const keys = [
    K(0, { x: 330, y: 300, z: 420, rx: 6, ry: -8 }),
    K(r('asteroids') - 8, { x: 340, y: 300, z: 450, rx: 6, ry: -7 }),
    K(r('asteroids'), { x: -330, y: 300, z: 420, rx: 6, ry: 8 }),
    K(r('apuestas') - 8, { x: -340, y: 300, z: 450, rx: 6, ry: 7 }),
    K(r('apuestas'), { x: 0, y: -250, z: 520, rx: 8, ry: 0 }),
    K(r('apuestas') + 26, { x: 0, y: -250, z: 560, rx: 8, ry: 0 }),
    K(r('apuestas') + 36, { x: 330, y: -640, z: 430, rx: 6, ry: -8 }),
    K(r('fbiA') - 8, { x: 340, y: -640, z: 450, rx: 6, ry: -7 }),
    K(r('fbiA'), { x: -330, y: -640, z: 430, rx: 6, ry: 8 }),
    K(rec - 6, { x: -330, y: -640, z: 470, rx: 4, ry: 6 }),
    K(rec + 6, { x: -330, y: -640, z: 700, rx: 2, ry: 3 }),
    K(rec + 22, { x: 0, y: -1150, z: 440, rx: 6, ry: 0 }),
    K(r('fbiB') - 8, { x: 0, y: -1160, z: 460, rx: 6, ry: 0 }),
    K(r('fbiB'), { x: 410, y: -1250, z: 430, rx: 6, ry: -8 }),
    K(r('parte') - 10, { x: 410, y: -1250, z: 460, rx: 6, ry: -7 }),
    K(r('parte'), { x: 0, y: -100, z: -250, rx: 5, ry: 0 }),
    K(r('inventada') - 8, { x: 0, y: -160, z: -230, rx: 5, ry: 0 }),
    K(r('inventada'), { x: -410, y: -1250, z: 380, rx: 6, ry: 8 }),
    K(r('cero') - 8, { x: -410, y: -1250, z: 420, rx: 6, ry: 7 }),
    K(r('cero'), { x: 0, y: -300, z: -400, rx: 0, ry: 0 }),
    K(len, { x: 0, y: -300, z: -380, rx: 0, ry: 0 }),
  ];
  return (
    <AbsoluteFill>
      <Camera keys={keys}>
        <PinCard />
        <Pin x={0} y={-940} />
        <String3D a={STRINGS[0][0]} b={STRINGS[0][1]} at={-100} />
        <String3D a={STRINGS[1][0]} b={STRINGS[1][1]} at={-100} />
        <Polaroid3D x={N.tempest[0]} y={N.tempest[1]} rz={-3} at={0} caption={IA} label="MIGRAÑA · TEMPEST"><Vid file={CLIPS.vector} /></Polaroid3D>
        <Polaroid3D x={N.asteroids[0]} y={N.asteroids[1]} rz={3} at={r('asteroids') - 4} caption="FOTO: JOHO345 · CC BY 4.0 · CABINETE ACTUAL, NO DE 1981" label="28 HORAS · ASTEROIDS"><Pic src={IMG.asteroids} pos="50% 50%" /></Polaroid3D>
        <String3D a={STRINGS[2][0]} b={STRINGS[2][1]} at={r('apuestas') - 6} />
        <CounterPlate x={N.counter[0]} y={N.counter[1]} at={r('apuestas') - 4} label="REDADAS · APUESTAS ILEGALES · SKEPTOID" to={10} />
        <String3D a={STRINGS[3][0]} b={STRINGS[3][1]} at={r('apuestas') + 26} />
        <Polaroid3D x={N.redada[0]} y={N.redada[1]} rz={-3} at={r('apuestas') + 30} caption={IA} label="LA REDADA"><Vid file={CLIPS.redada} pos="25% 50%" zoom={1.15} /></Polaroid3D>
        <String3D a={STRINGS[4][0]} b={STRINGS[4][1]} at={r('fbiA')} />
        <CrtBody x={N.monitor[0]} y={N.monitor[1]} s={0.5} z={4}>
          {showScores ? <HighScores /> : <Vid file={CLIPS.redada} pos="80% 50%" zoom={1.3} filter="grayscale(1) contrast(1.4) brightness(0.9)" />}
          {showScores ? null : <Osd top={24} left={28}>CAM 01 · ● REC</Osd>}
        </CrtBody>
        <String3D a={STRINGS[5][0]} b={STRINGS[5][1]} at={rec + 14} />
        <Polaroid3D x={N.records[0]} y={N.records[1]} w={380} h={470} rz={2} at={rec + 12} caption="ILUSTRACIÓN · INICIALES DE EJEMPLO" label="INICIALES · RÉCORDS" redLabel>
          <div style={{ width: 780, height: 854, transform: 'scale(0.47)', transformOrigin: '0 0' }}><HighScores /></div>
        </Polaroid3D>
        <String3D a={STRINGS[6][0]} b={STRINGS[6][1]} at={r('fbiB')} />
        <Polaroid3D x={N.mito[0]} y={N.mito[1]} rz={-3} at={r('fbiB') - 4} caption={IA} label="EL MITO · HOMBRES DE NEGRO" redLabel><Vid file={CLIPS.negro} pos="40% 50%" zoom={1.1} /></Polaroid3D>
        <String3D a={STRINGS[7][0]} b={STRINGS[7][1]} at={r('parte')} dur={16} />
        <Polaroid3D x={N.maqueta[0]} y={N.maqueta[1]} rz={3} at={r('parte') - 2} caption="MAQUETA · NO ES UNA MÁQUINA ORIGINAL · FOTO: DOCATRS (ROGUE SYNAPSE) · CC BY-SA 3.0" label="LO INVENTADO"><ErasingPhoto at={r('inventada') + 8} /></Polaroid3D>
        {f >= r('parte') ? <Obj w={420} h={80} x={0} y={-700} z={30}><div style={{ display: 'flex', justifyContent: 'center' }}><Dymo text="LA PARTE REAL" size={50} red /></div></Obj> : null}
      </Camera>
      {flash > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: flash, pointerEvents: 'none' }} /> : null}
      {f < r('cero') ? <Stamp text="INVENTADA" sub="LA MÁQUINA" at={r('inventada') + 8} x={560} y={820} rot={-9} size={130} /> : null}
      <Stamp text="0" sub="MÁQUINAS ENCONTRADAS" at={r('cero') + 4} x={560} y={560} rot={-8} size={190} />
    </AbsoluteFill>
  );
};

/** 5 · «ni revistas»: portadas que caen sobre la mesa y reciben el sello «SIN MENCIÓN». */
export const MagazineScene: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <Camera keys={[K(0, { y: -20, z: 60, rx: 44 }), K(len, { y: -20, z: 170, rx: 36 })]}>
      <MagazineDrop len={len} />
    </Camera>
  </AbsoluteFill>
);
