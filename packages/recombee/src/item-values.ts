import type { ItemPropertyName } from "./item-properties";

export type ItemValue = string | number | boolean | string[] | null;

// Keyed to item-properties.ts so a mapped field without a property definition
// (or a property that no mapper writes) is a compile error. The factory below
// is a Record over the same keys, so adding a property without defaulting it
// here also fails to compile.
export type ItemValues = Record<ItemPropertyName, ItemValue>;

// Every property defaulted here; each per-type mapper spreads this and sets only
// the properties meaningful for its content type. Recombee's SetItemValues
// accepts null (clearing the property), so type-specific fields stay empty on
// items of other types rather than going stale.
export const emptyItemValues = (): ItemValues => ({
  cmsContentType: null,
  title: null,
  url: null,
  image: null,
  topics: [],
  authors: [],
  bylines: "[]",
  summaryDek: null,
  bodyText: null,
  published: null,
  active: true,
  updatedAt: null,
  articleType: null,
  sectionId: null,
  tags: [],
  readingTime: null,
  extendedDek: null,
  mobileSummaryDek: null,
  whyThisMatters: null,
  accessLevelId: null,
  isPaidContent: null,
  isThinkpiece: null,
  isArchival: null,
  showDonationCta: null,
  breakingUntil: null,
  noIndex: null,
  magazineIssueOrder: null,
  magazineStartPage: null,
  magazineIssueId: null,
  magazineSectionId: null,
  duration: null,
  guests: [],
  transcript: null,
  presenterId: null,
  episodeNumber: null,
  podcastSeriesId: null,
  videoSeriesId: null,
  audioUrl: null,
  featuredPodcastUrl: null,
  featuredVideoUrl: null,
  mediaVideoUrl: null,
  seriesStatus: null,
  volume: null,
  issueNumber: null,
  featuredArticleIds: [],
  eventStartAt: null,
  eventEndAt: null,
  location: null,
  venue: null,
  isPublic: null,
  personRole: null,
});

// Recombee items are deactivated rather than deleted so their interaction
// history keeps training the models; scenarios filter on 'active' == true.
// updatedAt is stamped with the relay's wall clock here (the published doc is
// gone, so there is no _updatedAt to carry) — it records when the deactivation
// synced, which is what reconciliation and audits need.
export const deactivatedItemValues = (): Partial<ItemValues> => ({
  active: false,
  updatedAt: new Date().toISOString(),
});
