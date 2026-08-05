"use client";

import { useT } from "next-i18next/client";
import type { MouseEventHandler } from "react";

import {
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel/carousel-components";
import { useCarousel } from "@/components/ui/carousel/carousel-context";
import { cn } from "@/lib/cn";

type AuthorContentPackageControlsProps = Readonly<{
  className?: string;
  count: number;
  isStatic: boolean;
  offset: number;
  onRotateNext: MouseEventHandler<HTMLButtonElement>;
  onRotatePrev: MouseEventHandler<HTMLButtonElement>;
}>;

// In static mode the track cannot scroll, so the buttons rotate the author
// order through the fixed row instead of driving embla.
export const AuthorContentPackageControls = ({
  className,
  count,
  isStatic,
  offset,
  onRotateNext,
  onRotatePrev,
}: AuthorContentPackageControlsProps) => {
  const { t } = useT("carousel");
  const { selectedIndex, slideCount } = useCarousel();
  // Slides are rotated so the emphasized author sits at the DOM middle; map
  // the emphasized slide back to its position in the author order. Before
  // embla measures (SSR, static row) the middle slide is the emphasized one.
  const middleIndex = Math.floor((count - 1) / 2);
  const emphasizedSlideIndex =
    !isStatic && slideCount > 0 ? selectedIndex : middleIndex;
  const currentIndex = (emphasizedSlideIndex + offset) % count;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <CarouselPrevious
        disabled={isStatic ? count < 2 : undefined}
        onClick={isStatic ? onRotatePrev : undefined}
        size="lg"
      />
      <p
        aria-live="polite"
        className="body-xs-regular-italic shrink-0 whitespace-nowrap"
      >
        {t("slideStatus", { current: currentIndex + 1, total: count })}
      </p>
      <CarouselNext
        disabled={isStatic ? count < 2 : undefined}
        onClick={isStatic ? onRotateNext : undefined}
        size="lg"
      />
    </div>
  );
};

AuthorContentPackageControls.displayName = "AuthorContentPackageControls";
