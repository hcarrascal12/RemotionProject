import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../growing/theme';

// Donation reel for the foundation: one idea per screen, no voice-over. Assets live in public/fundacion/ (not committed).
const FPS = 30;
const s2f = (s: number) => Math.round(s * FPS);
const OUTRO_SEC = 6.0;
const WHATSAPP = '319 325 8780';

// Box in the 1080x1920 frame that covers the inset face the source clip shows at top-left.
type Patch = { src: string; left: number; top: number; width: number; height: number };

type Shot =
  | { kind: 'photo'; dur: number; src: string; fit: 'cover' | 'blur'; main: string; small?: string }
  | { kind: 'video'; dur: number; src: string; main: string; patch?: Patch };

const SHOTS: Shot[] = [
  { kind: 'photo', dur: 2.6, src: 'foto-dos_ninas.jpg', fit: 'blur', main: 'Ellos nos esperan cada semana.' },
  {
    kind: 'video',
    dur: 5.5,
    src: 'clip-carro.mp4',
    main: 'Pero llegar hasta ellos también cuesta.',
    patch: { src: 'foto-pan2.jpg', left: 150, top: 24, width: 356, height: 472 },
  },
  { kind: 'photo', dur: 3.2, src: 'foto-estrella.jpg', fit: 'cover', main: '“Quiero ser doctora para cuidar a los enfermos”', small: 'Una de nuestras niñas' },
  { kind: 'photo', dur: 2.6, src: 'foto-meriendas.jpg', fit: 'blur', main: 'Y cada merienda les saca una sonrisa.' },
  { kind: 'video', dur: 5.6, src: 'clip-camino.mp4', main: 'Necesitamos transporte para llegar a cada comunidad.' },
  { kind: 'video', dur: 6.0, src: 'clip-voluntaria.mp4', main: 'Y transporte para nuestros voluntarios.' },
  { kind: 'photo', dur: 2.6, src: 'foto-pots.jpg', fit: 'blur', main: 'Ropa, juguetes y alimentos para cada comunidad.' },
  { kind: 'photo', dur: 2.6, src: 'foto-pan_nino.jpg', fit: 'cover', main: 'Meriendas para los niños.' },
  { kind: 'photo', dur: 2.6, src: 'foto-pan_hand.jpg', fit: 'cover', main: 'Almuerzo para nuestros voluntarios.' },
  { kind: 'photo', dur: 2.6, src: 'foto-estrellas.jpg', fit: 'blur', main: 'Materiales para jugar, aprender y crear.' },
  { kind: 'video', dur: 8.8, src: 'clip-nino-dios.mp4', main: 'Unos carritos de juguete, y que su familia sea bendecida por Dios.' },
];

const isVideoShot = (shot: Shot) => shot.kind === 'video';

// Frame ranges of every shot, computed once.
const LAYOUT = (() => {
  let start = 0;
  const shots = SHOTS.map((shot) => {
    const frames = s2f(shot.dur);
    const out = { shot, from: start, frames };
    start += frames;
    return out;
  });
  return { shots, videoFrames: start, outroFrames: s2f(OUTRO_SEC) };
})();
export const FD_TOTAL_FRAMES = LAYOUT.videoFrames + LAYOUT.outroFrames;

const fill: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' };

const Caption: React.FC<{ main: string; small?: string }> = ({ main, small }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, bottom: 250, textAlign: 'center' }}>
      <div
        style={{
          opacity: p,
          transform: `translateY(${(1 - p) * 30}px)`,
          fontFamily: FONT_TITLE,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.16,
          color: COLORS.cream,
          textShadow: '0 4px 24px rgba(0,0,0,0.55)',
        }}
      >
        {main}
      </div>
      {small && (
        <div style={{ marginTop: 22, opacity: p, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 38, color: COLORS.gold }}>{small}</div>
      )}
    </div>
  );
};

