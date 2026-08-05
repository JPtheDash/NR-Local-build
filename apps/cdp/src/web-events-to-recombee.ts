/**
 * apps/cdp/src/web-events-to-recombee.ts
 *
 * RudderStack user transformation, attached to the "Recombee User Events
 * Relay" webhook destination. The relay endpoint (/api/cdp/recombee/events in
 * nr-clone apps/web) signs Recombee requests at delivery time (signatures
 * expire after ~30s, so the retry queue must deliver unsigned envelopes) and
 * only consumes two shapes from the NR Web App source:
 *
 *   - alias: previousId (the identity being retired) + userId (the
 *     survivor), relayed to Recombee Merge Users.
 *   - track 'Article Viewed': an articleId detail view by userId or
 *     anonymousId, relayed to Recombee Add Detail View.
 *
 * This transform KEEPS only those events with an intact envelope, passing
 * them through UNCHANGED — all mapping happens in the relay — and DROPS
 * everything else (returning undefined).
 */
interface RudderEvent {
  type?: string;
  event?: string;
  previousId?: unknown;
  userId?: unknown;
  anonymousId?: unknown;
  properties?: {
    articleId?: unknown;
  };
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value !== "";

export function transformEvent(event: RudderEvent): unknown {
  if (event.type === "alias") {
    if (!isNonEmptyString(event.previousId)) {
      return undefined;
    }
    if (!isNonEmptyString(event.userId)) {
      return undefined;
    }
    return event;
  }
  if (event.type === "track" && event.event === "Article Viewed") {
    if (!isNonEmptyString(event.properties?.articleId)) {
      return undefined;
    }
    if (
      !isNonEmptyString(event.userId) &&
      !isNonEmptyString(event.anonymousId)
    ) {
      return undefined;
    }
    return event;
  }
  return undefined;
}
