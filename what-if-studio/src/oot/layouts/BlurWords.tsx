import React, { useMemo } from 'react';
import { FONT, cine } from '../theme';
import { tokenize } from '../script';

// Words arriving one by one, each from a soft blur to sharp, while the line's letter-spacing slowly closes from
// 0.12em to 0.02em. *Starred* words land in gold italics. The blur sits on single words, never on the whole frame,
// so it stays cheap.

type Props = {
  text: string;
  /** Seconds since the line started. */
  t: number;
  size: number;
  color: string;
  accent: string;
  /** Seconds between words. */
  perWord?: number;
  align?: 'center' | 'left';
  /** 0..1 dims the whole line (older lines on the page). */
  dim?: number;
};

export const BlurWords: React.FC<Props> = ({ text, t, size, color, accent, perWord = 0.12, align = 'center', dim = 0 }) => {
  const tokens = useMemo(() => tokenize(text), [text]);
  const spacing = 0.12 - 0.1 * cine(t, 0, 1.6);
  return (
    <div
      style={{
        fontFamily: FONT.serif,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.18,
        color,
        textAlign: align,
        letterSpacing: `${spacing}em`,
        opacity: 1 - dim * 0.65,
        textShadow: '0 2px 24px rgba(0,0,0,0.55)',
      }}
    >
      {tokens.map((tok, i) => {
        const k = cine(t, i * perWord, i * perWord + 0.7);
        return (
          <React.Fragment key={i}>
            {i && !tok.glue ? ' ' : null}
            <span
              style={{
                display: 'inline-block',
                opacity: k,
                filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
                transform: `translateY(${(1 - k) * 10}px)`,
                fontStyle: tok.key ? 'italic' : 'normal',
                color: tok.key ? accent : undefined,
              }}
            >
              {tok.w}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
