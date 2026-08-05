import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getEnabledScenario,
  recommendScenarioItemIds,
} from "@/lib/recombee/scenario";

const mockRecommendItemIds = vi.hoisted(() => vi.fn());
const mockRecommendItemIdsToItem = vi.hoisted(() => vi.fn());
const mockSearchItemIds = vi.hoisted(() => vi.fn());

vi.mock("@/lib/recombee/recommend", () => ({
  recommendItemIds: mockRecommendItemIds,
  recommendItemIdsToItem: mockRecommendItemIdsToItem,
  searchItemIds: mockSearchItemIds,
}));

const recommendations = { recommId: "rec-1", ids: ["a", "b"] };

beforeEach(() => {
  vi.clearAllMocks();
  mockRecommendItemIds.mockResolvedValue(recommendations);
  mockRecommendItemIdsToItem.mockResolvedValue(recommendations);
  mockSearchItemIds.mockResolvedValue(recommendations);
});

describe("getEnabledScenario", () => {
  it("returns the scenario id and type when enabled", () => {
    expect(
      getEnabledScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "my-scenario",
        recombeeScenarioType: "items-to-item",
      }),
    ).toEqual({ id: "my-scenario", type: "items-to-item" });
  });

  it("defaults a missing type to items-to-user", () => {
    expect(
      getEnabledScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: "my-scenario",
        recombeeScenarioType: null,
      }),
    ).toEqual({ id: "my-scenario", type: "items-to-user" });
  });

  it("honors the placement's fallback type for a missing type", () => {
    expect(
      getEnabledScenario(
        {
          enableRecombeeRecommendations: true,
          recombeeScenarioId: "my-search",
          recombeeScenarioType: null,
        },
        "search-items",
      ),
    ).toEqual({ id: "my-search", type: "search-items" });
  });

  it("returns null when disabled, missing a scenario id, or absent", () => {
    expect(
      getEnabledScenario({
        enableRecombeeRecommendations: false,
        recombeeScenarioId: "my-scenario",
        recombeeScenarioType: null,
      }),
    ).toBeNull();
    expect(
      getEnabledScenario({
        enableRecombeeRecommendations: true,
        recombeeScenarioId: null,
        recombeeScenarioType: null,
      }),
    ).toBeNull();
    expect(getEnabledScenario(null)).toBeNull();
    expect(getEnabledScenario(undefined)).toBeNull();
  });
});

describe("recommendScenarioItemIds", () => {
  it("requests items-to-user scenarios through RecommendItemsToUser", async () => {
    await expect(
      recommendScenarioItemIds({
        scenario: { id: "feed", type: "items-to-user" },
        userId: "user-1",
        count: 4,
      }),
    ).resolves.toBe(recommendations);

    expect(mockRecommendItemIds).toHaveBeenCalledWith({
      userId: "user-1",
      count: 4,
      scenario: "feed",
    });
    expect(mockRecommendItemIdsToItem).not.toHaveBeenCalled();
    expect(mockSearchItemIds).not.toHaveBeenCalled();
  });

  it("requests items-to-item scenarios through RecommendItemsToItem", async () => {
    await expect(
      recommendScenarioItemIds({
        scenario: { id: "related", type: "items-to-item" },
        userId: "user-1",
        count: 4,
        itemId: "article-1",
      }),
    ).resolves.toBe(recommendations);

    expect(mockRecommendItemIdsToItem).toHaveBeenCalledWith({
      itemId: "article-1",
      userId: "user-1",
      count: 4,
      scenario: "related",
    });
    expect(mockRecommendItemIds).not.toHaveBeenCalled();
  });

  it("rejects an items-to-item scenario without a context item", async () => {
    await expect(
      recommendScenarioItemIds({
        scenario: { id: "related", type: "items-to-item" },
        userId: "user-1",
        count: 4,
      }),
    ).rejects.toThrow(
      'Scenario "related" is items-to-item, but this placement has no context item.',
    );
    expect(mockRecommendItemIdsToItem).not.toHaveBeenCalled();
  });

  it("requests search-items scenarios through SearchItems", async () => {
    await expect(
      recommendScenarioItemIds({
        scenario: { id: "site-search", type: "search-items" },
        userId: "user-1",
        count: 4,
        query: "economy",
      }),
    ).resolves.toBe(recommendations);

    expect(mockSearchItemIds).toHaveBeenCalledWith({
      userId: "user-1",
      query: "economy",
      count: 4,
      scenario: "site-search",
    });
    expect(mockRecommendItemIds).not.toHaveBeenCalled();
  });

  it("rejects a search-items scenario without a query", async () => {
    await expect(
      recommendScenarioItemIds({
        scenario: { id: "site-search", type: "search-items" },
        userId: "user-1",
        count: 4,
      }),
    ).rejects.toThrow(
      'Scenario "site-search" is search-items, but this placement has no search query.',
    );
    expect(mockSearchItemIds).not.toHaveBeenCalled();
  });
});
