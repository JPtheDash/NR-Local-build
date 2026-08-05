import { render, screen } from "@/lib/test/test-utils";
import { act, Suspense } from "react";
import { describe, expect, it } from "vitest";

import { ArticleContentPackagesResolved } from "@/components/ArticleContentPackagesSection/ArticleContentPackagesResolved";
import {
  createCardListColumn,
  createFeaturedColumn,
  createMediaColumn,
} from "@/components/HighDensityContentPackage/HighDensityContentPackage.mocks";
import {
  createStandardCardPackageSecondaryArticles,
  mockFeatured,
} from "@/components/StandardCardPackage/StandardCardPackage.mocks";
import { makeStickyAdItem } from "@/components/StickyAdContentPackage/StickyAdContentPackage.mocks";
import { mockTopicListPackage } from "@/components/TopicListContentPackage/TopicListContentPackage.mocks";
import type { ArticleContentPackagesData } from "@/sanity/map-article-content-packages";

const testImage = {
  alt: "Article image",
  height: 90,
  src: "/mock-image.jpg",
  width: 160,
};

const highDensity = {
  label: "the latest",
  columns: [
    createFeaturedColumn("column-one", 3),
    createCardListColumn("column-two", 4),
    createMediaColumn(),
    createCardListColumn("column-four", 4),
  ] as const,
};

const standardCard = {
  featured: { ...mockFeatured, image: testImage },
  secondaryArticles: createStandardCardPackageSecondaryArticles(
    "highlighted",
  ).map((article) => ({ ...article, image: testImage })),
};

const emptyData: ArticleContentPackagesData = {
  highDensity: null,
  standardCard: null,
  stickyAd: null,
  topicList: null,
};

const stickyAd = {
  items: [
    {
      ...makeStickyAdItem("sticky-1", "First sticky article"),
      image: testImage,
    },
    {
      ...makeStickyAdItem("sticky-2", "Second sticky article"),
      image: testImage,
    },
  ],
  label: "Must Reads",
};

// A component that `use()`s a promise suspends during the initial render.
// RTL's own `act` wrapping around `render()` is synchronous, so it never
// flushes that suspension; without this explicit awaited `act`, the
// resolved content never reaches the DOM (verified empirically — React
// logs "A component suspended inside an `act` scope, but the `act` call
// was not awaited" without it).
const renderResolved = (data: ArticleContentPackagesData) =>
  // eslint-disable-next-line testing-library/no-unnecessary-act, @typescript-eslint/require-await -- act's async form is what flushes the use() suspension above; there is no literal await to add
  act(async () => {
    render(
      <Suspense fallback={<div data-testid="fallback" />}>
        <ArticleContentPackagesResolved promise={Promise.resolve(data)} />
      </Suspense>,
    );
  });

describe("ArticleContentPackagesResolved", () => {
  it("renders no packages when the resolved data is empty", async () => {
    await renderResolved(emptyData);

    expect(screen.queryByText("the latest")).not.toBeInTheDocument();
    expect(screen.queryByText("Must Reads")).not.toBeInTheDocument();
  });

  it("renders the High Density Content Package when present", async () => {
    await renderResolved({ ...emptyData, highDensity });

    expect(screen.getAllByText("the latest").length).toBeGreaterThan(0);
  });

  it("renders the Standard Card Package when present", async () => {
    await renderResolved({ ...emptyData, standardCard });

    expect(screen.getAllByText(mockFeatured.title).length).toBeGreaterThan(0);
  });

  it("renders the Sticky Ad Content Package when present", async () => {
    await renderResolved({ ...emptyData, stickyAd });

    expect(screen.getAllByText("Must Reads").length).toBeGreaterThan(0);
  });

  it("renders the Topic List Content Package when present", async () => {
    await renderResolved({ ...emptyData, topicList: mockTopicListPackage });

    expect(
      screen.getAllByText(mockTopicListPackage.topics[0].title).length,
    ).toBeGreaterThan(0);
  });
});
