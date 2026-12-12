import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EmotionalSubtitles } from './components/EmotionalSubtitles';
import { HookOverlay } from './components/HookOverlay';
import { InstitutionalOutro } from './components/InstitutionalOutro';
import { ProgramBadge } from './components/ProgramBadge';
import { COLORS, OUTRO_START_SEC, sec, TOTAL_FRAMES, VIDEO_FRAMES } from './theme';

export type GrowingProps = { enableBgMusic: boolean };

const Vignettes: React.FC = () => (
  <>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 520, background: 'linear-gradient(to bottom, rgba(20,40,75,0.35), rgba(20,40,75,0))' }} />
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 700, background: 'linear-gradient(to top, rgba(20,40,75,0.35), rgba(20,40,75,0))' }} />
  </>
);

export const GrowingWithPurposeVideo: React.FC<GrowingProps> = ({ enableBgMusic }) => {
  const OUTRO_FROM = sec(OUTRO_START_SEC);
  // Ducking: 0.12 under the voices, 0.35 in the outro, fade out over the last second.
  const musicVolume = (f: number) =>
    interpolate(f, [0, 30, OUTRO_FROM - 15, OUTRO_FROM + 15, TOTAL_FRAMES - 30, TOTAL_FRAMES], [0, 0.12, 0.12, 0.35, 0.35, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      {/* trimmed at 55.0 s: the CapCut end card never plays */}
      <Sequence from={0} durationInFrames={VIDEO_FRAMES}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile('video_1.mp4')}
            endAt={VIDEO_FRAMES}
            volume={(f) => interpolate(f, [VIDEO_FRAMES - 15, VIDEO_FRAMES], [1, 0], { extrapolateLeft: 'clamp' })}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.04) saturate(1.08) brightness(1.02)' }}
          />
          <Vignettes />
          <Sequence from={0} durationInFrames={sec(4.0)} layout="none">
            <HookOverlay />
          </Sequence>
          <ProgramBadge />
          <EmotionalSubtitles />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={OUTRO_FROM} durationInFrames={TOTAL_FRAMES - OUTRO_FROM}>
        <InstitutionalOutro />
      </Sequence>

      {enableBgMusic ? <Audio src={staticFile('music-emotional.mp3')} volume={musicVolume} /> : null}
    </AbsoluteFill>
  );
};
