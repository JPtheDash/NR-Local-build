"use client";

import type { EmblaCarouselType } from "embla-carousel";
import { useT } from "next-i18next/client";
import type { MouseEventHandler } from "react";
import { useEffect, useRef, useState } from "react";

import { AuthorContentPackageControls } from "@/components/AuthorContentPackage/AuthorContentPackageControls";
import { AuthorContentPackageSearch } from "@/components/AuthorContentPackage/AuthorContentPackageSearch";
import { AuthorContentPackageTrack } from "@/components/AuthorContentPackage/AuthorContentPackageTrack";
import { resolveAuthorFetchCount } from "@/components/AuthorContentPackage/author-content-package-load-more";
import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { Carousel } from "@/components/ui/carousel/carousel";
import { useCarousel } from "@/components/ui/carousel/carousel-context";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";

const normalizeOffset = (rotation: number, count: number): number =>
  ((rotation % count) + count) % count;

const rotateAuthors = (
  authors: AuthorContentPackageAuthor[],
  offset: number,
): AuthorContentPackageAuthor[] => [
  ...authors.slice(offset),
  ...authors.slice(0, offset),
];

type AuthorContentPackageLoadMoreTriggerProps = Readonly<{
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore?: (count: number) => void;
}>;

const AuthorContentPackageLoadMoreTrigger = ({
  hasMore,
  isLoading,
  onLoadMore,
}: AuthorContentPackageLoadMoreTriggerProps) => {
  const { emblaApi } = useCarousel();
  // Embla re-inits asynchronously after new slides land, so remember which
  // snap set already requested a page to avoid duplicate fetches.
  const requestedAtSlideCountRef = useRef(0);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    if (!isLoading && wasLoadingRef.current) {
      // A load finished; clear the guard so an unchanged list can retry.
      requestedAtSlideCountRef.current = 0;
    }
    wasLoadingRef.current = isLoading;

    if (emblaApi == null || onLoadMore == null) {
      return;
    }

    const requestNextBatch = (api: EmblaCarouselType) => {
      const slideCount = api.scrollSnapList().length;
      const fetchCount = resolveAuthorFetchCount({
        hasMore,
        isLoading,
        selectedIndex: api.selectedScrollSnap(),
        slideCount,
        slidesInViewCount: api.slidesInView().length,
      });
      if (
        fetchCount == null ||
        requestedAtSlideCountRef.current === slideCount
      ) {
        return;
      }
      requestedAtSlideCountRef.current = slideCount;
      onLoadMore(fetchCount);
    };

    emblaApi.on("slidesInView", requestNextBatch);
    emblaApi.on("select", requestNextBatch);
    emblaApi.on("reInit", requestNextBatch);
    // Embla may have measured before this subscription attached; the resolver
    // returns null while unmeasured, so this never fires on a fallback guess.
    requestNextBatch(emblaApi);

    return () => {
      emblaApi.off("slidesInView", requestNextBatch);
      emblaApi.off("select", requestNextBatch);
      emblaApi.off("reInit", requestNextBatch);
    };
  }, [emblaApi, hasMore, isLoading, onLoadMore]);

  return null;
};

type AuthorContentPackageCarouselProps = Readonly<{
  authors: AuthorContentPackageAuthor[];
  featuredAuthorIndex?: number;
  hasMore: boolean;
  headingAs: SectionHeaderHeadingTag;
  headingId: string;
  isLoading: boolean;
  label: string;
  onLoadMore?: (count: number) => void;
  searchPath: string;
}>;

export const AuthorContentPackageCarousel = ({
  authors,
  featuredAuthorIndex,
  hasMore,
  headingAs,
  headingId,
  isLoading,
  label,
  onLoadMore,
  searchPath,
}: AuthorContentPackageCarouselProps) => {
  const { t } = useT("author-content-package");
  const cardHeadingTag = resolveChildHeadingTag(headingAs);
  // undefined until the track measures whether every slide fits the viewport.
  const [isStatic, setIsStatic] = useState<boolean | undefined>();

  const count = authors.length;
  const middleIndex = Math.floor((count - 1) / 2);
  // The author order is rotated so the featured author (or the first) sits at
  // the DOM middle: the CSS-centered track paints it centered before any
  // client JS runs, and embla's initial centering transform is near zero.
  const [offset, setOffset] = useState(() =>
    normalizeOffset((featuredAuthorIndex ?? 0) - middleIndex, count),
  );
  // Frozen so lazy loading never changes embla's options and re-anchors it.
  const [startIndex] = useState(middleIndex);

  const rotatePrev: MouseEventHandler<HTMLButtonElement> = (event) => {
    event.preventDefault();
    setOffset((value) => normalizeOffset(value - 1, count));
  };
  const rotateNext: MouseEventHandler<HTMLButtonElement> = (event) => {
    event.preventDefault();
    setOffset((value) => normalizeOffset(value + 1, count));
  };

  return (
    <Carousel
      className="w-full min-w-0 gap-6"
      label={t("carouselLabel", { label })}
      // Looping while pages remain puts the loaded tail to the left of the
      // first author, and paging backward wraps the selection near that tail,
      // which triggers the same load-more path as paging forward.
      opts={{
        align: "center",
        containScroll: false,
        loop: true,
        startIndex,
      }}
    >
      <AuthorContentPackageLoadMoreTrigger
        hasMore={hasMore}
        isLoading={isLoading}
        onLoadMore={onLoadMore}
      />
      {/* grid-standard resolves margin-inline:auto at xl; as a flex item that
          shrink-wraps instead of stretching, so keep it in block flow. */}
      <div className="w-full">
        <div className="grid-standard">
          <div className="col-span-4 flex w-full min-w-0 flex-wrap items-center gap-6 md:col-span-12">
            <SectionHeader
              className="order-1"
              headingAs={headingAs}
              headingId={headingId}
              label={label}
            />
            <AuthorContentPackageSearch
              className="order-3 basis-full md:order-2 md:basis-103"
              searchPath={searchPath}
            />
            <AuthorContentPackageControls
              className="order-2 ms-auto md:order-3"
              count={count}
              isStatic={isStatic === true}
              offset={offset}
              onRotateNext={rotateNext}
              onRotatePrev={rotatePrev}
            />
          </div>
        </div>
      </div>
      <AuthorContentPackageTrack
        authors={rotateAuthors(authors, offset)}
        featuredSlideIndex={
          !isStatic || featuredAuthorIndex !== undefined
            ? startIndex
            : undefined
        }
        headingAs={cardHeadingTag}
        isLoading={isLoading}
        isStatic={isStatic}
        onStaticChange={setIsStatic}
      />
    </Carousel>
  );
};

AuthorContentPackageCarousel.displayName = "AuthorContentPackageCarousel";
