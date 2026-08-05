import type { SanityClient } from "@sanity/client";
import { createSyncClient } from "@nr/sanity/sync-client";

import { apiVersion, dataset, projectId } from "./env";
import { getToken } from "./token";

let syncClient: SanityClient | undefined;

// CDP relay reads must be authoritative when they happen — the relay's own
// cache (gated on the event's updatedAt) is the only caching layer allowed —
// so this client bypasses the CDN and stega. Constructed lazily so importing
// modules never require Sanity credentials (the API token is read on first
// use, not at module scope).
export function getSyncClient(): SanityClient {
  syncClient ??= createSyncClient({
    projectId,
    dataset,
    apiVersion,
    token: getToken(),
  });
  return syncClient;
}
