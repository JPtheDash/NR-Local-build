import type {
  ItemIdRecommendations,
  RecommendItemIdsOptions,
  RecommendItemIdsToItemOptions,
  RecommendNextItemIdsOptions,
} from "@nr/recombee/recommend-item-ids";
import {
  recommendItemIds as recommendItemIdsWithClient,
  recommendItemIdsToItem as recommendItemIdsToItemWithClient,
  recommendNextItemIds as recommendNextItemIdsWithClient,
} from "@nr/recombee/recommend-item-ids";
import type {
  ItemSegmentRecommendations,
  RecommendItemSegmentIdsOptions,
} from "@nr/recombee/recommend-item-segments";
import { recommendItemSegmentIds as recommendItemSegmentIdsWithClient } from "@nr/recombee/recommend-item-segments";
import type { SearchItemIdsOptions } from "@nr/recombee/search-item-ids";
import { searchItemIds as searchItemIdsWithClient } from "@nr/recombee/search-item-ids";

import { getRecombeeClient } from "@/lib/recombee/client";

// The @nr/recombee package is env-agnostic and takes the client as an
// argument; these wrappers bind the app's configured client so feature code
// never handles it.

export const recommendItemIds = (
  options: Omit<RecommendItemIdsOptions, "client">,
): Promise<ItemIdRecommendations> =>
  recommendItemIdsWithClient({ client: getRecombeeClient(), ...options });

export const recommendItemIdsToItem = (
  options: Omit<RecommendItemIdsToItemOptions, "client">,
): Promise<ItemIdRecommendations> =>
  recommendItemIdsToItemWithClient({ client: getRecombeeClient(), ...options });

export const recommendNextItemIds = (
  options: Omit<RecommendNextItemIdsOptions, "client">,
): Promise<ItemIdRecommendations> =>
  recommendNextItemIdsWithClient({ client: getRecombeeClient(), ...options });

export const searchItemIds = (
  options: Omit<SearchItemIdsOptions, "client">,
): Promise<ItemIdRecommendations> =>
  searchItemIdsWithClient({ client: getRecombeeClient(), ...options });

export const recommendItemSegmentIds = (
  options: Omit<RecommendItemSegmentIdsOptions, "client">,
): Promise<ItemSegmentRecommendations> =>
  recommendItemSegmentIdsWithClient({
    client: getRecombeeClient(),
    ...options,
  });
