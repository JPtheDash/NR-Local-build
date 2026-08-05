export const focusActiveSlide = (
  selectedIndex: number,
  slideFocusTargets: ReadonlyMap<number, HTMLElement>,
): void => {
  requestAnimationFrame(() => {
    slideFocusTargets.get(selectedIndex)?.focus({ preventScroll: true });
  });
};
