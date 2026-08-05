export type PaginationSliceItem = number | "ellipsis";

const clamp = (min: number, max: number, value: number) =>
  Math.min(Math.max(min, value), max);

const range = (start: number, end: number): number[] => {
  if (start > end) {
    return [];
  }
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

const intersperseGaps = (pages: number[]): PaginationSliceItem[] =>
  pages.flatMap((page, index): PaginationSliceItem[] => {
    if (index === 0) {
      return [page];
    }
    const previous = pages[index - 1];
    return page - previous > 1 ? ["ellipsis", page] : [page];
  });

export const buildPaginationItems = (
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): PaginationSliceItem[] => {
  if (totalPages < 1) {
    return [];
  }

  if (totalPages === 1) {
    return [1];
  }

  const siblingStart = clamp(1, totalPages, currentPage - siblingCount);
  const siblingEnd = clamp(1, totalPages, currentPage + siblingCount);
  const siblings = range(siblingStart, siblingEnd);
  const pages = [...new Set([1, ...siblings, totalPages])].toSorted(
    (a, b) => a - b,
  );

  return intersperseGaps(pages);
};
