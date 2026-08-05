"use client";

import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { AuthorListCard } from "@/components/AuthorListCard/AuthorListCard";
import { CarouselItem } from "@/components/ui/carousel/carousel-components";
import { useCarousel } from "@/components/ui/carousel/carousel-context";
import { isSlideInSelectedSnap } from "@/components/ui/carousel/carousel-selected-snap";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

type AuthorContentPackageSlideProps = Readonly<{
  author: AuthorContentPackageAuthor;
  featuredSlideIndex?: number;
  headingAs: SemanticHeadingTag;
  isStatic: boolean;
  slideIndex: number;
}>;

export const AuthorContentPackageSlide = ({
  author,
  featuredSlideIndex,
  headingAs,
  isStatic,
  slideIndex,
}: AuthorContentPackageSlideProps) => {
  const { selectedIndex, slideCount } = useCarousel();
  // Embla drives the emphasis only while it is active and measured; a static
  // track and the pre-measure render (SSR, first client render) fall back to
  // the provided slide so hydration does not shift the layout.
  const featured =
    isStatic || slideCount === 0
      ? slideIndex === featuredSlideIndex
      : isSlideInSelectedSnap({
          selectedIndex,
          slideIndex,
          snapCount: slideCount,
        });

  return (
    // Slide spacing is padding inside the slide, not flex gap on the track:
    // embla's loop repositions slides with transforms that do not carry a gap
    // across the loop seam.
    <CarouselItem
      className="min-w-0 shrink-0 grow-0 basis-(--author-slide-width) px-2"
      slideIndex={slideIndex}
    >
      <AuthorListCard
        articles={author.articles}
        className={cn(
          "h-full",
          featured &&
            "md:-mx-2 md:-my-4 md:h-[calc(100%+2rem)] md:w-[calc(100%+1rem)]",
        )}
        featured={featured}
        headingAs={headingAs}
        image={author.image}
        link={author.link}
        name={author.name}
        onFollowClick={author.onFollowClick}
        podcast={author.podcast}
        size="lg"
      />
    </CarouselItem>
  );
};

AuthorContentPackageSlide.displayName = "AuthorContentPackageSlide";
