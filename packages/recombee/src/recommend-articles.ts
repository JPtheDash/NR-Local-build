import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

import type { ItemPropertyName } from "./item-properties";

// Only what a card needs — keeps bodyText and other heavy properties out of
// every recommendation response.
const cardProperties = [
  "title",
  "url",
  "image",
  "bylines",
] as const satisfies readonly ItemPropertyName[];

export type RecommendArticlesOptions = {
  client: ApiClient;
  userId: string;
  count: number;
  // A scenario configured in the Recombee Admin UI, e.g. "homepage".
  scenario: string;
};

export type ArticleRecommendation = {
  id: string;
  values: Record<string, unknown>;
};

export type ArticleRecommendations = {
  // Echo back to Recombee when reporting clicks or requesting next items.
  recommId: string;
  recommendations: ArticleRecommendation[];
};

export async function recommendArticles({
  client,
  userId,
  count,
  scenario,
}: RecommendArticlesOptions): Promise<ArticleRecommendations> {
  const response = await client.send(
    // cascadeCreate returns non-personalized picks for users Recombee has not
    // seen yet (and registers them) instead of failing the request.
    new requests.RecommendItemsToUser(userId, count, {
      scenario,
      cascadeCreate: true,
      returnProperties: true,
      includedProperties: [...cardProperties],
    }),
  );

  return {
    recommId: response.recommId,
    recommendations: response.recomms.map((recommendation) => ({
      id: recommendation.id,
      values: recommendation.values ?? {},
    })),
  };
}
