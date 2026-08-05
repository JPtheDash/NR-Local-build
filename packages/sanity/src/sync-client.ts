import { createClient } from "@sanity/client";

import { SANITY_API_VERSION } from "./lib/sanity-api-version";

import type { SanityClient } from "@sanity/client";

export type SyncClientConfig = {
  projectId: string;
  dataset: string;
  token: string;
  apiVersion?: string;
};

export const createSyncClient = ({
  projectId,
  dataset,
  token,
  apiVersion = SANITY_API_VERSION,
}: SyncClientConfig): SanityClient =>
  createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "published",
    stega: false,
  });
