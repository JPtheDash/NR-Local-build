/**
 * apps/cdp/src/content-changed-to-recombee.ts
 *
 * RudderStack user transformation, attached to the "Recombee Relay" webhook destination.
 * The relay endpoint (/api/cdp/recombee in nr-clone apps/web) consumes content-change
 * events carrying an id + operation + updatedAt envelope; anything else from the Sanity
 * Content source (test events, document types with no relay) should never reach it.
 *
 * Two envelope shapes are kept, both passed through UNCHANGED — all mapping happens in
 * the relay, which re-fetches the document from Sanity (thin event, fetch-on-delivery):
 *   - 'Content Changed' with { id, cmsContentType, operation, updatedAt } — the unified
 *     event for every synced type (article, magazineIssue, videoSeries, podcastSeries,
 *     events).
 *   - 'Article Changed' with { articleId, operation, updatedAt } — the legacy article
 *     event, kept until the Sanity webhook is migrated to emit 'Content Changed'.
 * Everything else is DROPPED (returning undefined).
 */
const CMS_CONTENT_TYPES = new Set([
  "article",
  "magazineIssue",
  "videoSeries",
  "podcastSeries",
  "events",
  "person",
  "topic",
  "section",
]);

interface RudderEvent {
  type?: string;
  event?: string;
  properties?: {
    id?: unknown;
    articleId?: unknown;
    cmsContentType?: unknown;
    operation?: unknown;
    updatedAt?: unknown;
  };
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value !== "";

const hasValidOperationAndTimestamp = (
  props: NonNullable<RudderEvent["properties"]>,
): boolean => {
  if (props.operation !== "upsert" && props.operation !== "delete") {
    return false;
  }
  // updatedAt must be a usable timestamp — the relay compares it against its
  // cached document to decide whether to re-fetch from Sanity.
  return isNonEmptyString(props.updatedAt);
};

export function transformEvent(event: RudderEvent): unknown {
  if (event.type !== "track") {
    return undefined;
  }
  const props = event.properties;
  if (!props) {
    return undefined;
  }

  if (event.event === "Content Changed") {
    if (!isNonEmptyString(props.id)) {
      return undefined;
    }
    if (
      !isNonEmptyString(props.cmsContentType) ||
      !CMS_CONTENT_TYPES.has(props.cmsContentType)
    ) {
      return undefined;
    }
    return hasValidOperationAndTimestamp(props) ? event : undefined;
  }

  if (event.event === "Article Changed") {
    if (!isNonEmptyString(props.articleId)) {
      return undefined;
    }
    return hasValidOperationAndTimestamp(props) ? event : undefined;
  }

  return undefined;
}
