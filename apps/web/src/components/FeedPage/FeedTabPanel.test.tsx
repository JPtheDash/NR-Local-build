import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FeedTabPanel } from "@/components/FeedPage/FeedTabPanel";
import type { FeedTabPanelProps } from "@/components/FeedPage/FeedTabPanel";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import type {
  ContentHit,
  ContentSearchClient,
} from "@/lib/content-search/types";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const hitsFor = (label: string): ContentHit[] =>
  Array.from({ length: 3 }, (_, index) => ({
    objectID: `${label}-${index + 1}`,
    title: `${label} story ${index + 1}`,
    slug: `${label}-${index + 1}`,
    href: `/article/${label}-${index + 1}`,
    authors: [{ _id: "person-1", name: "Rich Lowry" }],
    publishedAt: new Date(2026, 0, index + 1).toISOString(),
    articleType: "article" as const,
  }));

const latestHits = hitsFor("Latest");

function renderPanel(overrides: Partial<FeedTabPanelProps> = {}) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <FeedTabPanel tab="feed" heading="Stories" {...overrides} />
    </FollowsProvider>,
  );
}

// Every panel renders through the shared list, so a single response body
// satisfies whichever content-list endpoint the tab happens to call.
const contentListResponse = (label: string) =>
  Response.json({
    hits: hitsFor(label),
    page: 0,
    nbPages: 1,
    nbHits: 3,
    hitsPerPage: 40,
  });

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: string) => {
      const url = input;
      // ManageFollowing fetches its details on mount; an empty result suffices.
      if (url.startsWith("/api/me/follows")) {
        return Promise.resolve(
          Response.json({ topics: [], authors: [], tags: [] }),
        );
      }
      return Promise.resolve(contentListResponse("Api"));
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  // Undo any ?q= the search box mirrored into the URL.
  window.history.replaceState(null, "", "/");
});

describe("FeedTabPanel", () => {
  it("renders the Your Feed list", async () => {
    renderPanel({
      tab: "feed",
      createSearchClient: () => createFixtureSearchClient(hitsFor("Feed")),
    });
    expect(
      await screen.findByRole("link", { name: "Feed story 1" }),
    ).toBeInTheDocument();
  });

  it("renders the Saved Articles list", async () => {
    renderPanel({
      tab: "saved",
      createSearchClient: () => createFixtureSearchClient(hitsFor("Saved")),
    });
    expect(
      await screen.findByRole("link", { name: "Saved story 1" }),
    ).toBeInTheDocument();
  });

  it("renders Manage Following", async () => {
    renderPanel({ tab: "manage" });
    expect(
      await screen.findByText("You aren't following any topics yet."),
    ).toBeInTheDocument();
  });

  it("keeps Your Feed on its content-list API route", async () => {
    renderPanel({ tab: "feed" });

    await screen.findByRole("link", { name: "Api story 1" });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/content-list/your-feed?"),
    );
  });

  it("keeps Saved Articles on its API route", async () => {
    renderPanel({ tab: "saved" });

    await screen.findByRole("link", { name: "Api story 1" });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/me/saved-articles?"),
    );
  });
});

const createFailingSearchClient = (): ContentSearchClient => ({
  search: () => Promise.reject(new Error("Algolia unavailable")),
});

describe("FeedTabPanel: The Latest", () => {
  it("lists Algolia hits instead of calling a content-list route", async () => {
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    expect(
      await screen.findByRole("link", { name: "Latest story 3" }),
    ).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining("/api/content-list"),
    );
  });

  // The fixture backend only date-sorts when the request carries a `_date_desc`
  // index, so newest-first output proves the date replica is the active index.
  it("opens on the date-sorted replica, newest first", async () => {
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    await screen.findByRole("link", { name: "Latest story 3" });
    const titles = screen
      .getAllByRole("link")
      .map((link) => link.textContent)
      .filter((text) => text?.startsWith("Latest story"));
    expect(titles).toEqual([
      "Latest story 3",
      "Latest story 2",
      "Latest story 1",
    ]);
  });

  it("offers only the newest/oldest sort, without the search page's filters", async () => {
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    await screen.findByRole("link", { name: "Latest story 3" });
    expect(
      screen.getByRole("button", { name: "Sort by Newest to Oldest" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Filter by Author" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Filter by Content Type" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Showing 3 Results")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Stories" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Authors")).not.toBeInTheDocument();
  });

  it("switches to the oldest-first replica from the sort dropdown", async () => {
    const user = userEvent.setup();
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    await screen.findByRole("link", { name: "Latest story 3" });
    await user.click(
      screen.getByRole("button", { name: "Sort by Newest to Oldest" }),
    );
    await user.click(screen.getByRole("radio", { name: "Oldest to Newest" }));

    await screen.findByRole("button", { name: "Sort by Oldest to Newest" });
    await waitFor(() => {
      const titles = screen
        .getAllByRole("link")
        .map((link) => link.textContent)
        .filter((text) => text?.startsWith("Latest story"));
      expect(titles).toEqual([
        "Latest story 1",
        "Latest story 2",
        "Latest story 3",
      ]);
    });
  });

  it("searches Algolia for the typed query and mirrors it into the URL", async () => {
    const user = userEvent.setup();
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    await screen.findByRole("link", { name: "Latest story 3" });
    await user.type(screen.getByRole("searchbox"), "story 2{Enter}");

    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: "Latest story 3" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: "Latest story 2" }),
    ).toBeInTheDocument();
    expect(window.location.search).toBe("?q=story+2");
  });

  it("opens on the query from the URL", async () => {
    window.history.replaceState(null, "", "/me/latest?q=story+1");
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient(latestHits),
    });

    expect(
      await screen.findByRole("link", { name: "Latest story 1" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("story 1");
    expect(
      screen.queryByRole("link", { name: "Latest story 3" }),
    ).not.toBeInTheDocument();
  });

  it("shows the empty copy when Algolia returns nothing", async () => {
    renderPanel({
      tab: "latest",
      createSearchClient: () => createFixtureSearchClient([]),
    });

    expect(
      await screen.findByText("No stories to show yet."),
    ).toBeInTheDocument();
  });

  it("shows the error copy when the Algolia request fails", async () => {
    renderPanel({
      tab: "latest",
      createSearchClient: createFailingSearchClient,
    });

    expect(
      await screen.findByText(
        "Something went wrong loading stories. Please try again.",
      ),
    ).toBeInTheDocument();
  });
});
