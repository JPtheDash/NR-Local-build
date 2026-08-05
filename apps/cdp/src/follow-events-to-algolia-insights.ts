/**
 * apps/cdp/src/follow-events-to-algolia-insights.ts
 *
 * RudderStack user transformation, attached to the "Algolia Insights" webhook
 * destination (POSTs the returned body to Algolia's /1/events API). Maps
 * 'Follow Changed' with active: true into an Insights conversion event —
 * personalization signal — and DROPS everything else ('active: false' too;
 * Insights has no "un-conversion").
 *
 * Tokens: userToken = the anon cookie id ALWAYS (Personalization keys on
 * userToken only); authenticatedUserToken = the Clerk id when present, sent
 * alongside so Algolia links the anon and signed-in session histories. Rows
 * with no anon id (webhook-originated) fall back to the Clerk id rather than
 * dropping the event.
 *
 * The index name is dataset-scoped, so the server emitter provides it in
 * context.algoliaIndexName (only the web app knows its Sanity dataset).
 */
interface RudderEvent {
  type?: string;
  event?: string;
  userId?: string;
  anonymousId?: string;
  originalTimestamp?: string;
  timestamp?: string;
  context?: {
    algoliaIndexName?: string;
  };
  properties?: {
    targetType?: string;
    targetId?: string;
    active?: boolean;
  };
}

// Facet attribute per follow target, matching the article index's actual
// attributes (packages/algolia/src/article-record.ts). The index has no tag
// facet today, so tag follows carry no Insights signal yet — revisit when a
// tag attribute lands in the index (plan open question 7).
const FILTER_FACETS: Record<string, string> = {
  author: "authorIds",
  topic: "topicIds",
  section: "sectionId",
};

type ConversionSubject = { objectIDs: string[] } | { filters: string[] };

function conversionSubject(
  properties: NonNullable<RudderEvent["properties"]>,
): ConversionSubject | undefined {
  const { targetType, targetId } = properties;
  if (!targetId) {
    return undefined;
  }
  if (targetType === "article") {
    return { objectIDs: [targetId] };
  }
  const facet = targetType ? FILTER_FACETS[targetType] : undefined;
  return facet ? { filters: [`${facet}:${targetId}`] } : undefined;
}

export function transformEvent(event: RudderEvent): unknown {
  if (event.type !== "track" || event.event !== "Follow Changed") {
    return undefined;
  }

  const properties = event.properties ?? {};
  if (properties.active !== true) {
    return undefined;
  }
  const index = event.context?.algoliaIndexName;
  const subject = conversionSubject(properties);
  const userToken = event.anonymousId ?? event.userId;
  if (!index || !subject || !userToken) {
    return undefined;
  }

  const parsedTimestamp = Date.parse(
    event.originalTimestamp ?? event.timestamp ?? "",
  );

  return {
    events: [
      {
        eventType: "conversion",
        eventName: "Follow Changed",
        index,
        userToken,
        ...(event.userId && event.anonymousId
          ? { authenticatedUserToken: event.userId }
          : {}),
        ...(Number.isFinite(parsedTimestamp)
          ? { timestamp: parsedTimestamp }
          : {}),
        ...subject,
      },
    ],
  };
}
