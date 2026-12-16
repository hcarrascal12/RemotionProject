import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { COLORS } from '../../growing/theme';
import { EmotionalSubtitles } from '../../growing/components/EmotionalSubtitles';
import { Badge, Hook, Outro } from '../NavidadReel';
import { s2f } from '../theme';
import { CORTO_SUBTITLES } from './data/subtitles';
import {
  CORTO_HOOK_END_SEC,
  CORTO_OUTRO_SEC,
  CORTO_OVERLAY_FROM,
  CORTO_TOTAL_FRAMES,
  CORTO_VIDEO_FRAMES,
  CORTO_WHATSAPP,
} from './theme';

const VIDEO = staticFile('navidad-corto.mp4');
const grade = 'contrast(1.05) saturate(1.1) brightness(1.02)';

// Music: 0.30 in the intro and outro, ducked to 0.10 while someone speaks.
const speakingAt = (f: number) =>
  Math.max(
    0,
    ...CORTO_SUBTITLES.map((s) =>
      interpolate(f, [s2f(s.startSec) - 6, s2f(s.startSec), s2f(s.endSec), s2f(s.endSec) + 9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    ),
  );
const musicVolume = (f: number) =>
  (0.3 - 0.2 * speakingAt(f)) * interpolate(f, [0, 20, CORTO_TOTAL_FRAMES - 45, CORTO_TOTAL_FRAMES], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const NavidadCorto: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = 1.02 + 0.015 * Math.sin(frame / 38);
  const progress = Math.min(1, frame / CORTO_VIDEO_FRAMES);
  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <Sequence from={0} durationInFrames={CORTO_VIDEO_FRAMES}>
        <AbsoluteFill>
          <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
            <OffthreadVideo src={VIDEO} muted endAt={CORTO_VIDEO_FRAMES} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: grade }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,40,75,0.45), rgba(20,40,75,0) 22%, rgba(20,40,75,0) 62%, rgba(20,40,75,0.7))' }} />
          <div style={{ position: 'absolute', top: 0, left: 0, height: 8, width: `${progress * 100}%`, background: COLORS.sky, boxShadow: `0 0 14px ${COLORS.sky}` }} />
          <Sequence from={0} durationInFrames={s2f(CORTO_HOOK_END_SEC)} layout="none">
            <Hook />
          </Sequence>
          <Badge />
          <EmotionalSubtitles items={CORTO_SUBTITLES.filter((c) => c.startSec < CORTO_OVERLAY_FROM)} bottom={300} size={54} />
          <EmotionalSubtitles items={CORTO_SUBTITLES.filter((c) => c.startSec >= CORTO_OVERLAY_FROM)} bottom={880} size={54} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={CORTO_VIDEO_FRAMES} durationInFrames={s2f(CORTO_OUTRO_SEC)}>
        <Outro whatsapp={CORTO_WHATSAPP} />
      </Sequence>

      <Audio src={staticFile('navidad-corto-voz.mp3')} volume={1} />
      <Audio src={staticFile('music-emotional.mp3')} loop volume={musicVolume} />
    </AbsoluteFill>
  );
};
