import {
  ARTICLE_SYNC_QUERY,
  EVENT_SYNC_QUERY,
  MAGAZINE_ISSUE_SYNC_QUERY,
  PERSON_SYNC_QUERY,
  PODCAST_SERIES_SYNC_QUERY,
  SECTION_SYNC_QUERY,
  TOPIC_SYNC_QUERY,
  VIDEO_SERIES_SYNC_QUERY,
} from "@nr/sanity/queries";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";

import { getSyncClient } from "@/sanity/sync-client";

export const contentCacheTag = (id: string) => `cdp-content-updated:${id}`;

export function bustCachedContent(id: string): void {
  // { expire: 0 } expires immediately (updateTag is Server Actions-only); the
  // default "max" profile would serve the stale entry to the re-read below.
  revalidateTag(contentCacheTag(id), { expire: 0 });
}

// Each fetch is stored in the platform's remote cache (the Data Cache on
// Vercel) so duplicate and out-of-order deliveries skip the Sanity round-trip
// across instances. Busting is event-driven via revalidateTag, never TTL.
export async function getCachedArticle(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(ARTICLE_SYNC_QUERY, { id });
}

export async function getCachedMagazineIssue(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(MAGAZINE_ISSUE_SYNC_QUERY, { id });
}

export async function getCachedVideoSeries(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(VIDEO_SERIES_SYNC_QUERY, { id });
}

export async function getCachedPodcastSeries(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(PODCAST_SERIES_SYNC_QUERY, { id });
}

export async function getCachedEvent(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(EVENT_SYNC_QUERY, { id });
}

export async function getCachedPerson(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(PERSON_SYNC_QUERY, { id });
}

export async function getCachedTopic(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(TOPIC_SYNC_QUERY, { id });
}

export async function getCachedSection(id: string) {
  "use cache: remote";
  cacheTag(contentCacheTag(id));
  cacheLife("max");
  return getSyncClient().fetch(SECTION_SYNC_QUERY, { id });
}

// The cache only ever gates the Sanity fetch — the downstream write always
// runs, so a delivery retried after a failed sync still converges even though
// the cache was already populated with that revision.
export async function resolveDoc<T extends { _updatedAt: string }>(
  id: string,
  eventUpdatedAt: string,
  getCached: (id: string) => Promise<T | null>,
): Promise<T | null> {
  const cached = await getCached(id);
  // Both sides are Sanity _updatedAt (ISO 8601 UTC), so lexicographic
  // comparison is chronological. A cached doc at least as new as the event
  // means this is a duplicate or out-of-order delivery.
  if (cached && eventUpdatedAt <= cached._updatedAt) {
    return cached;
  }
  bustCachedContent(id);
  return getCached(id);
}
