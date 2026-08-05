import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { ArticleContentPackagesSection } from "@/components/ArticleContentPackagesSection/ArticleContentPackagesSection";

vi.mock(
  "@/components/SlowArticleYouMayAlsoLike/SlowArticleYouMayAlsoLikeServer",
  () => ({
    SlowArticleYouMayAlsoLikeServer: () => (
      <div data-testid="slow-article-you-may-also-like" />
    ),
  }),
);

vi.mock(
  "@/components/ArticleContentPackagesSection/DeferredArticleContentPackages",
  () => ({
    DeferredArticleContentPackages: ({
      fetcher,
    }: {
      fetcher: () => Promise<unknown>;
    }) => (
      <div
        data-testid="deferred-content-packages"
        data-has-fetcher={typeof fetcher === "function"}
      />
    ),
  }),
);

const noopFetcher = () =>
  Promise.resolve({
    highDensity: null,
    standardCard: null,
    stickyAd: null,
    topicList: null,
  });

describe("ArticleContentPackagesSection", () => {
  it("renders two billboard ad placeholders", () => {
    render(
      <ArticleContentPackagesSection contentPackagesFetcher={noopFetcher} />,
    );

    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });

  it("passes the fetcher through to the deferred content packages wrapper", () => {
    render(
      <ArticleContentPackagesSection contentPackagesFetcher={noopFetcher} />,
    );

    expect(screen.getByTestId("deferred-content-packages")).toHaveAttribute(
      "data-has-fetcher",
      "true",
    );
  });

  it("renders the You May Also Like package when its props are provided", () => {
    render(
      <ArticleContentPackagesSection
        contentPackagesFetcher={noopFetcher}
        youMayAlsoLike={{ flag: null, articleId: "article-1" }}
      />,
    );

    expect(
      screen.getByTestId("slow-article-you-may-also-like"),
    ).toBeInTheDocument();
  });

  it("does not render the You May Also Like package without its props", () => {
    render(
      <ArticleContentPackagesSection contentPackagesFetcher={noopFetcher} />,
    );

    expect(
      screen.queryByTestId("slow-article-you-may-also-like"),
    ).not.toBeInTheDocument();
  });
});
