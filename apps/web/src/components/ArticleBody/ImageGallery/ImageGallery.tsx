"use client";

import { useT } from "next-i18next/client";

import type { ImageProps } from "@/components/Image/Image";
import { Image } from "@/components/Image/Image";
import { Byline } from "@/components/ui/byline/byline";
import { Carousel } from "@/components/ui/carousel/carousel";
import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import { useCarousel } from "@/components/ui/carousel/carousel-context";
import { isSlideInSelectedSnap } from "@/components/ui/carousel/carousel-selected-snap";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import type { ArticleLayoutVariant } from "@/lib/articles/article-layout-variant";
import { cn } from "@/lib/cn";

export type ImageGalleryImage = Readonly<{
  image: ImageProps;
  byline: string;
  caption?: string;
}>;

type ImageGalleryProps = Readonly<{
  images: ImageGalleryImage[];
  layout: ArticleLayoutVariant;
  title?: string;
  headingTag?: SemanticHeadingTag;
}>;

const MIN_IMAGES = 2;

const signedSlideOffset = (
  slideIndex: number,
  selectedIndex: number,
  slideCount: number,
): number => {
  const raw = slideIndex - selectedIndex;
  const half = slideCount / 2;
  if (raw > half) {
    return raw - slideCount;
  }
  if (raw < -half) {
    return raw + slideCount;
  }
  return raw;
};

type ImageGalleryPeekSlideProps = Readonly<{
  image: ImageProps;
  slideClassName: string;
  slideIndex: number;
}>;

const ImageGalleryPeekSlide = ({
  image,
  slideClassName,
  slideIndex,
}: ImageGalleryPeekSlideProps) => {
  const { selectedIndex, slideCount } = useCarousel();
  // Before Embla mounts slideCount is 0; default slide 0 to current so it
  // doesn't render shrunk and pop to full size once Embla attaches.
  const isCurrent =
    slideCount === 0
      ? slideIndex === 0
      : isSlideInSelectedSnap({
          selectedIndex,
          slideIndex,
          snapCount: slideCount,
        });
  const isOnLeft = signedSlideOffset(slideIndex, selectedIndex, slideCount) < 0;

  return (
    <CarouselItem
      className={slideClassName}
      hideWhenInactive
      slideIndex={slideIndex}
    >
      <Image
        {...image}
        // Decorative: caption/byline is announced via ImageGalleryPeekCaption below.
        alt=""
        className={cn(
          "aspect-video h-auto w-full object-cover transition-transform duration-300 ease-out",
          isCurrent ? "scale-100" : "scale-[0.633]",
          isOnLeft ? "origin-top-right" : "origin-top-left",
        )}
      />
    </CarouselItem>
  );
};

type ImageGalleryPeekCaptionProps = Readonly<{
  className?: string;
  images: ImageGalleryImage[];
}>;

const ImageGalleryPeekCaption = ({
  className,
  images,
}: ImageGalleryPeekCaptionProps) => {
  const { t } = useT("byline");
  const { selectedIndex } = useCarousel();
  const active = images[selectedIndex] ?? images[0];

  return (
    <div
      aria-live="polite"
      className={cn("flex w-full flex-col items-start gap-4", className)}
    >
      {active.caption && (
        <p className="body-sm-regular text-text-base-secondary lg:body-md-regular">
          {active.caption}
        </p>
      )}
      <Byline
        authors={[{ _id: active.byline, name: active.byline, href: "" }]}
        intro={t("by")}
        renderLinks={false}
      />
    </div>
  );
};

export const ImageGallery = ({
  images,
  layout,
  title,
  headingTag: HeadingTag = "h3",
}: ImageGalleryProps) => {
  const { t } = useT("image-gallery");

  if (images.length < MIN_IMAGES) {
    return null;
  }

  const isImmersive = layout === "immersive";

  // Text inset matching Figma's ratio (290/1308 card padding, ~22%) rather
  // than a fixed px, so it holds at any real container width >= lg.
  const cardPaddingClassName = isImmersive ? "lg:px-[22%]" : "lg:px-6";

  // Bleed the track past the text padding so peeks reach the card edges,
  // cancelling the percentage padding proportionally (see cardPaddingClassName).
  const trackBleedClassName = isImmersive
    ? "-mx-5 w-[calc(100%+2.5rem)] lg:-mx-[40%] lg:w-[calc(100%+79%)]"
    : "-mx-5 w-[calc(100%+2.5rem)] lg:-mx-6 lg:w-[calc(100%+3rem)]";

  // Embla can't build loop clones at peek widths with only 2 images, so fall
  // back to full-bleed slides that loop correctly.
  const peekSlideClassName = isImmersive
    ? "basis-full px-0 lg:basis-[77%] lg:px-2"
    : "basis-full px-0 lg:basis-[calc(100%-50px)] lg:px-2";
  const slideClassName =
    images.length <= MIN_IMAGES ? "basis-full px-0" : peekSlideClassName;

  return (
    <div
      className={cn("w-full", isImmersive && "lg:article-body-breakout-page")}
      data-testid="image-gallery"
    >
      <Carousel
        className={cn(
          "rounded-base bg-bg-card-default grid grid-cols-1 gap-x-8 gap-y-6 overflow-clip px-5 py-8",
          "[grid-template-areas:'header'_'track'_'caption'_'controls']",
          "lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-y-10 lg:py-10",
          "lg:[grid-template-areas:'header_controls'_'track_track'_'caption_caption']",
          cardPaddingClassName,
        )}
        label={t("carouselLabel")}
        opts={{ align: "center", containScroll: false, loop: true }}
      >
        {title && (
          <HeadingTag className="heading-md-regular min-w-0 [grid-area:header]">
            {title}
          </HeadingTag>
        )}
        <CarouselContent
          aria-label={t("carouselSlides")}
          className="items-start"
          viewportClassName={cn("[grid-area:track]", trackBleedClassName)}
        >
          {images.map(({ image }, slideIndex) => (
            <ImageGalleryPeekSlide
              image={image}
              // eslint-disable-next-line @eslint-react/no-array-index-key -- no stable id until CMS integration supplies one
              key={slideIndex}
              slideClassName={slideClassName}
              slideIndex={slideIndex}
            />
          ))}
        </CarouselContent>
        <ImageGalleryPeekCaption
          className="[grid-area:caption]"
          images={images}
        />
        <CarouselControls
          className="justify-self-start [grid-area:controls] lg:justify-self-end"
          size="md"
        />
      </Carousel>
    </div>
  );
};

ImageGallery.displayName = "ImageGallery";
