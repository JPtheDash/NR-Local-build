import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

export type RecommendItemIdsOptions = {
  client: ApiClient;
  userId: string;
  count: number;
  // A scenario configured in the Recombee Admin UI, e.g. "my-feed".
  scenario: string;
  // Boolean ReQL narrowing the scenario's results, e.g. to one topic. Composes
  // with any filter the scenario itself sets rather than replacing it.
  filter?: string;
};

export type ItemIdRecommendations = {
  // Echo back to Recombee when reporting clicks or requesting next items.
  recommId: string;
  ids: string[];
};

// Ids only — for callers that hydrate display fields from the CMS instead of
// rendering Recombee item properties directly.
export async function recommendItemIds({
  client,
  userId,
  count,
  scenario,
  filter,
}: RecommendItemIdsOptions): Promise<ItemIdRecommendations> {
  const response = await client.send(
    // cascadeCreate returns non-personalized picks for users Recombee has not
    // seen yet (and registers them) instead of failing the request.
    new requests.RecommendItemsToUser(userId, count, {
      scenario,
      cascadeCreate: true,
      ...(filter ? { filter } : {}),
    }),
  );

  return {
    recommId: response.recommId,
    ids: response.recomms.map((recommendation) => recommendation.id),
  };
}

export type RecommendItemIdsToItemOptions = RecommendItemIdsOptions & {
  // The item the recommendations are related to, e.g. the article being read.
  itemId: string;
};

// Ids related to a context item — for scenarios configured as items-to-item
// in the Recombee Admin UI, which reject the items-to-user endpoint.
export async function recommendItemIdsToItem({
  client,
  itemId,
  userId,
  count,
  scenario,
  filter,
}: RecommendItemIdsToItemOptions): Promise<ItemIdRecommendations> {
  const response = await client.send(
    new requests.RecommendItemsToItem(itemId, userId, count, {
      scenario,
      cascadeCreate: true,
      ...(filter ? { filter } : {}),
    }),
  );

  return {
    recommId: response.recommId,
    ids: response.recomms.map((recommendation) => recommendation.id),
  };
}

export type RecommendNextItemIdsOptions = {
  client: ApiClient;
  // The recommId of the base request (or of the previous next-items call).
  recommId: string;
  count: number;
};

// Infinite-scroll continuation: returns previously not recommended items for
// the base request. Valid up to 30 minutes after the previous call.
export async function recommendNextItemIds({
  client,
  recommId,
  count,
}: RecommendNextItemIdsOptions): Promise<ItemIdRecommendations> {
  const response = await client.send(
    new requests.RecommendNextItems(recommId, count),
  );

  return {
    recommId: response.recommId,
    ids: response.recomms.map((recommendation) => recommendation.id),
  };
}
