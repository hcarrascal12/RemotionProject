import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES, TAGS } from './plan';
import { LINES, TOKENS, lineAt } from './script';
import { themeAt } from './atmosphere';
import { FONT, cine } from './theme';

// Overlays above the scenes: documentary tags ("Mi lectura", "Según Hyrule Historia") and the captions.

/** A discreet label in the top-right corner: a rule draws in, the words fade up, and both leave cleanly. */
export const EditorialTags: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tag = TAGS.find((g) => t >= g.s && t < g.e);
  if (!tag) return null;
  const th = themeAt(t);
  const line = cine(t, tag.s, tag.s + 0.7) * (1 - cine(t, tag.e - 0.6, tag.e));
  const text = cine(t, tag.s + 0.35, tag.s + 1.1) * (1 - cine(t, tag.e - 0.8, tag.e - 0.2));
  return (
    <div style={{ position: 'absolute', top: 58, right: 84, display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 90 * line, height: 1, background: th.accent, opacity: 0.8 }} />
      <div
        style={{
          fontFamily: FONT.serif,
          fontStyle: 'italic',
          fontSize: 30,
          color: th.accent,
          opacity: text,
          letterSpacing: `${0.06 - 0.04 * text}em`,
          textShadow: '0 1px 14px rgba(0,0,0,0.8)',
        }}
      >
        {tag.text}
      </div>
    </div>
  );
};

/** Is the caption layer hidden at second t? Hidden during quotes (the words are the caption) and under the closing
 *  question. Chapter transitions keep it: the next act's first line plays over them. */
const captionsHidden = (t: number) => {
  const sc = SCENES.find((s) => t >= s.s && t < s.e);
  if (sc?.layout === 'quote') return true;
  return sc?.layout === 'full' && !!sc.title && t >= sc.title.s - 0.2;
};

/** Captions: clean serif over a soft foot gradient, no box. Highlighted words in gold italics. */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const i = lineAt(t);
  const hidden = captionsHidden(t);
  const th = themeAt(t);
  const line = i >= 0 ? LINES[i] : null;
  const k = line ? cine(t, line.s, line.s + 0.35) * (1 - cine(t, line.e - 0.25, line.e)) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(0,0,0,0.5) 100%)', opacity: hidden ? 0 : 1 }}
      />
      {line && !hidden ? (
        <div
          style={{
            position: 'absolute',
            left: 210,
            right: 210,
            bottom: 92,
            textAlign: 'center',
            fontFamily: FONT.serif,
            fontWeight: 500,
            fontSize: 46,
            lineHeight: 1.25,
            color: '#f4efe4',
            opacity: k,
            transform: `translateY(${(1 - k) * 6}px)`,
            textShadow: '0 2px 16px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)',
          }}
        >
          {TOKENS[i].map((tok, j) => (
            <React.Fragment key={j}>
              {j && !tok.glue ? ' ' : null}
              <span style={tok.key ? { fontStyle: 'italic', color: th.accent } : undefined}>{tok.w}</span>
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
