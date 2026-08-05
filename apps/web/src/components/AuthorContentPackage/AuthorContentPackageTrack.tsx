"use client";

import type { EmblaCarouselType } from "embla-carousel";
import { useLayoutEffect, useRef } from "react";

import { AuthorContentPackageSlide } from "@/components/AuthorContentPackage/AuthorContentPackageSlide";
import { authorTrackOffsetStyle } from "@/components/AuthorContentPackage/author-content-package-track-offset";
import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { CarouselContent } from "@/components/ui/carousel/carousel-components";
import { useCarousel } from "@/components/ui/carousel/carousel-context";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";

// Sums slide layout widths instead of reading scrollWidth: embla's translate
// transforms change scrollWidth, so measuring it re-answers differently after
// each reInit and the reInit-triggered re-measure never settles.
const trackFitsViewport = (api: EmblaCarouselType): boolean => {
  const slidesWidth = api
    .slideNodes()
    .reduce((width, slide) => width + slide.getBoundingClientRect().width, 0);
  return slidesWidth <= api.rootNode().clientWidth + 1;
};

type AuthorContentPackageTrackProps = Readonly<{
  authors: AuthorContentPackageAuthor[];
  featuredSlideIndex?: number;
  headingAs: SemanticHeadingTag;
  isLoading: boolean;
  isStatic?: boolean;
  onStaticChange: (isStatic: boolean) => void;
}>;

export const AuthorContentPackageTrack = ({
  authors,
  featuredSlideIndex,
  headingAs,
  isLoading,
  isStatic,
  onStaticChange,
}: AuthorContentPackageTrackProps) => {
  const { emblaApi } = useCarousel();
  const wasStaticRef = useRef(false);
  // Embla's loop math assumes content starts at the container's start edge,
  // so the track is CSS-positioned only while embla is not driving it: before
  // measurement (isStatic undefined, the SSR paint) and as a static row.
  const isCssPositioned = isStatic !== false;
  const wasCssPositionedRef = useRef(isCssPositioned);

  useLayoutEffect(() => {
    if (wasCssPositionedRef.current === isCssPositioned) {
      return;
    }
    wasCssPositionedRef.current = isCssPositioned;
    // The slides just moved; remeasure in the same frame so the handoff
    // between the CSS offset and embla's transform never paints.
    emblaApi?.reInit();
  }, [emblaApi, isCssPositioned]);

  // Fitting the viewport only changes behavior: the carousel deactivates and
  // the paging buttons rotate the author order instead of scrolling.
  useLayoutEffect(() => {
    if (emblaApi == null) {
      return;
    }

    const measure = () => {
      const fits = trackFitsViewport(emblaApi);
      if (wasStaticRef.current !== fits) {
        wasStaticRef.current = fits;
        emblaApi.reInit({ active: !fits });
      }
      onStaticChange(fits);
    };
    measure();
    emblaApi.on("reInit", measure);

    const root = emblaApi.rootNode();
    const observer =
      typeof ResizeObserver === "undefined" || !(root instanceof Element)
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(root);

    return () => {
      emblaApi.off("reInit", measure);
      observer?.disconnect();
    };
  }, [emblaApi, onStaticChange]);

  return (
    <CarouselContent
      aria-busy={isLoading || undefined}
      className="[--author-slide-width:21.25rem] md:py-6 md:[--author-slide-width:24.188rem]"
      style={
        isCssPositioned ? authorTrackOffsetStyle(authors.length) : undefined
      }
    >
      {authors.map((author, slideIndex) => (
        <AuthorContentPackageSlide
          author={author}
          featuredSlideIndex={featuredSlideIndex}
          headingAs={headingAs}
          isStatic={isStatic === true}
          key={author.id}
          slideIndex={slideIndex}
        />
      ))}
    </CarouselContent>
  );
};

AuthorContentPackageTrack.displayName = "AuthorContentPackageTrack";
