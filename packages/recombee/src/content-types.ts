// The Sanity document `_type`s synced into Recombee. Stored verbatim on each
// item as the `cmsContentType` property so scenarios can filter, boost, or
// diversify across the shared item space.
export const CONTENT_TYPES = [
  "article",
  "magazineIssue",
  "videoSeries",
  "podcastSeries",
  "events",
  "person",
  "topic",
  "section",
] as const;

export type CmsContentType = (typeof CONTENT_TYPES)[number];

const CONTENT_TYPES_SET: ReadonlySet<string> = new Set(CONTENT_TYPES);

export const isCmsContentType = (value: unknown): value is CmsContentType =>
  typeof value === "string" && CONTENT_TYPES_SET.has(value);
