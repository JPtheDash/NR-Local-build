import type {
  ApiClient,
  BatchResponse,
  RecommendationResponse,
} from "recombee-api-client";
import { requests } from "recombee-api-client";

// The app only needs 12 and 1, but we should get extra in case hydration fails for some.
// Hydration can fail if the article id is unpublished and there's a delay busting the cache.
export const DEFAULT_HIGH_DENSITY_RECOMMENDATION_COUNTS = {
  articles: 24,
  video: 4,
} as const;

export type HighDensityRecommendationScenarios = Readonly<{
  articles: string;
  video: string;
}>;

export type HighDensityRecommendationCounts = Readonly<{
  articles: number;
  video: number;
}>;

export type RecommendHighDensityItemIdsOptions = Readonly<{
  client: ApiClient;
  userId: string;
  scenarios: HighDensityRecommendationScenarios;
  /**
   * Uses item-to-item recommendations when supplied and user recommendations
   * otherwise, so the same wrapper supports article and context-free placements.
   */
  contextItemId?: string;
  counts?: HighDensityRecommendationCounts;
}>;

export type HighDensityItemIdRecommendations = Readonly<{
  articleIds: string[];
  articleRecommId: string;
  videoId: string | null;
  videoRecommId: string;
}>;

type RecommendationKind = "articles" | "video";

const hasStringId = (value: unknown): value is { id: string } =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  typeof Reflect.get(value, "id") === "string";

const isRecommendationResponse = (
  value: unknown,
): value is RecommendationResponse => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if (!("recommId" in value) || !("recomms" in value)) {
    return false;
  }

  const { recommId, recomms } = value;
  return (
    typeof recommId === "string" &&
    Array.isArray(recomms) &&
    recomms.every(hasStringId)
  );
};

const readBatchRecommendation = (
  response: BatchResponse[number] | undefined,
  kind: RecommendationKind,
): RecommendationResponse => {
  if (!response || response.code < 200 || response.code >= 300) {
    throw new Error(
      `Recombee ${kind} recommendation batch request failed with status ${response?.code ?? "missing"}.`,
    );
  }

  if (!isRecommendationResponse(response.json)) {
    throw new Error(
      `Recombee ${kind} recommendation batch request returned an invalid response.`,
    );
  }

  return response.json;
};

const buildRecommendationRequest = ({
  contextItemId,
  count,
  scenario,
  userId,
}: Readonly<{
  contextItemId?: string;
  count: number;
  scenario: string;
  userId: string;
}>): requests.Request => {
  const options = { cascadeCreate: true, scenario };
  return contextItemId
    ? new requests.RecommendItemsToItem(contextItemId, userId, count, options)
    : new requests.RecommendItemsToUser(userId, count, options);
};

/**
 * Fetches the article and video portions of a high-density package in one
 * Recombee network round trip. The two batch members remain separate scenario
 * requests for Recombee reporting and billing.
 */
export async function recommendHighDensityItemIds({
  client,
  userId,
  scenarios,
  contextItemId,
  counts = DEFAULT_HIGH_DENSITY_RECOMMENDATION_COUNTS,
}: RecommendHighDensityItemIdsOptions): Promise<HighDensityItemIdRecommendations> {
  const response = await client.send(
    new requests.Batch(
      [
        buildRecommendationRequest({
          contextItemId,
          count: counts.articles,
          scenario: scenarios.articles,
          userId,
        }),
        buildRecommendationRequest({
          contextItemId,
          count: counts.video,
          scenario: scenarios.video,
          userId,
        }),
      ],
      // Keep the two result sets disjoint when scenario filters overlap.
      { distinctRecomms: true },
    ),
  );

  const articles = readBatchRecommendation(response[0], "articles");
  const video = readBatchRecommendation(response[1], "video");
  const articleIds = articles.recomms.map(({ id }) => id);
  const articleIdSet = new Set(articleIds);
  const videoId =
    video.recomms.find(({ id }) => !articleIdSet.has(id))?.id ?? null;

  return {
    articleIds,
    articleRecommId: articles.recommId,
    videoId,
    videoRecommId: video.recommId,
  };
}
