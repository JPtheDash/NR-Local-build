import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import { recommendArticles } from "./recommend-articles";

const clientWith = (send: ReturnType<typeof vi.fn>) =>
  ({ send }) as unknown as ApiClient;

describe("recommendArticles", () => {
  it("sends a scenario-scoped RecommendItemsToUser request", async () => {
    const send = vi.fn().mockResolvedValue({ recommId: "rec-1", recomms: [] });

    await recommendArticles({
      client: clientWith(send),
      userId: "user-1",
      count: 3,
      scenario: "homepage",
    });

    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.RecommendItemsToUser;
    expect(request).toBeInstanceOf(requests.RecommendItemsToUser);
    expect(request.userId).toBe("user-1");
    expect(request.count).toBe(3);
    expect(request.scenario).toBe("homepage");
    expect(request.cascadeCreate).toBe(true);
    expect(request.returnProperties).toBe(true);
    expect(request.includedProperties).toEqual([
      "title",
      "url",
      "image",
      "bylines",
    ]);
  });

  it("returns the recommId and recommendation values", async () => {
    const send = vi.fn().mockResolvedValue({
      recommId: "rec-2",
      recomms: [
        {
          id: "article-1",
          values: {
            title: "The Hill Worth Dying On",
            url: "/article/the-hill-worth-dying-on",
            image: "https://cdn.sanity.io/images/x/production/hero.jpg",
            bylines:
              '[{"id":"person-1","name":"Jane Smith","slug":"jane-smith"}]',
          },
        },
      ],
    });

    const result = await recommendArticles({
      client: clientWith(send),
      userId: "user-2",
      count: 1,
      scenario: "homepage",
    });

    expect(result).toEqual({
      recommId: "rec-2",
      recommendations: [
        {
          id: "article-1",
          values: {
            title: "The Hill Worth Dying On",
            url: "/article/the-hill-worth-dying-on",
            image: "https://cdn.sanity.io/images/x/production/hero.jpg",
            bylines:
              '[{"id":"person-1","name":"Jane Smith","slug":"jane-smith"}]',
          },
        },
      ],
    });
  });

  it("defaults missing values to an empty record", async () => {
    const send = vi.fn().mockResolvedValue({
      recommId: "rec-3",
      recomms: [{ id: "article-2" }],
    });

    const result = await recommendArticles({
      client: clientWith(send),
      userId: "user-3",
      count: 1,
      scenario: "homepage",
    });

    expect(result.recommendations).toEqual([{ id: "article-2", values: {} }]);
  });
});
