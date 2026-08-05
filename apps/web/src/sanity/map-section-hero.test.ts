import { describe, expect, it } from "vitest";

import { selectSectionHeroArticles } from "@/sanity/map-section-hero";

type TestArticle = Parameters<typeof selectSectionHeroArticles>[0][number];

const article = (id: string) =>
  ({
    _id: id,
    title: id,
    slug: id,
    articleType: "standard",
    section: { slug: "bench-memos" },
    podcastSeries: null,
    summaryDek: null,
    mobileSummaryDek: null,
    heroImage: null,
    byline: null,
    topics: null,
  }) as unknown as TestArticle;

const ids = (articles: readonly TestArticle[]) => articles.map((a) => a._id);

const latest = [article("l1"), article("l2"), article("l3"), article("l4")];

describe("selectSectionHeroArticles", () => {
  it("uses the three most recent stories when nothing is curated", () => {
    expect(ids(selectSectionHeroArticles([], latest))).toEqual([
      "l1",
      "l2",
      "l3",
    ]);
  });

  it("leads with a single curated story and fills the rest by recency", () => {
    expect(ids(selectSectionHeroArticles([article("c1")], latest))).toEqual([
      "c1",
      "l1",
      "l2",
    ]);
  });

  it("keeps two curated stories in the editor's order ahead of the fill", () => {
    expect(
      ids(selectSectionHeroArticles([article("c1"), article("c2")], latest)),
    ).toEqual(["c1", "c2", "l1"]);
  });

  it("uses only the curated stories when three are picked", () => {
    expect(
      ids(
        selectSectionHeroArticles(
          [article("c1"), article("c2"), article("c3")],
          latest,
        ),
      ),
    ).toEqual(["c1", "c2", "c3"]);
  });

  it("never repeats a curated story that is also among the recent ones", () => {
    expect(ids(selectSectionHeroArticles([article("l2")], latest))).toEqual([
      "l2",
      "l1",
      "l3",
    ]);
  });

  it("ignores curated stories beyond the three slots", () => {
    expect(
      ids(
        selectSectionHeroArticles(
          [article("c1"), article("c2"), article("c3"), article("c4")],
          latest,
        ),
      ),
    ).toEqual(["c1", "c2", "c3"]);
  });

  it("returns fewer than three when the section cannot fill the slots", () => {
    expect(ids(selectSectionHeroArticles([], [article("l1")]))).toEqual(["l1"]);
  });
});
