"use client";

import { useCallback } from "react";

import { useCarousel } from "@/components/ui/carousel/carousel-context";

export const useCarouselSlideFocus = (slideIndex: number) => {
  const {
    liveSlideStatus,
    registerSlideFocusTarget,
    selectedIndex,
    slideStatusId,
  } = useCarousel();

  const isSelected = slideIndex === selectedIndex;
  const slideDescribedBy =
    isSelected && !liveSlideStatus ? slideStatusId : undefined;

  const slideRef = useCallback(
    (node: HTMLElement | null) => {
      registerSlideFocusTarget(slideIndex, node);
    },
    [registerSlideFocusTarget, slideIndex],
  );

  return {
    slideDescribedBy,
    slideRef,
    slideTabIndex: isSelected ? (-1 as const) : undefined,
  };
};
