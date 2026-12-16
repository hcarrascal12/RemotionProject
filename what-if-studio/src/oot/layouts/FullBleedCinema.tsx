import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Credit, Footage, Grade } from '../Footage';
import type { FullScene } from '../plan';
import { useSceneTime } from '../SceneShell';
import { themeAt } from '../atmosphere';
import { FONT, cine } from '../theme';
import { BlurWords } from './BlurWords';

// Layout 1: the picture fills the frame. For the emotional peaks (Deku Tree, Master Sword, Navi leaving, the last
// forest). A slow Ken Burns from 1.0 to 1.06 across the whole scene, the act's grade, a soft vignette.

export const FullBleedCinema: React.FC<{ scene: FullScene }> = ({ scene }) => {
  const { t, dur, lead, abs } = useSceneTime(scene);
  const th = themeAt(abs);
  const k = Math.min(1, Math.max(0, (t + lead) / (dur + lead * 2)));
  const scale = 1 + 0.06 * k;
  // Drift towards one side, alternating by scene so consecutive full-bleeds do not move alike.
  const dir = scene.id.charCodeAt(scene.id.length - 1) % 2 ? 1 : -1;
  const x = dir * 14 * k;
  const title = scene.title;
  const tt = title ? t + scene.s - title.s : -1;
  const titleOn = title ? cine(tt, 0, 1.6) : 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Footage clip={scene.clip} lead={lead} transform={`translateX(${x}px) scale(${scale})`} />
      <Grade tint={th.grade} />
      {title ? (
        <>
          {/* Darken the picture under the question so it reads, then hold. */}
          <AbsoluteFill style={{ background: 'rgba(0,0,0,0.5)', opacity: titleOn }} />
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 220px' }}>
            <BlurWords text={title.text} t={tt} size={84} color="#f6f1e6" accent={th.accent} perWord={0.14} />
            {title.sub ? (
              <div
                style={{
                  marginTop: 42,
                  fontFamily: FONT.label,
                  fontWeight: 600,
                  fontSize: 20,
                  letterSpacing: `${0.6 - 0.25 * cine(tt, 1.8, 3.4)}em`,
                  color: th.accent,
                  opacity: cine(tt, 1.8, 3.4),
                  textTransform: 'uppercase',
                }}
              >
                {title.sub}
              </div>
            ) : null}
          </AbsoluteFill>
        </>
      ) : null}
      <Credit text={scene.clip.credit} />
    </AbsoluteFill>
  );
};
