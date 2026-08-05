import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { TopicStoriesPackage } from "@/components/TopicHubPage/TopicStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = [
  {
    objectID: "article-1",
    title: "Supreme Court Sides with Pregnancy Resource Center",
    slug: "supreme-court-sides-with-pregnancy-resource-center",
    href: "/news/supreme-court-sides-with-pregnancy-resource-center",
    authors: [
      {
        _id: "person-1",
        name: "Brittany Bernstein",
        href: "/authors/brittany-bernstein",
      },
    ],
  },
];

describe("TopicStoriesPackage", () => {
  afterEach(() => {
    // Undo any ?q= the search box mirrored into the URL.
    window.history.replaceState(null, "", "/");
  });

  it("renders the heading, the listing, and the side rail", async () => {
    render(
      <TopicStoriesPackage
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        newsletter={{
          title: "Politics & Policy",
          frequencyLabel: "Weekly",
          image: { src: "/newsletter-cover.jpg" },
        }}
        topicId="topic-1"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /Supreme Court Sides/u }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Politics & Policy").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });

  it("offers a sort control, which the author hub does not", async () => {
    render(
      <TopicStoriesPackage
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        topicId="topic-1"
      />,
    );

    expect(await screen.findByLabelText("Sort by")).toBeInTheDocument();
  });

  it("renders without a newsletter when none is configured", async () => {
    render(
      <TopicStoriesPackage
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        topicId="topic-1"
      />,
    );

    expect(
      await screen.findByRole("link", { name: /Supreme Court Sides/u }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Politics & Policy")).not.toBeInTheDocument();
  });

  it("keeps the active search when the sort changes", async () => {
    const unrelatedHit: ContentHit = {
      objectID: "article-2",
      title: "The War Has Destroyed the Iranian Economy",
      slug: "the-war-has-destroyed-the-iranian-economy",
      href: "/news/the-war-has-destroyed-the-iranian-economy",
      authors: [],
    };
    // Only sort=oldest requests are served this hit, so its appearance proves
    // the post-sort request carried both the sort and the active search.
    const oldestOnlyHit: ContentHit = {
      objectID: "article-3",
      title: "Supreme Court Oldest Marker",
      slug: "supreme-court-oldest-marker",
      href: "/news/supreme-court-oldest-marker",
      authors: [],
    };

    render(
      <TopicStoriesPackage
        createSearchClient={() =>
          createFixtureSearchClient([...fixtureHits, unrelatedHit], {
            oldestHits: [...fixtureHits, unrelatedHit, oldestOnlyHit],
          })
        }
        heading="Stories"
        topicId="topic-1"
      />,
    );
    const user = userEvent.setup();

    await user.type(await screen.findByRole("searchbox"), "Supreme");
    await waitFor(() => {
      expect(
        screen.queryByRole("link", { name: /Iranian Economy/u }),
      ).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(screen.getByRole("option", { name: "Oldest" }));

    expect(
      await screen.findByRole("link", { name: /Oldest Marker/u }),
    ).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("Supreme");
    expect(
      screen.queryByRole("link", { name: /Iranian Economy/u }),
    ).not.toBeInTheDocument();
  });
});
