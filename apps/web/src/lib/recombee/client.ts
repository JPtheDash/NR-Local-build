import { createRecombeeClient } from "@nr/recombee/client";
import type { ApiClient, RecombeeClientConfig } from "@nr/recombee/client";

import { env } from "@/env";

let cachedClient: ApiClient | undefined;

function getRecombeeConfig(): RecombeeClientConfig | undefined {
  if (!env.RECOMBEE_DATABASE_ID || !env.RECOMBEE_PRIVATE_TOKEN) {
    return undefined;
  }
  return {
    databaseId: env.RECOMBEE_DATABASE_ID,
    privateToken: env.RECOMBEE_PRIVATE_TOKEN,
    region: env.RECOMBEE_REGION,
  };
}

export function isRecombeeConfigured(): boolean {
  return getRecombeeConfig() !== undefined;
}

export function getRecombeeClient(): ApiClient {
  const config = getRecombeeConfig();
  if (!config) {
    throw new Error(
      "Missing RECOMBEE_DATABASE_ID / RECOMBEE_PRIVATE_TOKEN. Set them in .env at the repo root.",
    );
  }
  cachedClient ??= createRecombeeClient(config);
  return cachedClient;
}
