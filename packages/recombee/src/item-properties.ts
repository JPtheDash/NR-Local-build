export type RecombeePropertyType =
  | "int"
  | "double"
  | "string"
  | "boolean"
  | "timestamp"
  | "set"
  | "image"
  | "imageList";

// Source of truth for the Recombee item schema: the sync-properties CLI
// (apps/recombee) reconciles the database to these properties, and every
// per-type mapper (map-article, map-series, map-magazine-issue, map-event) is
// typed against the keys so schema/mapper drift fails to compile.
//
// Recombee has a single global item schema shared by every content type; the
// `cmsContentType` discriminator tells scenarios which type an item is, and
// most type-specific properties are simply null on items of other types.
export const itemProperties = {
  // The Sanity `_type` of the source document: lets scenarios filter, boost, or
  // diversify by content type across the shared item space.
  cmsContentType: "string",

  // — Shared across all content types —
  title: "string",
  url: "string",
  image: "image",
  // Sets of immutable Sanity _ids, not editor-mutable labels (renames don't re-sync).
  topics: "set",
  // Person _ids of the people responsible (article byline / series hosts).
  authors: "set",
  // JSON array of { id, name, slug } — a single string because Recombee sets
  // preserve neither byline order nor the per-author field pairing.
  bylines: "string",
  summaryDek: "string",
  bodyText: "string",
  // Article publication date / series launch date / issue cover date / event
  // start — the single recency signal recency scenarios rank on.
  published: "timestamp",
  // Deactivated (not deleted) items keep training the models; scenarios filter
  // on active == true. Archived series and unpublished events are inactive.
  active: "boolean",
  updatedAt: "timestamp",

  // — Article —
  // article | video | podcast — lets scenarios filter or boost by content type.
  articleType: "string",
  // The section reference _id, not its title — titles are editor-mutable and
  // renames don't fire article webhooks, so stored labels would go stale.
  sectionId: "string",
  // Stable tag `value`s (the editor-defined slug), not the display `label`.
  tags: "set",
  // Estimated reading time in minutes — lets scenarios filter or boost by length.
  readingTime: "int",
  extendedDek: "string",
  mobileSummaryDek: "string",
  whyThisMatters: "string",
  // The accessLevel reference _id, not its title (editor-mutable, no webhook).
  accessLevelId: "string",
  // Derived from accessLevel->entitlementCode at sync time; a code change on
  // the accessLevel doc only propagates when each article re-syncs.
  isPaidContent: "boolean",
  isThinkpiece: "boolean",
  isArchival: "boolean",
  showDonationCta: "boolean",
  breakingUntil: "timestamp",
  noIndex: "boolean",
  magazineIssueOrder: "int",
  magazineStartPage: "int",
  magazineIssueId: "string",
  magazineSectionId: "string",

  // — Article media (video / podcast) —
  duration: "string",
  guests: "set",
  transcript: "string",
  presenterId: "string",
  episodeNumber: "int",
  podcastSeriesId: "string",
  videoSeriesId: "string",
  audioUrl: "string",
  featuredPodcastUrl: "string",
  featuredVideoUrl: "string",
  mediaVideoUrl: "string",

  // — Video / podcast series —
  seriesStatus: "string",

  // — Magazine issue —
  volume: "int",
  issueNumber: "int",
  featuredArticleIds: "set",

  // — Event —
  eventStartAt: "timestamp",
  eventEndAt: "timestamp",
  location: "string",
  venue: "string",
  isPublic: "boolean",

  // — Person —
  // The person's role/job title; their _id also appears in the `authors` set of
  // the articles and series they are credited on.
  personRole: "string",
} as const satisfies Record<string, RecombeePropertyType>;

export type ItemPropertyName = keyof typeof itemProperties;
