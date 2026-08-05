export type SelectedSnapSlideArgs = Readonly<{
  selectedIndex: number;
  slideIndex: number;
  snapCount: number;
}>;

// With align:"start", embla trims trailing snaps into the last one, so the
// last snap owns every slide from its own index onward.
export const isSlideInSelectedSnap = ({
  selectedIndex,
  slideIndex,
  snapCount,
}: SelectedSnapSlideArgs): boolean => {
  if (snapCount === 0) {
    return false;
  }
  return selectedIndex === snapCount - 1
    ? slideIndex >= selectedIndex
    : slideIndex === selectedIndex;
};
