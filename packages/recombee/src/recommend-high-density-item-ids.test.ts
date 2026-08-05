import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import { recommendHighDensityItemIds } from "./recommend-high-density-item-ids";

const recommendationResponse = (recommId: string, ids: string[]) => ({
  code: 200,
  json: {
    recommId,
    recomms: ids.map((id) => ({ id })),
  },
});

const clientWith = (response: unknown) => {
  const send = vi.fn().mockResolvedValue(response);
  return { client: { send } as unknown as ApiClient, send };
};

describe("recommendHighDensityItemIds", () => {
  it("batches item-context article and video scenarios with default counts", async () => {
    const { client, send } = clientWith([
      recommendationResponse("articles-rec", ["article-1", "article-2"]),
      recommendationResponse("video-rec", ["video-1"]),
    ]);

    const result = await recommendHighDensityItemIds({
      client,
      userId: "user-1",
      contextItemId: "context-1",
      scenarios: { articles: "also-like-articles", video: "also-like-video" },
    });

    const batch = send.mock.calls[0]?.[0] as requests.Batch;
    expect(batch).toBeInstanceOf(requests.Batch);
    expect(batch.bodyParameters()).toEqual({
      distinctRecomms: true,
      requests: [
        {
          method: "POST",
          path: "/recomms/items/context-1/items/",
          params: {
            targetUserId: "user-1",
            count: 24,
            scenario: "also-like-articles",
            cascadeCreate: true,
          },
        },
        {
          method: "POST",
          path: "/recomms/items/context-1/items/",
          params: {
            targetUserId: "user-1",
            count: 4,
            scenario: "also-like-video",
            cascadeCreate: true,
          },
        },
      ],
    });
    expect(result).toEqual({
      articleIds: ["article-1", "article-2"],
      articleRecommId: "articles-rec",
      videoId: "video-1",
      videoRecommId: "video-rec",
    });
  });

  it("uses user recommendations without an item context and custom counts", async () => {
    const { client, send } = clientWith([
      recommendationResponse("articles-rec", ["article-1"]),
      recommendationResponse("video-rec", []),
    ]);

    await recommendHighDensityItemIds({
      client,
      userId: "user-1",
      scenarios: { articles: "home-articles", video: "home-video" },
      counts: { articles: 8, video: 2 },
    });

    const batch = send.mock.calls[0]?.[0] as requests.Batch;
    expect(batch.bodyParameters()).toMatchObject({
      requests: [
        {
          path: "/recomms/users/user-1/items/",
          params: { count: 8, scenario: "home-articles" },
        },
        {
          path: "/recomms/users/user-1/items/",
          params: { count: 2, scenario: "home-video" },
        },
      ],
    });
  });

  it("defensively drops a video id duplicated in the article response", async () => {
    const { client } = clientWith([
      recommendationResponse("articles-rec", ["duplicate"]),
      recommendationResponse("video-rec", ["duplicate", "video-2"]),
    ]);

    const result = await recommendHighDensityItemIds({
      client,
      userId: "user-1",
      scenarios: { articles: "articles", video: "video" },
    });

    expect(result.videoId).toBe("video-2");
  });

  it("rejects an unsuccessful batch member", async () => {
    const { client } = clientWith([
      recommendationResponse("articles-rec", ["article-1"]),
      { code: 400, json: { message: "invalid scenario" } },
    ]);

    await expect(
      recommendHighDensityItemIds({
        client,
        userId: "user-1",
        scenarios: { articles: "articles", video: "video" },
      }),
    ).rejects.toThrow(
      "Recombee video recommendation batch request failed with status 400.",
    );
  });

  it("rejects a malformed batch response", async () => {
    const { client } = clientWith([
      recommendationResponse("articles-rec", ["article-1"]),
      { code: 200, json: { recommId: "video-rec" } },
    ]);

    await expect(
      recommendHighDensityItemIds({
        client,
        userId: "user-1",
        scenarios: { articles: "articles", video: "video" },
      }),
    ).rejects.toThrow(
      "Recombee video recommendation batch request returned an invalid response.",
    );
  });
});
