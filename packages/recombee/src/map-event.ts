import type { EVENT_SYNC_QUERY_RESULT } from "@nr/sanity/types";

import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";
import { orFalse } from "./map-helpers";

export type EventSync = NonNullable<EVENT_SYNC_QUERY_RESULT>;

// Relative on purpose: consumers resolve against whichever host serves them.
const buildUrl = (externalSlug: string | null) =>
  externalSlug ? `/events/${externalSlug}` : null;

export const mapEventToItemValues = (event: EventSync): ItemValues => ({
  ...emptyItemValues(),
  cmsContentType: "events",
  title: event.title,
  url: buildUrl(event.externalSlug),
  summaryDek: event.summaryDek,
  bodyText: event.bodyText,
  // Start time is the event's recency signal; falls back to creation time.
  published: event.startAt ?? event._createdAt,
  eventStartAt: event.startAt,
  eventEndAt: event.endAt,
  location: event.location,
  venue: event.venue,
  isPublic: orFalse(event.isPublic),
  // Unpublished events stay in Recombee for model training but drop out of
  // active-filtered scenarios.
  active: orFalse(event.isPublished),
  updatedAt: event._updatedAt,
});
