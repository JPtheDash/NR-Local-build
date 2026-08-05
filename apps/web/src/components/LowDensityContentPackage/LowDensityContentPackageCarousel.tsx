"use client";

import { useMemo } from "react";
import { useT } from "next-i18next/client";

import { LowDensityContentPackageCard } from "@/components/LowDensityContentPackage/LowDensityContentPackageCard";
import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";
import {
  buildLowDensityCarouselSlides,
  resolveLowDensityLogicalSlideIndex,
} from "@/components/LowDensityContentPackage/low-density-carousel-slides";
import { Carousel } from "@/components/ui/carousel/carousel";
import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

type LowDensityContentPackageCarouselProps = Readonly<{
  headingTag: SemanticHeadingTag;
  items: LowDensityContentPackageItem[];
  label: string;
}>;

export const LowDensityContentPackageCarousel = ({
  headingTag,
  items,
  label,
}: LowDensityContentPackageCarouselProps) => {
  const { t } = useT("low-density-content-package");
  const carouselSlides = useMemo(
    () => buildLowDensityCarouselSlides(items),
    [items],
  );
  const usesLoopSlides = items.length < carouselSlides.length;

  return (
    <Carousel
      className="w-full min-w-0 gap-6"
      label={t("carouselLabel", { label })}
      opts={{ align: "start", containScroll: false, loop: true }}
    >
      <CarouselControls
        className="order-2"
        resolveCurrentIndex={
          usesLoopSlides
            ? resolveLowDensityLogicalSlideIndex(items.length)
            : undefined
        }
        size="lg"
        total={usesLoopSlides ? items.length : undefined}
      />
      <CarouselContent
        viewportClassName={cn(
          "order-1",
          "max-md:-me-(--grid-margin) max-md:pe-(--grid-margin)",
        )}
      >
        {carouselSlides.map(({ item, key }, slideIndex) => (
          <CarouselItem
            className={cn(
              "me-4 min-w-0 shrink-0 grow-0 basis-61.75",
              "lg:me-9 lg:basis-[calc((100%-var(--spacing-9)*3)/4)]",
            )}
            key={key}
            slideIndex={slideIndex}
          >
            <LowDensityContentPackageCard headingTag={headingTag} item={item} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
};

LowDensityContentPackageCarousel.displayName =
  "LowDensityContentPackageCarousel";
