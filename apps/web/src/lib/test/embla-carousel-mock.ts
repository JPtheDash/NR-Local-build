import type { EmblaCarouselType } from "embla-carousel";
import { vi } from "vitest";

export function buildEmblaCarouselMock() {
  return {
    default: vi.fn(() => [vi.fn(), undefined]),
  };
}

export type MockEmblaApi = EmblaCarouselType & {
  emit: (event: string) => void;
};

export type MockEmblaApiOptions = {
  slideCount: number;
  slidesInView?: number[];
  loop?: boolean;
  trackFits?: boolean;
  startIndex?: number;
};

export const createMockEmblaApi = ({
  slideCount,
  slidesInView = [0, 1, 2],
  loop = true,
  trackFits = false,
  startIndex = 0,
}: MockEmblaApiOptions): MockEmblaApi => {
  let selectedIndex = startIndex;
  const listeners = new Map<string, Set<(api: EmblaCarouselType) => void>>();

  const emit = (event: string) => {
    listeners.get(event)?.forEach((handler) => {
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- partial embla mock stands in for the full api in tests
      handler(api as unknown as EmblaCarouselType);
    });
  };

  const api = {
    canScrollPrev: () => loop || selectedIndex > 0,
    canScrollNext: () => loop || selectedIndex < slideCount - 1,
    selectedScrollSnap: () => selectedIndex,
    scrollSnapList: () =>
      Array.from({ length: slideCount }, (_, index) => index),
    slidesInView: () => slidesInView,
    scrollPrev: vi.fn(() => {
      if (loop) {
        selectedIndex =
          selectedIndex === 0 ? slideCount - 1 : selectedIndex - 1;
      } else if (selectedIndex > 0) {
        selectedIndex -= 1;
      } else {
        return;
      }
      emit("select");
      emit("settle");
    }),
    scrollNext: vi.fn(() => {
      if (loop) {
        selectedIndex =
          selectedIndex === slideCount - 1 ? 0 : selectedIndex + 1;
      } else if (selectedIndex < slideCount - 1) {
        selectedIndex += 1;
      } else {
        return;
      }
      emit("select");
      emit("settle");
    }),
    rootNode: () => ({ clientWidth: 1024 }),
    containerNode: () => ({ scrollWidth: trackFits ? 800 : 4000 }),
    slideNodes: () =>
      Array.from({ length: slideCount }, () => ({
        getBoundingClientRect: () => ({
          width: (trackFits ? 800 : 4000) / slideCount,
        }),
      })),
    reInit: vi.fn(),
    on: vi.fn((event: string, handler: (api: EmblaCarouselType) => void) => {
      const handlers = listeners.get(event) ?? new Set();
      handlers.add(handler);
      listeners.set(event, handlers);
    }),
    off: vi.fn((event: string, handler: (api: EmblaCarouselType) => void) => {
      listeners.get(event)?.delete(handler);
    }),
    emit,
  };

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- partial embla mock stands in for the full api in tests
  return api as unknown as MockEmblaApi;
};
