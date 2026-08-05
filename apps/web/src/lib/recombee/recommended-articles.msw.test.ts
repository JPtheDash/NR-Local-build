import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { fetchRecommendedArticles } from "@/lib/recombee/recommended-articles";
import { server } from "@/lib/test/msw/server";

// cacheLife only runs inside a Next.js "use cache" scope.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

// A real Recombee client is built from this config, so the request actually
// goes over HTTP and MSW (below) can intercept it.
vi.mock("@/env", () => ({
  env: {
    RECOMBEE_DATABASE_ID: "test-db",
    RECOMBEE_PRIVATE_TOKEN: "test-token",
    RECOMBEE_REGION: "us-west",
  },
}));

// The recombee-api-client posts here for RecommendItemsToUser in the us-west
// region; the hmac query params don't affect path matching.
const RECOMMEND_URL =
  "https://rapi-us-west.recombee.com/test-db/recomms/users/:userId/items/";

describe("fetchRecommendedArticles (real client, mocked HTTP)", () => {
  it("requests Recombee and maps the response into card-ready articles", async () => {
    server.use(
      http.post(RECOMMEND_URL, () =>
        HttpResponse.json({
          recommId: "rec-xyz",
          recomms: [
            {
              id: "a",
              values: {
                title: "Mapped Title",
                url: "/article/mapped",
                image: "https://cdn.example.com/mapped.jpg",
                bylines: JSON.stringify([
                  { id: "p1", name: "Jane Smith", slug: "jane-smith" },
                ]),
              },
            },
          ],
        }),
      ),
    );

    const articles = await fetchRecommendedArticles({
      userId: "user-1",
      scenario: "homepage",
      count: 3,
    });

    expect(articles).toEqual([
      {
        title: "Mapped Title",
        href: "/article/mapped?recommId=rec-xyz",
        image: {
          src: "https://cdn.example.com/mapped.jpg",
          alt: "",
          width: 160,
          height: 160,
        },
        authors: [
          { _id: "p1", name: "Jane Smith", href: "/authors/jane-smith" },
        ],
      },
    ]);
  });

  it("returns an empty list when Recombee has no recommendations", async () => {
    server.use(
      http.post(RECOMMEND_URL, () =>
        HttpResponse.json({ recommId: "rec-empty", recomms: [] }),
      ),
    );

    const articles = await fetchRecommendedArticles({
      userId: "user-2",
      scenario: "homepage",
      count: 3,
    });

    expect(articles).toEqual([]);
  });
});
