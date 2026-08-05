import { describe, expect, it, vi } from "vitest";

import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import {
  mapSectionAuthors,
  mergeSectionAuthors,
} from "@/sanity/map-section-authors";

type People = Parameters<typeof mapSectionAuthors>[1];

// Authors in these doubles carry no imagery; the mapper only needs a callable.
const buildImage = vi.fn();

const person = (id: string, name: string) => ({
  _id: id,
  displayNameByline: name,
  slug: name.toLowerCase().replaceAll(/\s+/gu, "-"),
  firstName: name.split(" ", 1)[0],
  middleName: null,
  lastName: name.split(" ").at(-1),
  headshot: null,
  podcastSeries: null,
});

const people = (...ps: ReturnType<typeof person>[]) => ps as unknown as People;

const author = (id: string) =>
  ({
    id,
    name: id,
    link: { href: `/authors/${id}` },
    articles: [],
  }) as unknown as AuthorContentPackageAuthor;

const ids = (authors: readonly AuthorContentPackageAuthor[]) =>
  authors.map((a) => a.id);

describe("mapSectionAuthors", () => {
  it("orders authors by where they first appear in the byline window", () => {
    // The hydrating query returns documents in its own order, not the window's.
    const result = mapSectionAuthors(
      ["p3", "p1", "p2"],
      people(
        person("p1", "Ada One"),
        person("p2", "Bob Two"),
        person("p3", "Cy Three"),
      ),
      {},
      buildImage,
    );

    expect(ids(result)).toEqual(["p3", "p1", "p2"]);
  });

  it("lists a repeatedly bylined author once, at their earliest position", () => {
    const result = mapSectionAuthors(
      ["p1", "p2", "p1"],
      people(person("p1", "Ada One"), person("p2", "Bob Two")),
      {},
      buildImage,
    );

    expect(ids(result)).toEqual(["p1", "p2"]);
  });

  it("skips ids with no matching author document", () => {
    const result = mapSectionAuthors(
      ["missing", "p1"],
      people(person("p1", "Ada One")),
      {},
      buildImage,
    );

    expect(ids(result)).toEqual(["p1"]);
  });

  it("returns nothing when the window named no authors", () => {
    expect(mapSectionAuthors([], people(), {}, buildImage)).toEqual([]);
  });

  it("attaches each author's own articles from the resolved window", () => {
    const result = mapSectionAuthors(
      ["p1", "p2"],
      people(person("p1", "Ada One"), person("p2", "Bob Two")),
      {
        p1: [
          {
            _id: "a1",
            title: "Ada's story",
            slug: "adas-story",
            articleType: "article",
            section: { slug: "politics" },
            podcastSeries: null,
            heroImage: null,
          },
        ],
      },
      () => ({ alt: "", height: 80, sizes: "80px", src: "/a.jpg", width: 80 }),
    );

    expect(result[0]?.articles.map((article) => article.id)).toEqual(["a1"]);
    expect(result[1]?.articles).toEqual([]);
  });
});

describe("mergeSectionAuthors", () => {
  it("puts curated authors first in the editor's order", () => {
    const result = mergeSectionAuthors(
      [author("c1"), author("c2")],
      [author("d1")],
    );

    expect(ids(result)).toEqual(["c1", "c2", "d1"]);
  });

  it("does not repeat a curated author who also published recently", () => {
    const result = mergeSectionAuthors(
      [author("c1")],
      [author("d1"), author("c1"), author("d2")],
    );

    expect(ids(result)).toEqual(["c1", "d1", "d2"]);
  });

  it("falls back to the recency order when nothing is curated", () => {
    expect(ids(mergeSectionAuthors([], [author("d1"), author("d2")]))).toEqual([
      "d1",
      "d2",
    ]);
  });
});
