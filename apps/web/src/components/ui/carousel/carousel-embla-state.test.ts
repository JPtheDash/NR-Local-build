import type { EmblaCarouselType } from "embla-carousel";
import { describe, expect, it } from "vitest";

import {
  emptyCarouselState,
  readCarouselState,
  readStableCarouselState,
} from "@/components/ui/carousel/carousel-embla-state";

const createApi = (overrides: Partial<EmblaCarouselType> = {}) =>
  ({
    canScrollPrev: () => false,
    canScrollNext: () => true,
    selectedScrollSnap: () => 0,
    scrollSnapList: () => [0, 1, 2],
    ...overrides,
  }) as EmblaCarouselType;

describe("readCarouselState", () => {
  it("maps embla api fields to scroll state", () => {
    expect(readCarouselState(createApi())).toEqual({
      canScrollPrev: false,
      canScrollNext: true,
      selectedIndex: 0,
      slideCount: 3,
    });
  });
});

describe("readStableCarouselState", () => {
  it("returns empty state when api is undefined", () => {
    const snapshot = { current: emptyCarouselState };

    expect(readStableCarouselState(undefined, snapshot)).toBe(
      emptyCarouselState,
    );
  });

  it("reuses the previous snapshot when values are unchanged", () => {
    const snapshot = { current: emptyCarouselState };
    const api = createApi();
    const first = readStableCarouselState(api, snapshot);
    const second = readStableCarouselState(api, snapshot);

    expect(second).toBe(first);
  });
});
