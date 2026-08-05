import { describe, expect, it } from "vitest";

import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { sectionVoicesReducer } from "@/components/SectionVoicesPackage/section-voices-state";

const author = (id: string) =>
  ({
    id,
    name: id,
    link: { href: `/authors/${id}` },
    articles: [],
  }) as unknown as AuthorContentPackageAuthor;

const initial = {
  authors: [author("a"), author("b")],
  nextPage: 1,
  hasMore: true,
};

const ids = (authors: readonly AuthorContentPackageAuthor[]) =>
  authors.map((a) => a.id);

describe("sectionVoicesReducer", () => {
  it("appends authors the carousel has not shown yet", () => {
    const next = sectionVoicesReducer(initial, {
      type: "loaded",
      authors: [author("c"), author("d")],
      page: 1,
      hasMore: true,
    });

    expect(ids(next.authors)).toEqual(["a", "b", "c", "d"]);
    expect(next.nextPage).toBe(2);
  });

  it("drops authors already on screen so a page of repeats changes nothing", () => {
    const next = sectionVoicesReducer(initial, {
      type: "loaded",
      authors: [author("a"), author("b")],
      page: 1,
      hasMore: true,
    });

    expect(ids(next.authors)).toEqual(["a", "b"]);
  });

  it("dedupes within a single page as well as against the existing list", () => {
    const next = sectionVoicesReducer(initial, {
      type: "loaded",
      authors: [author("c"), author("c"), author("b")],
      page: 1,
      hasMore: false,
    });

    expect(ids(next.authors)).toEqual(["a", "b", "c"]);
    expect(next.hasMore).toBe(false);
  });

  it("advances past a page that carried no one new", () => {
    const next = sectionVoicesReducer(initial, {
      type: "loaded",
      authors: [],
      page: 3,
      hasMore: true,
    });

    expect(next.nextPage).toBe(4);
    expect(next.hasMore).toBe(true);
  });

  it("keeps the loaded authors and stops asking when a page fails", () => {
    const next = sectionVoicesReducer(initial, { type: "failed" });

    expect(ids(next.authors)).toEqual(["a", "b"]);
    expect(next.hasMore).toBe(false);
  });
});
