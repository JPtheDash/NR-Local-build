import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import { recommendItemIds, recommendItemIdsToItem } from "./recommend-item-ids";

const clientWith = (send: ReturnType<typeof vi.fn>) =>
  ({ send }) as unknown as ApiClient;

describe("recommendItemIds", () => {
  it("sends a scenario-scoped Recommend Items to User request", async () => {
    const send = vi.fn().mockResolvedValue({
      recommId: "rec-1",
      recomms: [{ id: "article-1" }, { id: "article-2" }],
    });

    const result = await recommendItemIds({
      client: clientWith(send),
      userId: "user-1",
      count: 2,
      scenario: "my-feed",
    });

    const request = send.mock.calls[0]?.[0] as requests.RecommendItemsToUser;
    expect(request).toBeInstanceOf(requests.RecommendItemsToUser);
    expect(request.userId).toBe("user-1");
    expect(request.count).toBe(2);
    expect(request.scenario).toBe("my-feed");
    expect(request.cascadeCreate).toBe(true);
    expect(result).toEqual({
      recommId: "rec-1",
      ids: ["article-1", "article-2"],
    });
  });
});

describe("recommendItemIdsToItem", () => {
  it("sends a scenario-scoped Recommend Items to Item request", async () => {
    const send = vi.fn().mockResolvedValue({
      recommId: "rec-1",
      recomms: [{ id: "article-2" }, { id: "article-3" }],
    });

    const result = await recommendItemIdsToItem({
      client: clientWith(send),
      itemId: "article-1",
      userId: "user-1",
      count: 2,
      scenario: "related-articles",
    });

    const request = send.mock.calls[0]?.[0] as requests.RecommendItemsToItem;
    expect(request).toBeInstanceOf(requests.RecommendItemsToItem);
    expect(request.itemId).toBe("article-1");
    expect(request.targetUserId).toBe("user-1");
    expect(request.count).toBe(2);
    expect(request.scenario).toBe("related-articles");
    expect(request.cascadeCreate).toBe(true);
    expect(result).toEqual({
      recommId: "rec-1",
      ids: ["article-2", "article-3"],
    });
  });
});
