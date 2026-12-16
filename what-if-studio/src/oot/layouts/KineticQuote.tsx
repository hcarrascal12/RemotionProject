import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Footage } from '../Footage';
import { AmbientParticles, themeAt } from '../atmosphere';
import { lineByStart, type QuoteScene } from '../plan';
import { useSceneTime } from '../SceneShell';
import { LINES } from '../script';
import { cine } from '../theme';
import { BlurWords } from './BlurWords';

// Layout 3: the essay's turning points as large serif type over an atmospheric field. Each line arrives word by word
// from blur to sharp at the second it starts in the script; older lines on the same page dim. Pages cross-dissolve.
// The captions layer stays hidden here: the words on screen are the caption.

export const KineticQuote: React.FC<{ scene: QuoteScene }> = ({ scene }) => {
  const { t, abs, lead } = useSceneTime(scene);
  const th = themeAt(abs);
  const pages = scene.pages.map((p) => p.map(lineByStart));
  // Current page: the last one whose first line has started (the first page shows from the scene's start).
  let pi = 0;
  for (let i = 0; i < pages.length; i++) if (LINES[pages[i][0]].s - 0.3 <= abs) pi = i;
  return (
    <AbsoluteFill>
      {scene.clip ? (
        <Footage clip={scene.clip} lead={lead} blurred transform="scale(1.2)" style={{ opacity: 0.12 }} />
      ) : null}
      <AmbientParticles density={0.8} seed={7} opacity={0.9} at={abs} />
      {pages.map((page, i) => {
        if (Math.abs(i - pi) > 1) return null;
        const start = LINES[page[0]].s;
        const next = pages[i + 1] ? LINES[pages[i + 1][0]].s : scene.e + 1;
        // Fade in over the first half second; fade out (with a soft blur) as the next page arrives.
        const inK = i === 0 ? 1 : cine(abs, start - 0.3, start + 0.2);
        const outK = cine(abs, next - 0.5, next - 0.05);
        const k = inK * (1 - outK);
        if (k <= 0) return null;
        const chars = page.reduce((n, li) => n + LINES[li].t.length, 0);
        const size = chars > 110 ? 62 : chars > 70 ? 72 : 86;
        return (
          <AbsoluteFill
            key={i}
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              padding: '0 230px',
              opacity: k,
              filter: outK > 0 ? `blur(${outK * 6}px)` : undefined,
            }}
          >
            {page.map((li, j) => {
              const line = LINES[li];
              const later = page[j + 1] !== undefined && LINES[page[j + 1]].s <= abs;
              return (
                <div key={li} style={{ marginTop: j ? size * 0.35 : 0 }}>
                  <BlurWords
                    text={line.t}
                    t={abs - line.s}
                    size={size}
                    color="#f4efe4"
                    accent={th.accent}
                    perWord={Math.min(0.16, (line.e - line.s) * 0.5 / Math.max(1, line.t.split(' ').length))}
                    dim={later ? cine(abs, LINES[page[j + 1]].s, LINES[page[j + 1]].s + 0.8) : 0}
                  />
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })}
      {/* Hairline under the text block, drawing out from the centre: a quiet anchor for the eye. */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 90 * cine(t, 0.4, 2),
          width: 180 * cine(t, 0.4, 2),
          top: 860,
          height: 1,
          background: th.accent,
          opacity: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};
