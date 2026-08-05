import { createClient, type SanityClient } from "@sanity/client";

import { getWordPressToSanityEnvironment } from "@/env";

/** Sanity client for migration utilities that run outside the active CLI client context. */
export function createMigrationsSanityClient(): SanityClient {
  const { sanity } = getWordPressToSanityEnvironment();
  return createClient({
    projectId: sanity.projectId,
    dataset: sanity.dataset,
    token: sanity.token,
    apiVersion: sanity.apiVersion,
    useCdn: false,
  });
}
