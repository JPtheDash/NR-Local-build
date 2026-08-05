import { describe, expect, it } from "vitest";

import { resolveAuthorFetchCount } from "@/components/AuthorContentPackage/author-content-package-load-more";

const nearEndState = {
  hasMore: true,
  isLoading: false,
  selectedIndex: 5,
  slideCount: 10,
  slidesInViewCount: 4,
} as const;

describe("resolveAuthorFetchCount", () => {
  it("returns null when there are no more authors", () => {
    expect(
      resolveAuthorFetchCount({ ...nearEndState, hasMore: false }),
    ).toBeNull();
  });

  it("returns null while a page is already loading", () => {
    expect(
      resolveAuthorFetchCount({ ...nearEndState, isLoading: true }),
    ).toBeNull();
  });

  it("returns null before embla reports any snaps", () => {
    expect(
      resolveAuthorFetchCount({
        ...nearEndState,
        selectedIndex: 0,
        slideCount: 0,
      }),
    ).toBeNull();
  });

  it("returns null when more than a page of snaps remains", () => {
    expect(
      resolveAuthorFetchCount({ ...nearEndState, selectedIndex: 2 }),
    ).toBeNull();
  });

  it("returns three measured pages when within a page of the end", () => {
    expect(resolveAuthorFetchCount(nearEndState)).toBe(12);
  });

  it("returns null before embla measures slides in view", () => {
    expect(
      resolveAuthorFetchCount({
        ...nearEndState,
        selectedIndex: 0,
        slideCount: 4,
        slidesInViewCount: 0,
      }),
    ).toBeNull();
  });
});
