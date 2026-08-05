import { describe, expect, it } from "vitest";

import {
  mapArticleListCard,
  mapArticleListCards,
} from "./map-article-list-card";

const article = (overrides: Record<string, unknown> = {}) => ({
  _id: "article-1",
  title: "Article Title",
  slug: "article-title",
  articleType: "article" as const,
  section: { slug: "politics" },
  podcastSeries: null,
  byline: { authors: [] },
  heroImage: null,
  publicationDate: "2026-05-01",
  ...overrides,
});

describe("mapArticleListCard", () => {
  it("maps an article to a list card", () => {
    expect(mapArticleListCard(article())).toEqual({
      articleId: "article-1",
      title: "Article Title",
      href: "/politics/article-title",
      authors: [],
      publishedAt: "2026-05-01",
    });
  });

  it("returns null when the article has no title or slug", () => {
    expect(mapArticleListCard(article({ title: null }))).toBeNull();
  });

  it("returns null when a standard article has no section", () => {
    expect(mapArticleListCard(article({ section: null }))).toBeNull();
  });

  it("omits publishedAt when publicationDate is missing", () => {
    const card = mapArticleListCard(article({ publicationDate: null }));
    expect(card?.publishedAt).toBeUndefined();
  });
});

describe("mapArticleListCards", () => {
  it("drops unmappable articles and keeps the rest", () => {
    const cards = mapArticleListCards([
      article({ _id: "a", slug: "a" }),
      article({ _id: "b", title: null }),
      null,
    ]);

    expect(cards.map((card) => card.articleId)).toEqual(["a"]);
  });

  it("returns an empty array when given null", () => {
    expect(mapArticleListCards(null)).toEqual([]);
  });
});
