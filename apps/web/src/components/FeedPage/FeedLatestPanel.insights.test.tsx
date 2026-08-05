import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type * as EnvModule from "@/env";

vi.mock("@/env", async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return {
    env: {
      ...actual.env,
      NEXT_PUBLIC_ALGOLIA_APP_ID: "APP123",
      NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY: "search-key",
    },
  };
});

const insightsMock = vi.hoisted(() =>
  Object.assign(
    vi.fn((method: string, ...args: unknown[]) => {
      if (method === "getUserToken" || method === "onUserTokenChange") {
        const callback = args.find((arg) => typeof arg === "function") as
          ((error: unknown, token?: string) => void) | undefined;
        callback?.(null, undefined);
      }
    }),
    { version: "2.17.3" },
  ),
);
vi.mock("search-insights", () => ({ default: insightsMock }));

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { FeedLatestPanel } from "@/components/FeedPage/FeedLatestPanel";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { render, screen } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = [
  {
    objectID: "article-1",
    title: "Story One",
    slug: "story-1",
    href: "/article/story-1",
    authors: [],
  },
];

describe("FeedLatestPanel Algolia Insights", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    insightsMock.mockClear();
  });

  it("initializes the Insights client with the configured Algolia credentials", async () => {
    render(
      <FeedLatestPanel
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
      />,
    );

    await screen.findByRole("link", { name: "Story One" });

    expect(insightsMock).toHaveBeenCalledWith(
      "init",
      expect.objectContaining({
        appId: "APP123",
        apiKey: "search-key",
        useCookie: false,
      }),
    );
  });

  it("sends a click event to Algolia Insights when a result is clicked", async () => {
    const user = userEvent.setup();
    render(
      <FeedLatestPanel
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
      />,
    );

    await user.click(await screen.findByRole("link", { name: "Story One" }));

    expect(insightsMock).toHaveBeenCalledWith(
      "clickedObjectIDsAfterSearch",
      expect.objectContaining({
        eventName: "Search Result Clicked",
        objectIDs: ["article-1"],
      }),
      expect.anything(),
    );
  });

  it("fires the internal search_performed and search_result_clicked events", async () => {
    const track = vi.fn();
    const user = userEvent.setup();
    render(
      <TrackingContext value={track}>
        <FeedLatestPanel
          createSearchClient={() =>
            createFixtureSearchClient(fixtureHits, { queryID: "query-abc" })
          }
        />
      </TrackingContext>,
    );

    await user.type(await screen.findByRole("searchbox"), "story{Enter}");
    await user.click(await screen.findByRole("link", { name: "Story One" }));

    expect(track).toHaveBeenCalledWith({
      type: "search_performed",
      properties: { query: "story", resultCount: 1 },
    });
    expect(track).toHaveBeenCalledWith({
      type: "search_result_clicked",
      properties: {
        query: "story",
        articleId: "article-1",
        articleSlug: "story-1",
        position: 1,
      },
    });
  });
});
