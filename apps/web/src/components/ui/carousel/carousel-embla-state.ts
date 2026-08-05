import type { EmblaCarouselType } from "embla-carousel";

export type CarouselScrollState = {
  canScrollPrev: boolean;
  canScrollNext: boolean;
  selectedIndex: number;
  slideCount: number;
};

export const emptyCarouselState: CarouselScrollState = {
  canScrollPrev: false,
  canScrollNext: false,
  selectedIndex: 0,
  slideCount: 0,
};

export const readCarouselState = (
  api: EmblaCarouselType,
): CarouselScrollState => ({
  canScrollPrev: api.canScrollPrev(),
  canScrollNext: api.canScrollNext(),
  selectedIndex: api.selectedScrollSnap(),
  slideCount: api.scrollSnapList().length,
});

export const subscribeToEmbla = (
  api: EmblaCarouselType,
  onStoreChange: () => void,
) => {
  api.on("reInit", onStoreChange);
  api.on("select", onStoreChange);

  return () => {
    api.off("reInit", onStoreChange);
    api.off("select", onStoreChange);
  };
};

const mergeStableCarouselState = (
  api: EmblaCarouselType,
  snapshot: { current: CarouselScrollState },
): CarouselScrollState => {
  const next = readCarouselState(api);
  const previous = snapshot.current;
  const isUnchanged =
    previous.canScrollPrev === next.canScrollPrev &&
    previous.canScrollNext === next.canScrollNext &&
    previous.selectedIndex === next.selectedIndex &&
    previous.slideCount === next.slideCount;

  if (isUnchanged) {
    return previous;
  }

  snapshot.current = next;
  return next;
};

export const readStableCarouselState = (
  api: EmblaCarouselType | undefined,
  snapshot: { current: CarouselScrollState },
): CarouselScrollState =>
  api === undefined
    ? emptyCarouselState
    : mergeStableCarouselState(api, snapshot);
