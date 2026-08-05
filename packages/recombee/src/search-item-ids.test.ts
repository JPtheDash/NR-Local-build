import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import { searchItemIds } from "./search-item-ids";

const clientWith = (send: ReturnType<typeof vi.fn>) =>
  ({ send }) as unknown as ApiClient;

describe("searchItemIds", () => {
  it("sends a scenario-scoped personalized Search Items request", async () => {
    const send = vi.fn().mockResolvedValue({
      recommId: "rec-1",
      recomms: [{ id: "article-1" }, { id: "article-2" }],
    });

    const result = await searchItemIds({
      client: clientWith(send),
      userId: "user-1",
      query: "economy",
      count: 2,
      scenario: "your-feed-search",
    });

    const request = send.mock.calls[0]?.[0] as requests.SearchItems;
    expect(request).toBeInstanceOf(requests.SearchItems);
    expect(request.userId).toBe("user-1");
    expect(request.searchQuery).toBe("economy");
    expect(request.count).toBe(2);
    expect(request.scenario).toBe("your-feed-search");
    expect(request.cascadeCreate).toBe(true);
    expect(result).toEqual({
      recommId: "rec-1",
      ids: ["article-1", "article-2"],
    });
  });
});
