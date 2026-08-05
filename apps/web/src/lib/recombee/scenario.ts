import type { ItemIdRecommendations } from "@nr/recombee/recommend-item-ids";

import {
  recommendItemIds,
  recommendItemIdsToItem,
  searchItemIds,
} from "@/lib/recombee/recommend";

export type RecombeeScenarioType =
  "items-to-user" | "items-to-item" | "search-items";

// The shape every recombeeRecommendation feature flag takes in the Sanity
// query results.
export type RecombeeScenarioFlag =
  | Readonly<{
      enableRecombeeRecommendations: boolean | null;
      recombeeScenarioId: string | null;
      recombeeScenarioType: RecombeeScenarioType | null;
    }>
  | null
  | undefined;

export type RecombeeScenario = Readonly<{
  id: string;
  type: RecombeeScenarioType;
}>;

// Flags saved before the type field existed carry no type; fallbackType is
// the endpoint the placement used until then.
export const getEnabledScenario = (
  flag: RecombeeScenarioFlag,
  fallbackType: RecombeeScenarioType = "items-to-user",
): RecombeeScenario | null =>
  flag?.enableRecombeeRecommendations && flag.recombeeScenarioId
    ? {
        id: flag.recombeeScenarioId,
        type: flag.recombeeScenarioType ?? fallbackType,
      }
    : null;

export type RecommendScenarioItemIdsOptions = Readonly<{
  scenario: RecombeeScenario;
  userId: string;
  count: number;
  // The item an items-to-item scenario relates to, e.g. the article being read.
  itemId?: string;
  // The full-text query a search-items scenario matches against.
  query?: string;
  // Boolean ReQL narrowing the results, e.g. to one topic's articles.
  filter?: string;
}>;

/**
 * Requests ids through the endpoint matching the scenario's configured type —
 * Recombee rejects a scenario used through any other endpoint. Placements that
 * cannot supply the context an items-to-item or search-items scenario needs
 * get a rejection their existing fallback paths handle.
 */
export const recommendScenarioItemIds = ({
  scenario,
  userId,
  count,
  itemId,
  query,
  filter,
}: RecommendScenarioItemIdsOptions): Promise<ItemIdRecommendations> => {
  switch (scenario.type) {
    case "items-to-user": {
      return recommendItemIds({ userId, count, scenario: scenario.id, filter });
    }
    case "items-to-item": {
      if (!itemId) {
        return Promise.reject(
          new Error(
            `Scenario "${scenario.id}" is items-to-item, but this placement has no context item.`,
          ),
        );
      }
      return recommendItemIdsToItem({
        itemId,
        userId,
        count,
        scenario: scenario.id,
        filter,
      });
    }
    case "search-items": {
      if (!query) {
        return Promise.reject(
          new Error(
            `Scenario "${scenario.id}" is search-items, but this placement has no search query.`,
          ),
        );
      }
      return searchItemIds({ userId, query, count, scenario: scenario.id });
    }
  }
};
