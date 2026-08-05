import type { SanityClient } from "@sanity/client";

export const fetchSyncDocument = <T>(
  client: SanityClient,
  query: string,
  id: string,
): Promise<T | null> => client.fetch<T | null>(query, { id });
