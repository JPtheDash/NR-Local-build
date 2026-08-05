import { createClient, type SanityClient } from "@sanity/client";

import { getSanityMigrationEnv } from "#/client/client-context";

export function createSanityMigrationClient(): SanityClient {
  const env = getSanityMigrationEnv();
  return createClient({
    projectId: env.projectId,
    dataset: env.dataset,
    token: env.token,
    apiVersion: env.apiVersion,
    useCdn: false,
  });
}
