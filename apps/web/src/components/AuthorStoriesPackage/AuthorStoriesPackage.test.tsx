import { describe, expect, it } from "vitest";

import { AuthorStoriesPackage } from "@/components/AuthorStoriesPackage/AuthorStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { render, screen } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = [
  {
    objectID: "article-1",
    title: "An Enemy of the American Creed",
    slug: "american-creed",
    href: "/article/american-creed",
    authors: [
      {
        _id: "person-1",
        name: "Charles C. W. Cooke",
        href: "/author/charles-c-w-cooke",
      },
    ],
  },
];

describe("AuthorStoriesPackage", () => {
  it("renders the heading, the listing, and the side rail", async () => {
    render(
      <AuthorStoriesPackage
        authorId="person-1"
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        newsletter={{
          title: "Politics & Policy",
          frequencyLabel: "Weekly",
          image: { src: "/newsletter-cover.jpg" },
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /American Creed/u }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Politics & Policy").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });
});
