import { env } from "@/env";
import type { TrackEvent } from "@/lib/follows/types";

// Same budget-buffer reasoning as the state destinations: a hung request must
// not pin the drain's claim transaction.
const REQUEST_TIMEOUT_MS = 5000;

/**
 * Server-side track emission into the same RudderStack source the browser SDK
 * uses, so existing connections (Snowflake, Customer.io history, Algolia
 * Insights) apply without new source plumbing. No-ops when unconfigured
 * (local dev), like the client adapters.
 */
export async function emitTrackEvent(event: TrackEvent): Promise<void> {
  const dataPlaneUrl = env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL;
  const writeKey = env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY;
  if (dataPlaneUrl == null || writeKey == null) {
    return;
  }

  const authorization = Buffer.from(`${writeKey}:`).toString("base64");
  const response = await fetch(`${dataPlaneUrl.replace(/\/$/, "")}/v1/track`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...(event.userId == null ? {} : { userId: event.userId }),
      ...(event.anonymousId == null ? {} : { anonymousId: event.anonymousId }),
      event: event.event,
      properties: event.properties,
      // The outbox row's created_at: true action time, not drain time.
      timestamp: event.timestamp.toISOString(),
      // Deterministic, so retry duplicates collapse downstream.
      messageId: event.messageId,
      channel: "server",
      context: {
        library: { name: "nr-web sync-outbox drain" },
        // Destination hint for the Algolia Insights transformation: the
        // index name is dataset-scoped and only the app knows the dataset.
        algoliaIndexName: `${env.NEXT_PUBLIC_SANITY_DATASET}_articles`,
      },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `RudderStack track emission failed with status ${response.status}.`,
    );
  }
}
