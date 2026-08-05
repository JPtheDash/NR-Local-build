"use client";

import type { EmblaOptionsType } from "embla-carousel";
import useEmblaCarousel from "embla-carousel-react";
import { useT } from "next-i18next/client";
import type { ComponentProps, KeyboardEvent } from "react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { cn } from "@/lib/cn";

import { CarouselContext } from "@/components/ui/carousel/carousel-context";
import type {
  CarouselContextValue,
  CarouselScrollOptions,
} from "@/components/ui/carousel/carousel-context";
import {
  emptyCarouselState,
  readStableCarouselState,
  subscribeToEmbla,
} from "@/components/ui/carousel/carousel-embla-state";
import { focusActiveSlide } from "@/components/ui/carousel/carousel-slide-focus";

const SLIDE_FOCUS_DELAY_MS = 400;

export type CarouselProps = ComponentProps<"section"> & {
  label: string;
  opts?: EmblaOptionsType;
};

export const Carousel = ({
  children,
  className,
  label,
  opts,
  onKeyDown,
  ...rest
}: CarouselProps) => {
  const { t } = useT("carousel");
  const [emblaRef, emblaApi] = useEmblaCarousel(opts);
  const snapshotRef = useRef(emptyCarouselState);
  const slideStatusId = useId();
  const registeredSlideFocusTargetsRef = useRef(new Map<number, HTMLElement>());
  const pendingSlideFocusRef = useRef(false);
  const focusScheduledRef = useRef(false);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [liveSlideStatus, setLiveSlideStatus] = useState(true);

  const carouselState = useSyncExternalStore(
    (onStoreChange) =>
      emblaApi == null ? () => {} : subscribeToEmbla(emblaApi, onStoreChange),
    () => readStableCarouselState(emblaApi, snapshotRef),
    () => emptyCarouselState,
  );

  const registerSlideFocusTarget = useCallback(
    (index: number, node: HTMLElement | null) => {
      if (node === null) {
        registeredSlideFocusTargetsRef.current.delete(index);
        return;
      }

      registeredSlideFocusTargetsRef.current.set(index, node);
    },
    [],
  );

  const focusActiveSlideTarget = useCallback(() => {
    if (!focusScheduledRef.current || emblaApi == null) {
      return;
    }

    focusScheduledRef.current = false;
    pendingSlideFocusRef.current = false;
    clearTimeout(focusTimerRef.current);

    const selectedIndex = emblaApi.selectedScrollSnap();

    focusActiveSlide(selectedIndex, registeredSlideFocusTargetsRef.current);
  }, [emblaApi]);

  const scheduleSlideFocus = useCallback(() => {
    focusScheduledRef.current = true;
    clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(
      focusActiveSlideTarget,
      SLIDE_FOCUS_DELAY_MS,
    );
  }, [focusActiveSlideTarget]);

  const scrollPrev = useCallback(
    (options?: CarouselScrollOptions) => {
      if (emblaApi?.canScrollPrev()) {
        const focusSlide = options?.focusSlide === true;
        pendingSlideFocusRef.current = focusSlide;
        setLiveSlideStatus(!focusSlide);
        emblaApi.scrollPrev();
      }
    },
    [emblaApi],
  );

  const scrollNext = useCallback(
    (options?: CarouselScrollOptions) => {
      if (emblaApi?.canScrollNext()) {
        const focusSlide = options?.focusSlide === true;
        pendingSlideFocusRef.current = focusSlide;
        setLiveSlideStatus(!focusSlide);
        emblaApi.scrollNext();
      }
    },
    [emblaApi],
  );

  // Wait until the scroll animation is mostly complete before moving focus.
  // Focusing during the scroll animation makes Safari scroll the link into view
  // and leaves the track stuck between two slides until the user tabs again.
  useEffect(() => {
    if (emblaApi == null) {
      return;
    }

    const onSelect = () => {
      if (pendingSlideFocusRef.current) {
        scheduleSlideFocus();
      }
    };

    const onSettle = () => {
      if (focusScheduledRef.current) {
        focusActiveSlideTarget();
      }
    };

    emblaApi.on("select", onSelect);
    emblaApi.on("settle", onSettle);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("settle", onSettle);
      clearTimeout(focusTimerRef.current);
    };
  }, [emblaApi, focusActiveSlideTarget, scheduleSlideFocus]);

  const onCarouselKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollNext();
      }

      onKeyDown?.(event);
    },
    [onKeyDown, scrollNext, scrollPrev],
  );

  const contextValue = useMemo<CarouselContextValue>(
    () => ({
      emblaRef,
      emblaApi,
      scrollPrev,
      scrollNext,
      onCarouselKeyDown,
      slideStatusId,
      liveSlideStatus,
      registerSlideFocusTarget,
      ...carouselState,
    }),
    [
      carouselState,
      emblaApi,
      emblaRef,
      liveSlideStatus,
      onCarouselKeyDown,
      registerSlideFocusTarget,
      scrollNext,
      scrollPrev,
      slideStatusId,
    ],
  );

  return (
    <CarouselContext value={contextValue}>
      <section
        aria-label={label}
        aria-roledescription={t("roleDescription")}
        className={cn("flex flex-col gap-4", className)}
        {...rest}
      >
        {children}
      </section>
    </CarouselContext>
  );
};
