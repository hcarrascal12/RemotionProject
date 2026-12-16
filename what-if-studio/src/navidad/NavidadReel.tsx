import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_SUB, FONT_TITLE } from '../growing/theme';
import { Kinetic } from '../growing/components/HookOverlay';
import { EmotionalSubtitles } from '../growing/components/EmotionalSubtitles';
import { NAV_SUBTITLES } from './data/subtitles';
import { NAV_OVERLAY_FROM, NAV_HOOK_END_SEC, NAV_OUTRO_SEC, NAV_TOTAL_FRAMES, NAV_VIDEO_FRAMES, NAV_VIDEO_SEC, s2f } from './theme';

const VIDEO = staticFile('navidad-v2.mp4');
const grade = 'contrast(1.05) saturate(1.1) brightness(1.02)';

// Hook 0 - 4.2 s: curiosity gap over the first question of the video.
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const END = s2f(NAV_HOOK_END_SEC);
  const exit = interpolate(frame, [END - 12, END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tagIn = spring({ frame: frame - Math.round(2.6 * fps), fps, config: { damping: 11, stiffness: 160 } });
  const pulse = 1 + 0.04 * Math.sin(frame * 0.35);
  return (
    <>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 560, opacity: 1 - exit, background: 'linear-gradient(to bottom, rgba(10,20,45,0.8), rgba(10,20,45,0))' }} />
      <div style={{ position: 'absolute', top: 120, left: 60, right: 60, opacity: 1 - exit, transform: `translateY(${-exit * 40}px)` }}>
        <Kinetic text="Le preguntamos a estos niños qué querían en Navidad…" start={6} size={72} gold="Navidad" />
        <div style={{ height: 26 }} />
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              padding: '14px 30px',
              borderRadius: 999,
              background: COLORS.gold,
              fontFamily: FONT_TITLE,
              fontWeight: 800,
              fontSize: 36,
              color: COLORS.navy,
              boxShadow: '0 10px 30px rgba(244,185,66,0.45)',
              opacity: Math.min(1, tagIn),
              transform: `scale(${interpolate(tagIn, [0, 1], [0.4, 1]) * pulse})`,
            }}
          >
            Escucha hasta el final 💛
          </div>
        </div>
      </div>
    </>
  );
};

// Covers the CapCut watermark that sits at the top-left of the source picture.
export const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        position: 'absolute',
        top: 52,
        left: 28,
        padding: '14px 26px',
        borderRadius: 999,
        background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(12px)',
        fontFamily: FONT_TITLE,
        fontWeight: 800,
        fontSize: 28,
        letterSpacing: 2,
        color: COLORS.navy,
        opacity: inP,
        transform: `translateX(${interpolate(inP, [0, 1], [-30, 0])}px)`,
      }}
    >
      🎄 NAVIDAD CON PROPÓSITO
    </div>
  );
};

const Pop: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)` }}>{children}</div>;
};

// Last 6.4 s: the ask. Ends on the foundation name. `whatsapp` adds a contact line before the name.
export const Outro: React.FC<{ whatsapp?: string }> = ({ whatsapp }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fadeIn, background: `linear-gradient(160deg, ${COLORS.navy} 0%, ${COLORS.navyLight} 100%)`, alignItems: 'center', justifyContent: 'center', padding: '0 80px', textAlign: 'center' }}>
      <Pop delay={12}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 84, lineHeight: 1.12, color: COLORS.cream }}>Ellos siguen soñando.</div>
      </Pop>
      <div style={{ height: 40 }} />
      <Pop delay={34}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: COLORS.gold }}>¿Y tú los ayudas a cumplirlo?</div>
      </Pop>
      <div style={{ height: 40 }} />
      <Pop delay={60}>
        <div style={{ fontFamily: FONT_SUB, fontWeight: 700, fontSize: 44, lineHeight: 1.3, color: COLORS.sky }}>Dona ropa · juguetes · sé voluntario</div>
      </Pop>
      {whatsapp && (
        <>
          <div style={{ height: 48 }} />
          <Pop delay={84}>
            <div style={{ fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 52, lineHeight: 1.2, color: COLORS.gold }}>WhatsApp {whatsapp}</div>
          </Pop>
        </>
      )}
      <div style={{ height: 56 }} />
      <Pop delay={whatsapp ? 108 : 84}>
        <div style={{ fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 40, color: COLORS.cream }}>Fundación Transformando mi Realidad</div>
      </Pop>
    </AbsoluteFill>
  );
};

// Music: 0.30 in the intro and outro, ducked to 0.10 while someone speaks.
const speakingAt = (f: number) =>
  Math.max(
    0,
    ...NAV_SUBTITLES.map((s) =>
      interpolate(f, [s2f(s.startSec) - 6, s2f(s.startSec), s2f(s.endSec), s2f(s.endSec) + 9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    ),
  );
const musicVolume = (f: number) => (0.3 - 0.2 * speakingAt(f)) * interpolate(f, [0, 20, NAV_TOTAL_FRAMES - 45, NAV_TOTAL_FRAMES], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const NavidadReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = 1.02 + 0.015 * Math.sin(frame / 38);
  const progress = Math.min(1, frame / NAV_VIDEO_FRAMES);
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <Sequence from={0} durationInFrames={NAV_VIDEO_FRAMES}>
        <AbsoluteFill>
          {/* source is vertical 9:16 (720x1280): full frame, slow push-in */}
          <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
            <OffthreadVideo
              src={VIDEO}
              muted
              endAt={NAV_VIDEO_FRAMES}
              style={{ width: '100%', height: '100%', objectFit: 'cover', filter: grade }}
            />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,40,75,0.45), rgba(20,40,75,0) 22%, rgba(20,40,75,0) 62%, rgba(20,40,75,0.7))' }} />
          <div style={{ position: 'absolute', top: 0, left: 0, height: 8, width: `${progress * 100}%`, background: COLORS.sky, boxShadow: `0 0 14px ${COLORS.sky}` }} />
          <Sequence from={0} durationInFrames={s2f(NAV_HOOK_END_SEC)} layout="none">
            <Hook />
          </Sequence>
          <Badge />
          {/* from 88 s the source shows its own \"Comunícate con nosotros\" box at the bottom: captions move up */}
          <EmotionalSubtitles items={NAV_SUBTITLES.filter((c) => c.startSec < NAV_OVERLAY_FROM)} bottom={300} size={54} />
          <EmotionalSubtitles items={NAV_SUBTITLES.filter((c) => c.startSec >= NAV_OVERLAY_FROM)} bottom={880} size={54} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={s2f(NAV_VIDEO_SEC)} durationInFrames={s2f(NAV_OUTRO_SEC)}>
        <Outro />
      </Sequence>

      <Audio src={staticFile('navidad-voz-v2.mp3')} volume={1} />
      <Audio src={staticFile('music-emotional.mp3')} loop volume={musicVolume} />
    </AbsoluteFill>
  );
};
