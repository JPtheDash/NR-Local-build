import { describe, expect, test } from "vitest";

import { buildPaginationItems } from "@/components/ui/pagination/pagination-window";

describe("buildPaginationItems", () => {
  test("returns an empty list when totalPages is less than 1", () => {
    expect(buildPaginationItems(1, 0, 2)).toEqual([]);
  });

  test("returns a single page when totalPages is 1", () => {
    expect(buildPaginationItems(1, 1, 2)).toEqual([1]);
  });

  test("returns all pages when the range fits without ellipsis", () => {
    expect(buildPaginationItems(3, 5, 2)).toEqual([1, 2, 3, 4, 5]);
  });

  test("inserts ellipsis on both sides of the current page window", () => {
    expect(buildPaginationItems(5, 10, 2)).toEqual([
      1,
      "ellipsis",
      3,
      4,
      5,
      6,
      7,
      "ellipsis",
      10,
    ]);
  });

  test("inserts ellipsis before the last page when near the start", () => {
    expect(buildPaginationItems(2, 20, 1)).toEqual([1, 2, 3, "ellipsis", 20]);
  });

  test("inserts ellipsis after the first page when near the end", () => {
    expect(buildPaginationItems(19, 20, 1)).toEqual([
      1,
      "ellipsis",
      18,
      19,
      20,
    ]);
  });
});
