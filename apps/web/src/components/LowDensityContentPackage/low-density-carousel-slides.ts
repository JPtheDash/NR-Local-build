import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";

const MIN_EMBLA_LOOP_SLIDES = 6;

export type LowDensityCarouselSlide = Readonly<{
  item: LowDensityContentPackageItem;
  key: string;
  logicalIndex: number;
}>;

export const buildLowDensityCarouselSlides = (
  items: LowDensityContentPackageItem[],
): LowDensityCarouselSlide[] => {
  const slides = items.map((item, logicalIndex) => ({
    item,
    key: item.id,
    logicalIndex,
  }));

  if (slides.length >= MIN_EMBLA_LOOP_SLIDES) {
    return slides;
  }

  let cloneRound = 0;
  while (slides.length < MIN_EMBLA_LOOP_SLIDES) {
    for (const [index, item] of items.entries()) {
      slides.push({
        item,
        key: `${item.id}-loop-${cloneRound}-${index}`,
        logicalIndex: index,
      });
    }
    cloneRound += 1;
  }

  return slides;
};

export const resolveLowDensityLogicalSlideIndex =
  (slideCount: number) =>
  (selectedIndex: number): number =>
    slideCount === 0 ? 0 : selectedIndex % slideCount;
