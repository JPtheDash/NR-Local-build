import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { SearchResultsPage } from "@/components/SearchResults/SearchResultsPage";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import type { ContentHit } from "@/lib/content-search/types";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = Array.from({ length: 12 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `Story number ${index + 1}`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  authors: [],
}));

function renderPage(hits: readonly ContentHit[] = fixtureHits) {
  render(
    <SearchResultsPage
      indexName="stories"
      createSearchClient={() => createFixtureSearchClient(hits)}
    />,
  );
}

describe("SearchResultsPage", () => {
  afterEach(() => {
    // Undo any ?q= the search box mirrored into the URL.
    window.history.replaceState(null, "", "/");
  });

  it("shows summary and authors skeletons before the first results arrive", async () => {
    render(
      <SearchResultsPage
        indexName="stories"
        createSearchClient={() =>
          createFixtureSearchClient(fixtureHits, { delayMs: 200 })
        }
      />,
    );

    expect(
      await screen.findByTestId("search-summary-skeleton"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("search-authors-skeleton")).toBeInTheDocument();

    // Once results land, the skeletons give way to the real summary and rows.
    expect(
      await screen.findByRole("link", { name: "Story number 1" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByTestId("search-summary-skeleton"),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.queryByTestId("search-authors-skeleton"),
    ).not.toBeInTheDocument();
  });

  it("renders the search box and the first page of results", async () => {
    renderPage();

    expect(await screen.findByRole("searchbox")).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "Story number 1" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Story number/ })).toHaveLength(
      10,
    );
  });

  it("renders the Stories section heading", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
  });

  it("shows more results after clicking Load More", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Load More" }));

    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: /Story number/ }),
      ).toHaveLength(12);
    });
  });

  it("filters results by the search query", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(await screen.findByRole("searchbox"), "Story number 1");

    expect(
      await screen.findByRole("link", { name: "Story number 1" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: "Story number 2" }),
      ).not.toBeInTheDocument();
    });
  });

  it("shows an empty state when no results match", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(await screen.findByRole("searchbox"), "no such story");

    expect(
      await screen.findByText(
        "No stories match your search. Try different keywords, or remove some filters.",
      ),
    ).toBeInTheDocument();
  });

  it("hides the Authors section when no authors match", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(await screen.findByRole("searchbox"), "no such story");

    await screen.findByText(
      "No stories match your search. Try different keywords, or remove some filters.",
    );
    expect(
      screen.queryByRole("heading", { name: "Authors" }),
    ).not.toBeInTheDocument();
  });

  it("shows the real Algolia authors facet in the Authors section", async () => {
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [{ _id: "Jane Doe", name: "Jane Doe" }],
      },
      {
        objectID: "a2",
        title: "Story B",
        slug: "story-b",
        href: "/b",
        authors: [{ _id: "John Smith", name: "John Smith" }],
      },
    ];
    renderPage(hits);

    expect(
      await screen.findByRole("checkbox", { name: "Jane Doe" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "John Smith" }),
    ).toBeInTheDocument();
  });

  it("marks an author as refined after toggling them in the Authors section", async () => {
    const user = userEvent.setup();
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [{ _id: "Jane Doe", name: "Jane Doe" }],
      },
    ];
    renderPage(hits);

    const authorCheckbox = await screen.findByRole("checkbox", {
      name: "Jane Doe",
    });
    expect(authorCheckbox).not.toBeChecked();

    await user.click(authorCheckbox);

    expect(authorCheckbox).toBeChecked();
  });

  it("shows the content type facet and narrows results when toggled", async () => {
    const user = userEvent.setup();
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        articleType: "article",
      },
      {
        objectID: "a2",
        title: "Story B",
        slug: "story-b",
        href: "/b",
        authors: [],
        articleType: "video",
      },
    ];
    renderPage(hits);

    await user.click(
      await screen.findByRole("button", { name: "Filter by Content Type" }),
    );
    await user.click(screen.getByRole("checkbox", { name: /Video/ }));

    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: "Story A" }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: "Story B" })).toBeInTheDocument();
  });

  it("reorders results when selecting a newest-to-oldest sort", async () => {
    const user = userEvent.setup();
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        publishedAt: "2024-01-01T00:00:00.000Z",
      },
      {
        objectID: "a2",
        title: "Story B",
        slug: "story-b",
        href: "/b",
        authors: [],
        publishedAt: "2024-03-01T00:00:00.000Z",
      },
      {
        objectID: "a3",
        title: "Story C",
        slug: "story-c",
        href: "/c",
        authors: [],
        publishedAt: "2024-02-01T00:00:00.000Z",
      },
    ];
    renderPage(hits);
    await screen.findByRole("link", { name: "Story A" });

    await user.click(screen.getByRole("button", { name: "Sort by Relevance" }));
    await user.click(screen.getByRole("radio", { name: "Newest to Oldest" }));

    await waitFor(() => {
      const links = screen.getAllByRole("link", { name: /Story [ABC]/ });
      expect(links.map((link) => link.textContent)).toEqual([
        "Story B",
        "Story C",
        "Story A",
      ]);
    });
  });

  it("shows the date filter trigger with the indexed year bounds", async () => {
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        publishedAt: "1998-06-01T00:00:00.000Z",
      },
      {
        objectID: "a2",
        title: "Story B",
        slug: "story-b",
        href: "/b",
        authors: [],
        publishedAt: "2020-01-01T00:00:00.000Z",
      },
    ];
    renderPage(hits);

    const trigger = await screen.findByRole("button", {
      name: "Selected range: 1998 to 2020",
    });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent("1998 - 2020");
  });

  it("narrows results after committing a new date range via the slider", async () => {
    const user = userEvent.setup();
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        publishedAt: "1998-06-01T00:00:00.000Z",
      },
      {
        objectID: "a2",
        title: "Story B",
        slug: "story-b",
        href: "/b",
        authors: [],
        publishedAt: "2020-01-01T00:00:00.000Z",
      },
    ];
    renderPage(hits);

    await user.click(
      await screen.findByRole("button", {
        name: "Selected range: 1998 to 2020",
      }),
    );
    const [minThumb] = screen.getAllByRole("slider");
    minThumb.focus();
    // One year-step already moves the lower bound past Story A (1998) while
    // staying well under Story B (2020).
    await user.keyboard("{ArrowRight}");

    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: "Story A" }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: "Story B" })).toBeInTheDocument();
  });

  it("shows recommended topics from the current results", async () => {
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        // The mocked lookup handler echoes the id back as the title, so
        // matching id and name here keeps the facet value readable.
        topics: [{ _id: "Election Integrity", name: "Election Integrity" }],
      },
    ];
    renderPage(hits);

    expect(
      await screen.findByRole("heading", { name: "Follow these topics" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Election Integrity")).toBeInTheDocument();
  });

  it("excludes topics the user already follows from the recommended list", async () => {
    const hits: ContentHit[] = [
      {
        objectID: "a1",
        title: "Story A",
        slug: "story-a",
        href: "/a",
        authors: [],
        topics: [
          { _id: "Election Integrity", name: "Election Integrity" },
          { _id: "Voter Fraud", name: "Voter Fraud" },
        ],
      },
    ];
    render(
      <FollowsProvider
        statePromise={fulfilledFollowState({
          ...EMPTY_FOLLOW_STATE,
          topics: ["Election Integrity"],
        })}
      >
        <SearchResultsPage
          indexName="stories"
          createSearchClient={() => createFixtureSearchClient(hits)}
        />
      </FollowsProvider>,
    );

    expect(await screen.findByText("Voter Fraud")).toBeInTheDocument();
    expect(screen.queryByText("Election Integrity")).not.toBeInTheDocument();
  });

  it("does not show the recommended topics section when no results have topics", async () => {
    renderPage();

    await screen.findByRole("link", { name: "Story number 1" });
    expect(
      screen.queryByRole("heading", { name: "Follow these topics" }),
    ).not.toBeInTheDocument();
  });
});
