import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Enter, Scene } from './plan';
import { CINE, cine, lin } from './theme';

// Scene timing and entrances. Scenes stay locked to the music: each one starts exactly at its `s`, and its entrance
// is centred on that second (half before, half after), so the previous scene keeps playing underneath until the
// entrance is done. No TransitionSeries: its overlaps would shift every later scene off the track.

/** Entrance length in seconds. */
export const ENTER_SECONDS: Record<Enter, number> = { cut: 0, fade: 0.8, wipe: 1.1, black: 1.4 };

/** Seconds before `s` that a scene's Sequence begins. */
export const leadOf = (scene: Scene) => ENTER_SECONDS[scene.enter] / 2;

/** Scene clock: seconds since the scene's `s` (negative during the entrance lead), its length, and absolute time. */
export const useSceneTime = (scene: Scene) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lead = leadOf(scene);
  const t = frame / fps - lead;
  return { t, dur: scene.e - scene.s, abs: scene.s + t, lead, frame, fps };
};

export const SceneShell: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => {
  const { t } = useSceneTime(scene);
  const d = ENTER_SECONDS[scene.enter];
  const h = d / 2;
  if (scene.enter === 'cut' || t >= h) return <AbsoluteFill>{children}</AbsoluteFill>;

  if (scene.enter === 'fade') {
    return <AbsoluteFill style={{ opacity: cine(t, -h, h) }}>{children}</AbsoluteFill>;
  }

  if (scene.enter === 'black') {
    // First half: black rises over the outgoing scene. Second half: this scene comes up out of the black, settling
    // from a slight zoom.
    const black = cine(t, -h, -h * 0.15);
    const up = cine(t, -h * 0.1, h);
    const scale = 1.035 - 0.035 * up;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: '#000', opacity: black }} />
        <AbsoluteFill style={{ opacity: up, transform: `scale(${scale})` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // wipe: a soft-edged mask sweeps left to right while the picture slides in a little, which reads as a directional
  // blur without the cost of a full-screen blur filter.
  const p = lin(t, -h, h);
  const eased = CINE(p);
  const edge = 22; // soft edge width, % of the frame
  const at = -edge + eased * (100 + edge * 2);
  const mask = `linear-gradient(90deg, #000 ${at - edge}%, rgba(0,0,0,0) ${at + edge}%)`;
  return (
    <AbsoluteFill
      style={{
        WebkitMaskImage: mask,
        maskImage: mask,
        transform: `translateX(${(1 - eased) * 40}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
