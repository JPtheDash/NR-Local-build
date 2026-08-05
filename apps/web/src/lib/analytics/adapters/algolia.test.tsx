import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_ALGOLIA_APP_ID: "APP123",
    NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY: "search-key",
    NEXT_PUBLIC_SANITY_DATASET: "production",
  },
}));

import { createAlgoliaAdapter } from "./algolia";

const fetchMock = vi.fn();

function lastRequestBody(): unknown {
  return JSON.parse(
    (fetchMock.mock.calls.at(-1)?.[1] as RequestInit).body as string,
  );
}

describe("createAlgoliaAdapter", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    // eslint-disable-next-line unicorn/no-document-cookie -- seeding the anon cookie the adapter reads
    document.cookie = "nr_anonymous_id=anon-1";
  });

  afterEach(() => {
    // eslint-disable-next-line unicorn/no-document-cookie -- clearing the seeded anon cookie
    document.cookie = "nr_anonymous_id=; Max-Age=0; Path=/";
    vi.unstubAllGlobals();
  });

  it("is configured when app id and search key are set", () => {
    expect(createAlgoliaAdapter().isConfigured()).toBe(true);
  });

  it("sends an article view as an Insights view keyed on the anon userToken", () => {
    createAlgoliaAdapter().deliver(
      {
        type: "article_viewed",
        name: "Article Viewed",
        properties: { articleId: "article-1" },
      },
      { id: "anon-1", isAuthenticated: false },
      {},
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://insights.algolia.io/1/events",
      expect.objectContaining({ method: "POST" }),
    );
    expect(lastRequestBody()).toEqual({
      events: [
        {
          eventType: "view",
          eventName: "Article Viewed",
          index: "production_articles",
          userToken: "anon-1",
          objectIDs: ["article-1"],
        },
      ],
    });
  });

  it("keeps the anon userToken and adds authenticatedUserToken when signed in", () => {
    createAlgoliaAdapter().deliver(
      {
        type: "article_viewed",
        name: "Article Viewed",
        properties: { articleId: "article-1" },
      },
      { id: "user_1", isAuthenticated: true },
      {},
    );

    expect(lastRequestBody()).toEqual({
      events: [
        expect.objectContaining({
          userToken: "anon-1",
          authenticatedUserToken: "user_1",
        }),
      ],
    });
  });

  it("falls back to the Clerk id as userToken once the anon cookie is cleared", () => {
    // eslint-disable-next-line unicorn/no-document-cookie -- clearing the seeded anon cookie
    document.cookie = "nr_anonymous_id=; Max-Age=0; Path=/";

    createAlgoliaAdapter().deliver(
      {
        type: "article_viewed",
        name: "Article Viewed",
        properties: { articleId: "article-1" },
      },
      { id: "user_1", isAuthenticated: true },
      {},
    );

    expect(lastRequestBody()).toEqual({
      events: [
        expect.objectContaining({
          userToken: "user_1",
          authenticatedUserToken: "user_1",
        }),
      ],
    });
  });

  it("ignores events with no Insights mapping", () => {
    createAlgoliaAdapter().deliver(
      {
        type: "read_depth_max",
        name: "Read Depth Reached",
        properties: { articleId: "article-1", depth: 100 },
      },
      { id: "anon-1", isAuthenticated: false },
      {},
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
