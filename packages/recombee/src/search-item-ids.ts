import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

import type { ItemIdRecommendations } from "./recommend-item-ids";

export type SearchItemIdsOptions = {
  client: ApiClient;
  userId: string;
  query: string;
  count: number;
  // A Search Items scenario configured in the Recombee Admin UI.
  scenario: string;
};

/** Personalized full-text search returning ids for CMS hydration. */
export async function searchItemIds({
  client,
  userId,
  query,
  count,
  scenario,
}: SearchItemIdsOptions): Promise<ItemIdRecommendations> {
  const response = await client.send(
    new requests.SearchItems(userId, query, count, {
      scenario,
      cascadeCreate: true,
    }),
  );

  return {
    recommId: response.recommId,
    ids: response.recomms.map((recommendation) => recommendation.id),
  };
}
