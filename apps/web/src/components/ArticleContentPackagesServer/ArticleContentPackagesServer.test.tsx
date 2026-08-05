import type { ArticleContentPackagesSectionProps } from "@/components/ArticleContentPackagesSection/ArticleContentPackagesSection";
import { render } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

const mockFetchArticleContentPackagesAction = vi.hoisted(() => vi.fn());
const mockArticleContentPackagesSection = vi.hoisted(() =>
  vi.fn<(props: ArticleContentPackagesSectionProps) => null>(),
);

vi.mock("@/sanity/get-article-content-packages", () => ({
  fetchArticleContentPackagesAction: mockFetchArticleContentPackagesAction,
}));

vi.mock(
  "@/components/ArticleContentPackagesSection/ArticleContentPackagesSection",
  () => ({
    ArticleContentPackagesSection: mockArticleContentPackagesSection,
  }),
);

import { ArticleContentPackagesServer } from "@/components/ArticleContentPackagesServer/ArticleContentPackagesServer";
import type { ArticleForContentPackages } from "@/sanity/map-article-content-packages";

// Includes fields well beyond ArticleForContentPackages (bodyCopy, authors,
// accessLevel) to mirror the real callers, which pass the full page-level
// article object — TypeScript's Pick<> doesn't strip these at runtime.
const article = {
  _id: "article-1",
  topics: [{ _id: "topic-1", slug: "trade-tariffs" }],
  tags: [{ label: "Tariffs", value: "tariffs" }],
  section: { _id: "section-1" },
  bodyCopy: [{ _type: "block", _key: "b1", children: [], style: "normal" }],
  authors: [{ _id: "author-1", shortBio: [{ _type: "block" }] }],
  accessLevel: { entitlementCode: "dca" },
} as unknown as ArticleForContentPackages;

const fetchOptions = { perspective: "published" as const, stega: false };

const resolvedData = {
  highDensity: null,
  standardCard: null,
  stickyAd: null,
  topicList: null,
};

describe("ArticleContentPackagesServer", () => {
  it("binds the Server Action to only the fields the query needs, not the full article", async () => {
    mockArticleContentPackagesSection.mockReturnValue(null);
    mockFetchArticleContentPackagesAction.mockResolvedValue(resolvedData);

    render(await ArticleContentPackagesServer({ article, fetchOptions }));

    const { contentPackagesFetcher } =
      mockArticleContentPackagesSection.mock.calls[0][0];
    await contentPackagesFetcher();

    expect(mockFetchArticleContentPackagesAction).toHaveBeenCalledWith(
      {
        _id: "article-1",
        topics: article.topics,
        tags: article.tags,
        section: article.section,
      },
      expect.any(Object),
      fetchOptions,
    );
  });
});
