import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

export type RecommendItemSegmentIdsOptions = {
  client: ApiClient;
  userId: string;
  count: number;
  // A segment scenario configured in the Recombee Admin UI; its Segmentation
  // (e.g. over the `tags` item property) determines what the ids mean.
  scenario: string;
};

export type ItemSegmentRecommendations = {
  // Echo back to Recombee when reporting clicks on the recommendation.
  recommId: string;
  ids: string[];
};

// Segment recommendations return segmentation ids (e.g. tag values), not item
// ids — used for taxonomy values that are item properties rather than items.
export async function recommendItemSegmentIds({
  client,
  userId,
  count,
  scenario,
}: RecommendItemSegmentIdsOptions): Promise<ItemSegmentRecommendations> {
  const response = await client.send(
    new requests.RecommendItemSegmentsToUser(userId, count, {
      scenario,
      cascadeCreate: true,
    }),
  );

  return {
    recommId: response.recommId,
    ids: response.recomms.map((recommendation) => recommendation.id),
  };
}
