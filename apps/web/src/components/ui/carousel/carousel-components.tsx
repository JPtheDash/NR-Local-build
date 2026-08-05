"use client";

import type { VariantProps } from "class-variance-authority";
import { useT } from "next-i18next/client";
import type { ComponentProps, KeyboardEventHandler } from "react";

import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { cn } from "@/lib/cn";

import { useCarousel } from "@/components/ui/carousel/carousel-context";
import { carouselNavButtonVariants } from "@/components/ui/carousel/carousel-nav-button-variants";
import { isSlideInSelectedSnap } from "@/components/ui/carousel/carousel-selected-snap";

type CarouselNavDirection = "previous" | "next";

type CarouselNavButtonProps = Omit<
  ComponentProps<"button">,
  "children" | "type"
> &
  VariantProps<typeof carouselNavButtonVariants> & {
    direction: CarouselNavDirection;
  };

const CarouselNavButton = ({
  direction,
  "aria-label": ariaLabel,
  className,
  disabled,
  onClick,
  size,
  ...rest
}: CarouselNavButtonProps) => {
  const { t } = useT("carousel");
  const { canScrollPrev, canScrollNext, scrollPrev, scrollNext } =
    useCarousel();
  const isPrevious = direction === "previous";
  const isDisabled = disabled ?? (isPrevious ? !canScrollPrev : !canScrollNext);
  const scroll = isPrevious ? scrollPrev : scrollNext;
  const Icon = isPrevious ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <button
      type="button"
      aria-label={
        ariaLabel ?? (isPrevious ? t("previousSlide") : t("nextSlide"))
      }
      className={cn(carouselNavButtonVariants({ size }), className)}
      disabled={isDisabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          scroll({ focusSlide: true });
        }
      }}
      {...rest}
    >
      <Icon />
    </button>
  );
};

export type CarouselContentProps = Readonly<
  Omit<ComponentProps<"ul">, "onKeyDown"> & {
    onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
    viewportClassName?: string;
  }
>;

export const CarouselContent = ({
  className,
  children,
  onKeyDown,
  viewportClassName,
  ...rest
}: CarouselContentProps) => {
  const { emblaRef, onCarouselKeyDown } = useCarousel();

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- WAI carousel: viewport relays bubbled arrow key events from the focused slide/link for sighted keyboard users; not itself a tab stop so VoiceOver doesn't announce a misleading group-interaction hint
    <div
      ref={emblaRef}
      className={cn("overflow-hidden outline-none", viewportClassName)}
      onKeyDown={(event) => {
        onCarouselKeyDown(event);
        onKeyDown?.(event);
      }}
    >
      <ul
        className={cn("m-0 flex touch-pan-y list-none p-0", className)}
        role="list"
        {...rest}
      >
        {children}
      </ul>
    </div>
  );
};

export type CarouselItemProps = Readonly<
  ComponentProps<"li"> & {
    hideWhenInactive?: boolean;
    slideIndex?: number;
  }
>;

export const CarouselItem = ({
  className,
  hideWhenInactive,
  slideIndex,
  ...rest
}: CarouselItemProps) => {
  const { t } = useT("carousel");
  const { selectedIndex, slideCount } = useCarousel();
  const isCurrent =
    slideIndex != null &&
    isSlideInSelectedSnap({ selectedIndex, slideIndex, snapCount: slideCount });

  return (
    <li
      aria-current={isCurrent ? "true" : undefined}
      aria-hidden={hideWhenInactive && !isCurrent ? true : undefined}
      aria-roledescription={t("slideRoleDescription")}
      className={cn("min-w-0 shrink-0 grow-0 basis-full", className)}
      inert={hideWhenInactive ? !isCurrent : undefined}
      {...rest}
    />
  );
};

export type CarouselPreviousProps = Omit<CarouselNavButtonProps, "direction">;

export const CarouselPrevious = (props: CarouselPreviousProps) => (
  <CarouselNavButton direction="previous" {...props} />
);

export type CarouselNextProps = Omit<CarouselNavButtonProps, "direction">;

export const CarouselNext = (props: CarouselNextProps) => (
  <CarouselNavButton direction="next" {...props} />
);

export type CarouselStatusProps = Readonly<
  Omit<ComponentProps<"p">, "children"> & {
    resolveCurrentIndex?: (selectedIndex: number) => number;
    total?: number;
  }
>;

export const CarouselStatus = ({
  className,
  resolveCurrentIndex,
  total,
  ...rest
}: CarouselStatusProps) => {
  const { t } = useT("carousel");
  const { liveSlideStatus, selectedIndex, slideCount, slideStatusId } =
    useCarousel();
  const currentIndex = resolveCurrentIndex?.(selectedIndex) ?? selectedIndex;
  const displayTotal = total ?? slideCount;

  return (
    <p
      aria-live={liveSlideStatus ? "polite" : undefined}
      className={cn(
        "body-xs-regular-italic shrink-0 whitespace-nowrap",
        className,
      )}
      id={slideStatusId}
      {...rest}
    >
      {displayTotal > 0
        ? t("slideStatus", { current: currentIndex + 1, total: displayTotal })
        : null}
    </p>
  );
};

export type CarouselControlsProps = Readonly<
  ComponentProps<"div"> &
    VariantProps<typeof carouselNavButtonVariants> &
    Pick<CarouselStatusProps, "resolveCurrentIndex" | "total">
>;

export const CarouselControls = ({
  className,
  resolveCurrentIndex,
  size,
  total,
  ...rest
}: CarouselControlsProps) => (
  <div className={cn("flex items-center gap-2", className)} {...rest}>
    <CarouselPrevious size={size} />
    <CarouselNext size={size} />
    <CarouselStatus resolveCurrentIndex={resolveCurrentIndex} total={total} />
  </div>
);