const ShotView: React.FC<{ shot: Shot; frames: number }> = ({ shot, frames }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 8, frames - 8, frames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = 1 + 0.07 * (frame / frames);

  let media: React.ReactNode;
  if (shot.kind === 'video') {
    // Original voices stay on; the music steps down under them (see FundacionReel).
    media = (
      <>
        <OffthreadVideo src={staticFile(`fundacion/${shot.src}`)} volume={1} style={{ ...fill, objectFit: 'cover' }} />
        {shot.patch && (
          <div
            style={{
              position: 'absolute',
              left: shot.patch.left,
              top: shot.patch.top,
              width: shot.patch.width,
              height: shot.patch.height,
              borderRadius: 18,
              overflow: 'hidden',
              border: `5px solid ${COLORS.cream}`,
              boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
            }}
          >
            <Img src={staticFile(`fundacion/${shot.patch.src}`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
      </>
    );
  } else if (shot.fit === 'cover') {
    media = <Img src={staticFile(`fundacion/${shot.src}`)} style={{ ...fill, objectFit: 'cover', transform: `scale(${zoom})` }} />;
  } else {
    // Landscape photo: blurred copy fills the 9:16 frame, sharp copy sits in the middle.
    media = (
      <>
        <Img src={staticFile(`fundacion/${shot.src}`)} style={{ ...fill, objectFit: 'cover', filter: 'blur(30px) brightness(0.55)' }} />
        <Img src={staticFile(`fundacion/${shot.src}`)} style={{ ...fill, objectFit: 'contain', transform: `scale(${zoom})` }} />
      </>
    );
  }

  return (
    <AbsoluteFill style={{ opacity: fade, background: COLORS.navy }}>
      <AbsoluteFill style={{ overflow: 'hidden' }}>{media}</AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(10,20,45,0) 45%, rgba(10,20,45,0.85) 100%)' }} />
      <Caption main={shot.main} small={shot.kind === 'photo' ? shot.small : undefined} />
    </AbsoluteFill>
  );
};

const Pop: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)` }}>{children}</div>;
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        background: `linear-gradient(160deg, ${COLORS.navy} 0%, ${COLORS.navyLight} 100%)`,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 80px',
        textAlign: 'center',
      }}
    >
      <Pop delay={10}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 80, lineHeight: 1.12, color: COLORS.cream }}>Esta labor no puede parar.</div>
      </Pop>
      <div style={{ height: 44 }} />
      <Pop delay={36}>
        <div style={{ fontFamily: FONT_SUB, fontWeight: 700, fontSize: 44, lineHeight: 1.35, color: COLORS.sky }}>
          Transporte · meriendas · almuerzos · juguetes · ropa · alimentos
        </div>
      </Pop>
      <div style={{ height: 52 }} />
      <Pop delay={70}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: COLORS.gold }}>Súmate como donante</div>
      </Pop>
      <div style={{ height: 22 }} />
      <Pop delay={92}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 52, color: COLORS.cream }}>WhatsApp {WHATSAPP}</div>
      </Pop>
      <div style={{ height: 56 }} />
      <Pop delay={120}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 40, color: COLORS.cream }}>Fundación Transformando mi Realidad</div>
      </Pop>
    </AbsoluteFill>
  );
};

// Music: fuller on photo scenes, lower under the clips with voices, faded in and out.
const VIDEO_RANGES = LAYOUT.shots.filter((s) => isVideoShot(s.shot)).map((s) => [s.from, s.from + s.frames] as const);
const musicVolume = (f: number) => {
  const underVoice = VIDEO_RANGES.some(([a, b]) => f >= a && f < b);
  const level = underVoice ? 0.16 : 0.5;
  return level * interpolate(f, [0, 20, FD_TOTAL_FRAMES - 45, FD_TOTAL_FRAMES], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

export const FundacionReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      {LAYOUT.shots.map(({ shot, from, frames }) => (
        <Sequence key={from} from={from} durationInFrames={frames}>
          <ShotView shot={shot} frames={frames} />
        </Sequence>
      ))}
      <Sequence from={LAYOUT.videoFrames} durationInFrames={LAYOUT.outroFrames}>
        <Outro />
      </Sequence>
      <Audio src={staticFile('fundacion/music-warm-light.mp3')} loop volume={musicVolume} />
    </AbsoluteFill>
  );
};
