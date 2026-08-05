import { Activity } from "react";

import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { ContentListing } from "@/components/ContentListing/ContentListing";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import type { ContentHit } from "@/lib/content-search/types";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor, within } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = Array.from({ length: 7 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `Story number ${index + 1}`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  authors: [],
}));

function renderListing(hits: readonly ContentHit[] = fixtureHits) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <ContentListing
        createSearchClient={() => createFixtureSearchClient(hits)}
        indexName="stories"
        heading="Stories"
        hitsPerPage={5}
      />
    </FollowsProvider>,
  );
}

describe("ContentListing sort and inline slots", () => {
  it("offers no sort control unless the list opts in", async () => {
    renderListing();

    await screen.findByRole("link", { name: "Story number 1" });
    expect(
      screen.queryByRole("combobox", { name: "Sort by" }),
    ).not.toBeInTheDocument();
  });

  it("offers Newest and Oldest when sorting is enabled", async () => {
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <ContentListing
          enableSort
          heading="Stories"
          indexName="stories"
          createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        />
      </FollowsProvider>,
    );

    const sort = await screen.findByRole("combobox", { name: "Sort by" });
    expect(sort).toHaveTextContent("Newest");

    await userEvent.setup().click(sort);
    expect(screen.getByRole("option", { name: "Oldest" })).toBeInTheDocument();
  });

  it("renders inline slots after the row they belong to", async () => {
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <ContentListing
          heading="Stories"
          indexName="stories"
          inlineSlots={[
            { afterIndex: 1, content: <span data-testid="slot-a" /> },
          ]}
          createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        />
      </FollowsProvider>,
    );

    await screen.findByRole("link", { name: "Story number 1" });
    const items = screen.getAllByRole("listitem");
    const slotIndex = items.findIndex((item) =>
      within(item).queryByTestId("slot-a"),
    );
    const storiesBefore = items
      .slice(0, slotIndex)
      .filter((item) => within(item).queryByRole("link")).length;

    expect(slotIndex).toBeGreaterThan(-1);
    expect(storiesBefore).toBe(2);
  });
});

describe("ContentListing", () => {
  afterEach(() => {
    // Undo any ?q= the search box mirrored into the URL.
    window.history.replaceState(null, "", "/");
  });

  it("renders the heading and the first page of results", async () => {
    renderListing();
    expect(
      screen.getByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "Story number 1" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(
      screen.getByRole("button", { name: "Load More" }),
    ).toBeInTheDocument();
  });

  it("appends the next page on Load More and hides the button on the last page", async () => {
    renderListing();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "Load More" }));

    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(7);
    });
    expect(
      screen.queryByRole("button", { name: "Load More" }),
    ).not.toBeInTheDocument();
  });

  it("filters results through the search box", async () => {
    renderListing();
    const user = userEvent.setup();

    await user.type(await screen.findByRole("searchbox"), "number 7");

    expect(
      await screen.findByRole("link", { name: "Story number 7" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });
  });

  it("seeds the search from the ?q= URL param on load", async () => {
    window.history.replaceState(null, "", "/?q=number+7");
    renderListing();

    expect(await screen.findByRole("searchbox")).toHaveValue("number 7");
    expect(
      await screen.findByRole("link", { name: "Story number 7" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });
  });

  it("mirrors the typed search term into the ?q= URL param", async () => {
    renderListing();
    const user = userEvent.setup();

    await user.type(await screen.findByRole("searchbox"), "number 7");

    await waitFor(() => {
      expect(window.location.search).toBe("?q=number+7");
    });
  });

  it("drops the ?q= URL param when the search is cleared", async () => {
    renderListing();
    const user = userEvent.setup();

    await user.type(await screen.findByRole("searchbox"), "number 7");
    await waitFor(() => {
      expect(window.location.search).toBe("?q=number+7");
    });
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(window.location.search).toBe("");
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("shows an empty-search message when nothing matches", async () => {
    renderListing();
    const user = userEvent.setup();

    await user.type(await screen.findByRole("searchbox"), "zebra unicorns");

    expect(
      await screen.findByText("No stories match your search."),
    ).toBeInTheDocument();
  });

  it("shows the empty state for a source with no content", async () => {
    renderListing([]);
    expect(
      await screen.findByText("No stories to show yet."),
    ).toBeInTheDocument();
  });

  it("recovers the search after a hidden Activity restore (back/forward)", async () => {
    const listing = (
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <ContentListing
          createSearchClient={() => createFixtureSearchClient(fixtureHits)}
          indexName="stories"
          heading="Stories"
          hitsPerPage={5}
        />
      </FollowsProvider>
    );
    const { rerender } = render(<Activity mode="visible">{listing}</Activity>);
    const user = userEvent.setup();
    await user.type(await screen.findByRole("searchbox"), "number 7");
    await waitFor(() => {
      expect(window.location.search).toBe("?q=number+7");
    });
    // Let the filtered results land before hiding, so the restore starts from
    // a settled tree.
    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });

    // Hide long enough for react-instantsearch's scheduled widget cleanup to
    // fire (it removes every widget), then re-show — mirroring Next's
    // back/forward restoration.
    rerender(<Activity mode="hidden">{listing}</Activity>);
    await new Promise((resolve) => {
      setTimeout(resolve, 150);
    });
    rerender(<Activity mode="visible">{listing}</Activity>);

    // The remount reseeds from the URL: same term, freshly working search.
    // The epoch bump, remount, and re-search are each scheduled a macrotask
    // apart, so under a loaded machine the chain can outlast the default 1s
    // query timeout — wait generously.
    expect(await screen.findByRole("searchbox")).toHaveValue("number 7");
    expect(
      await screen.findByRole(
        "link",
        { name: "Story number 7" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    // And the rebuilt widgets respond to input again.
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(
      () => {
        expect(screen.getAllByRole("listitem")).toHaveLength(5);
      },
      { timeout: 5000 },
    );
  });

  it("removes an unsaved row when hideUnsavedArticles is set", async () => {
    clerkMockState.isSignedIn = true;
    const savedState = {
      ...EMPTY_FOLLOW_STATE,
      articles: ["article-1", "article-2"],
    };
    // The follows POST acknowledges with article-1 removed.
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          Response.json({ ...savedState, articles: ["article-2"] }),
        ),
      ),
    );
    render(
      <FollowsProvider statePromise={fulfilledFollowState(savedState)}>
        <ContentListing
          createSearchClient={() =>
            createFixtureSearchClient(fixtureHits.slice(0, 2))
          }
          indexName="saved-articles"
          heading="Stories"
          hideUnsavedArticles
        />
      </FollowsProvider>,
    );
    const user = userEvent.setup();

    const [unsaveButton] = await screen.findAllByRole("button", {
      name: "Remove Story number 1 from saved articles",
    });
    await user.click(unsaveButton);

    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: "Story number 1" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: "Story number 2" }),
    ).toBeInTheDocument();
  });

  it("does not fire an internal search_result_clicked event without Algolia click Insights configured", async () => {
    const track = vi.fn();
    render(
      <TrackingContext value={track}>
        <FollowsProvider
          statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}
        >
          <ContentListing
            createSearchClient={() => createFixtureSearchClient(fixtureHits)}
            indexName="stories"
            heading="Stories"
          />
        </FollowsProvider>
      </TrackingContext>,
    );
    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("link", { name: "Story number 1" }),
    );

    expect(track).not.toHaveBeenCalled();
  });
});
