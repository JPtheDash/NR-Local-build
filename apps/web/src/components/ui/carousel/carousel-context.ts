"use client";

import type { EmblaCarouselType } from "embla-carousel";
import type { KeyboardEvent } from "react";
import { createContext, use } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";

export type CarouselScrollOptions = {
  focusSlide?: boolean;
};

export type CarouselContextValue = {
  emblaRef: UseEmblaCarouselType[0];
  emblaApi: EmblaCarouselType | undefined;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  selectedIndex: number;
  slideCount: number;
  slideStatusId: string;
  liveSlideStatus: boolean;
  scrollPrev: (options?: CarouselScrollOptions) => void;
  scrollNext: (options?: CarouselScrollOptions) => void;
  onCarouselKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  registerSlideFocusTarget: (index: number, node: HTMLElement | null) => void;
};

export const CarouselContext = createContext<CarouselContextValue | undefined>(
  undefined,
);

export const useCarousel = (): CarouselContextValue => {
  const context = use(CarouselContext);

  if (context === undefined) {
    throw new Error("useCarousel must be used within a Carousel.");
  }

  return context;
};
