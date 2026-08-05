// A "page" is however many slides embla measures in view; unmeasured means no fetch.
const pagesPerFetch = 3;

export type AuthorLoadMoreState = Readonly<{
  hasMore: boolean;
  isLoading: boolean;
  selectedIndex: number;
  slideCount: number;
  slidesInViewCount: number;
}>;

export const resolveAuthorFetchCount = ({
  hasMore,
  isLoading,
  selectedIndex,
  slideCount,
  slidesInViewCount,
}: AuthorLoadMoreState): number | null => {
  if (!hasMore || isLoading || slideCount === 0 || slidesInViewCount === 0) {
    return null;
  }
  const remainingSnaps = slideCount - selectedIndex - 1;
  return remainingSnaps <= slidesInViewCount
    ? slidesInViewCount * pagesPerFetch
    : null;
};
