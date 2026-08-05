import { describe, expect, it } from "vitest";

import { SectionStoriesPackage } from "@/components/SectionStoriesPackage/SectionStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";
import { render, screen } from "@/lib/test/test-utils";

const fixtureHits: ContentHit[] = [
  {
    objectID: "article-1",
    title: "A Congressional Shot Across the Bow of the FJC",
    slug: "congressional-shot-across-the-bow",
    href: "/bench-memos/congressional-shot-across-the-bow",
    authors: [
      {
        _id: "person-1",
        name: "Ed Whelan",
        href: "/authors/ed-whelan",
      },
    ],
  },
];

describe("SectionStoriesPackage", () => {
  it("renders the heading, the listing, and the side rail", async () => {
    render(
      <SectionStoriesPackage
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        newsletter={{
          title: "Bench Memos",
          frequencyLabel: "Weekly",
          image: { src: "/newsletter-cover.jpg" },
        }}
        sectionId="section-1"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Stories" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /Shot Across the Bow/u }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Bench Memos").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });

  it("keeps the ad rail when the section has no newsletter", async () => {
    render(
      <SectionStoriesPackage
        createSearchClient={() => createFixtureSearchClient(fixtureHits)}
        heading="Stories"
        sectionId="section-1"
      />,
    );

    expect(
      await screen.findByRole("link", { name: /Shot Across the Bow/u }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Bench Memos")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });
});
