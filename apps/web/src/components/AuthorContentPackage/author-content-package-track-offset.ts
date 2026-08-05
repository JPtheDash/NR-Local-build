import type { CSSProperties } from "react";

const SLIDE_WIDTH = "var(--author-slide-width)";

/**
 * Positions the track exactly where embla would, so the server-rendered paint
 * survives hydration. `slack` is the space left once every slide is laid out:
 * positive when the row fits, and half of it centers the row. Negative means
 * the row overflows, where embla centers the slide at `startIndex` instead —
 * half a slide right of the row's own center whenever the count is even. The
 * clamp saturates as soon as `slack` turns negative, so that half slide is
 * added only in the overflowing case.
 */
export const authorTrackOffsetStyle = (slideCount: number) => {
  const slack = `((100% - ${String(slideCount)} * ${SLIDE_WIDTH}) / 2)`;
  const nudge = slideCount % 2 === 0 ? `${SLIDE_WIDTH} / 2` : "0px";

  return {
    marginInlineStart: `calc(${slack} + clamp(0px, ${slack} * -1000, ${nudge}))`,
  } satisfies CSSProperties;
};
