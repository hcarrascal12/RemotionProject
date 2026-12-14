import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { COLORS } from '../growing/theme';
import { EmotionalSubtitles } from '../growing/components/EmotionalSubtitles';
import { ZG_SUBTITLES } from './data/subtitles';
import { ZGHook } from './components/ZGHook';
import { ZGBadge } from './components/ZGBadge';
import { ZGOutro } from './components/ZGOutro';
import { WHITE_BARS, ZG_FPS, ZG_HOOK_END_SEC, ZG_OUTRO_START_SEC, ZG_TOTAL_FRAMES, ZG_VIDEO_FRAMES } from './theme';

const s2f = (s: number) => Math.round(s * ZG_FPS);
const K = 1.5; // source 720x1280 -> 1080x1920
const VIDEO = staticFile('zerogravity.mp4');
const grade = 'contrast(1.04) saturate(1.1) brightness(1.02)';

const Vignettes: React.FC = () => (
  <>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 520, background: 'linear-gradient(to bottom, rgba(20,40,75,0.35), rgba(20,40,75,0))' }} />
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 700, background: 'linear-gradient(to top, rgba(20,40,75,0.35), rgba(20,40,75,0))' }} />
  </>
);

export const ZeroGravityReel: React.FC<{ enableBgMusic: boolean }> = ({ enableBgMusic }) => {
  const frame = useCurrentFrame();
  const zoom = 1.04 + 0.025 * Math.sin(frame / 38);
  const progress = Math.min(1, frame / ZG_VIDEO_FRAMES);
  const OUTRO = s2f(ZG_OUTRO_START_SEC);

  // clip the picture while a letterboxed (white bars) clip is on screen
  const bar = WHITE_BARS.find((b) => frame >= s2f(b.from) && frame < s2f(b.to));
  const clip = bar ? `inset(${bar.top * K + 6}px 0px ${bar.bottom * K + 6}px 0px)` : undefined;

  // the video's own sound (cheers) only plays from ~52 s: duck the music there
  const music = (f: number) =>
    interpolate(f, [0, 30, s2f(51), s2f(52.2), s2f(58.3), OUTRO + 30, ZG_TOTAL_FRAMES - 45, ZG_TOTAL_FRAMES], [0, 0.5, 0.5, 0.14, 0.14, 0.5, 0.5, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill style={{ background: COLORS.navy }}>
      <Sequence from={0} durationInFrames={ZG_VIDEO_FRAMES}>
        <AbsoluteFill>
          {WHITE_BARS.map((b, i) => (
            <Sequence key={i} from={s2f(b.from)} durationInFrames={s2f(b.to) - s2f(b.from)} layout="none">
              <AbsoluteFill>
                <OffthreadVideo
                  src={VIDEO}
                  startFrom={s2f(b.from)}
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.5)', filter: 'blur(36px) brightness(0.8) saturate(1.2)' }}
                />
              </AbsoluteFill>
            </Sequence>
          ))}
          <OffthreadVideo
            src={VIDEO}
            endAt={ZG_VIDEO_FRAMES}
            volume={(f) => interpolate(f, [ZG_VIDEO_FRAMES - 15, ZG_VIDEO_FRAMES], [1, 0], { extrapolateLeft: 'clamp' })}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, clipPath: clip, filter: grade }}
          />
          <Vignettes />
          <div style={{ position: 'absolute', top: 0, left: 0, height: 8, width: `${progress * 100}%`, background: COLORS.sky, boxShadow: `0 0 14px ${COLORS.sky}` }} />
          <Sequence from={0} durationInFrames={s2f(ZG_HOOK_END_SEC)} layout="none">
            <ZGHook />
          </Sequence>
          <ZGBadge />
          <EmotionalSubtitles items={ZG_SUBTITLES} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={OUTRO} durationInFrames={ZG_TOTAL_FRAMES - OUTRO}>
        <ZGOutro />
      </Sequence>

      {enableBgMusic ? <Audio src={staticFile('music-zerogravity.mp3')} volume={music} /> : null}
    </AbsoluteFill>
  );
};
