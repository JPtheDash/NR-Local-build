// Every literal top-level app route folder (apps/web/src/app/(app)/**, plus
// the sibling route groups). A section slug — or any future static-page slug
// served from the same dynamic root segment — must never collide with one of
// these, or that route becomes unreachable.
export const RESERVED_TOP_LEVEL_SEGMENTS = [
  "authors",
  "topics",
  "tags",
  "videos",
  "podcasts",
  "magazine",
  "checkout",
  "feed",
  "sign-in",
  "sign-up",
  "studio",
  "subscribe",
  "frequently-asked-questions",
  "pdf-bundle",
  "welcome",
  "offline",
  "api",
] as const;

export const isReservedTopLevelSegment = (slug: string): boolean =>
  RESERVED_TOP_LEVEL_SEGMENTS.includes(
    slug as (typeof RESERVED_TOP_LEVEL_SEGMENTS)[number],
  );
