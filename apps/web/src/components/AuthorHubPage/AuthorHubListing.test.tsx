import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { AuthorHubListing } from "@/components/AuthorHubPage/AuthorHubListing";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import type {
  AuthorHit,
  ContentSearchClient,
} from "@/lib/content-search/types";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { createAuthorFixtureSearchClient } from "@/lib/test/author-fixture-search-client";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor, within } from "@/lib/test/test-utils";

const lastNames = [
  "Abel",
  "Adler",
  "Allen",
  "Anthony",
  "Austin",
  "Bahnsen",
  "Beckworth",
  "Beran",
  "Berger",
  "Bernstein",
  "Butler",
  "Camp",
];

const fixtureHits: AuthorHit[] = lastNames.map((lastName, index) => ({
  objectID: `person-${index + 1}`,
  name: `Jane ${lastName}`,
  href: `/authors/jane-${lastName.toLowerCase()}`,
  firstName: "Jane",
  lastName,
  shortBio: `Jane ${lastName} writes for National Review.`,
}));

type AuthorSearchRequest = Readonly<{
  indexName: string;
  params?: Readonly<{ page?: number; hitsPerPage?: number; query?: string }>;
}>;

const searchEmptyThenPopulated = (requests: readonly AuthorSearchRequest[]) =>
  Promise.resolve({
    results: requests.map((request) => {
      const page = request.params?.page ?? 0;
      const hitsPerPage = request.params?.hitsPerPage ?? 10;
      return {
        hits: page === 0 ? [] : fixtureHits.slice(0, hitsPerPage),
        page,
        nbHits: fixtureHits.length,
        nbPages: 2,
        hitsPerPage,
        processingTimeMS: 0,
        query: request.params?.query ?? "",
        params: "",
        index: request.indexName,
      };
    }),
  });

const createEmptyThenPopulatedSearchClient = (): ContentSearchClient => ({
  search: searchEmptyThenPopulated,
});

function renderListing(
  props: Partial<Parameters<typeof AuthorHubListing>[0]> = {},
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
      <AuthorHubListing
        createSearchClient={() => createAuthorFixtureSearchClient(fixtureHits)}
        {...props}
      />
    </FollowsProvider>,
  );
}

describe("AuthorHubListing", () => {
  afterEach(() => {
    // The search box mirrors the query into ?q=, which would otherwise seed
    // the next test's initial search state.
    window.history.replaceState({}, "", "/");
  });

  it("lists the first page of authors with a Load More control", async () => {
    renderListing();

    await screen.findByRole("link", { name: "Jane Abel" });
    expect(screen.getAllByTestId("author-hub-list-card")).toHaveLength(10);
    expect(
      screen.getByRole("button", { name: "Load More" }),
    ).toBeInTheDocument();
  });

  it("appends the next page when Load More is clicked", async () => {
    renderListing();

    await screen.findByRole("link", { name: "Jane Abel" });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Load More" }));

    await screen.findByRole("link", { name: "Jane Camp" });
    expect(screen.getAllByTestId("author-hub-list-card")).toHaveLength(12);
    expect(
      screen.queryByRole("button", { name: "Load More" }),
    ).not.toBeInTheDocument();
  });

  it("narrows the list from the search box and recovers when cleared", async () => {
    renderListing();
    const user = userEvent.setup();

    await screen.findByRole("link", { name: "Jane Abel" });
    await user.type(
      screen.getByRole("searchbox", { name: "Search authors" }),
      "bernstein",
    );

    await screen.findByRole("link", { name: "Jane Bernstein" });
    await waitFor(() => {
      expect(screen.getAllByTestId("author-hub-list-card")).toHaveLength(1);
    });

    await user.clear(screen.getByRole("searchbox", { name: "Search authors" }));
    await waitFor(() => {
      expect(screen.getAllByTestId("author-hub-list-card")).toHaveLength(10);
    });
  });

  it("shows the no-results copy for a search with no matches", async () => {
    renderListing();

    await screen.findByRole("link", { name: "Jane Abel" });
    await userEvent
      .setup()
      .type(
        screen.getByRole("searchbox", { name: "Search authors" }),
        "zzzzzz",
      );

    expect(
      await screen.findByText("No authors match your search."),
    ).toBeInTheDocument();
  });

  it("automatically continues an empty nonterminal page", async () => {
    renderListing({
      createSearchClient: createEmptyThenPopulatedSearchClient,
    });

    expect(
      await screen.findByRole("link", { name: "Jane Abel" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("No authors to show yet."),
    ).not.toBeInTheDocument();
  });

  it("shows the error copy when the search backend fails", async () => {
    renderListing({
      createSearchClient: () =>
        createAuthorFixtureSearchClient(fixtureHits, {
          failWith: new Error("boom"),
        }),
    });

    expect(
      await screen.findByText(
        "Something went wrong loading authors. Please try again.",
      ),
    ).toBeInTheDocument();
  });

  it("renders the All Authors filter", async () => {
    renderListing();

    expect(
      await screen.findByRole("combobox", { name: "Filter authors" }),
    ).toHaveTextContent("All Authors");
  });

  it("renders the inline slot after the sixth row", async () => {
    renderListing({ inlineSlot: <span data-testid="inline-ad" /> });

    await screen.findByRole("link", { name: "Jane Abel" });
    const items = screen.getAllByRole("listitem");
    const slotIndex = items.findIndex((item) =>
      within(item).queryByTestId("inline-ad"),
    );

    expect(slotIndex).toBe(6);
  });
});
