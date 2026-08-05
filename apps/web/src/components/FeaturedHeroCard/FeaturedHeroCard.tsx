"use client";

import type { ComponentProps } from "react";

import { PortableText } from "@portabletext/react";
import type { PortableTextComponents } from "@portabletext/react";

import { Badge } from "@/components/Badge/Badge";
import type {
  DekValue,
  FeaturedHeroCardSize,
  FeaturedHeroImageAspectRatio,
  FeaturedHeroImagePosition,
  FeaturedHeroMediaType,
  FeaturedHeroRelatedStoriesProp,
} from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import {
  featuredHeroContentStackVariants,
  featuredHeroHeaderVariants,
  featuredHeroImageFrameVariants,
  featuredHeroShellVariants,
  featuredHeroTitleVariants,
} from "@/components/FeaturedHeroCard/featured-hero-card-variants";
import { FeaturedHeroRelatedStories } from "@/components/FeaturedHeroCard/FeaturedHeroRelatedStories";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { TranslationKey } from "@/lib/i18n/keys";
import { cn } from "@/lib/cn";
import { buildSpokenDuration } from "@/lib/spoken-duration";
import { wholeCardLinkClassName } from "@/lib/whole-card-link";
import { useT } from "next-i18next/client";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import Link from "next/link";

const defaultFeaturedHeroAuthors: BylineAuthor[] = [];

const dekPortableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="body-md-regular text-text-base-secondary w-full">
        {children}
      </p>
    ),
  },
};

export type FeaturedHeroCardProps = Readonly<
  Omit<ComponentProps<"article">, "title"> & {
    title: string;
    href: string;
    image?: ImageProps;
    authors?: BylineAuthor[];
    dek?: DekValue;
    mediaType?: FeaturedHeroMediaType;
    mediaDuration?: string;
    imageAspectRatio?: FeaturedHeroImageAspectRatio;
    imagePosition?: FeaturedHeroImagePosition;
    relatedStories?: FeaturedHeroRelatedStoriesProp;
    showImageBorder?: boolean;
    size?: FeaturedHeroCardSize;
    bylineLabel: TranslationKey<"byline">;
  }
>;

type FeaturedHeroHeaderProps = Readonly<{
  size: FeaturedHeroCardSize;
  href: string;
  title: string;
  dek?: DekValue;
  authors: BylineAuthor[];
  bylineLabel: TranslationKey<"byline">;
  mediaType?: FeaturedHeroMediaType;
  mediaDuration?: string;
}>;

function FeaturedHeroHeader({
  size,
  href,
  title,
  dek,
  authors,
  bylineLabel,
  mediaType,
  mediaDuration,
}: FeaturedHeroHeaderProps) {
  const { t } = useT("byline");
  const { t: tDuration } = useT("media-duration");
  const hasAuthors = authors.length > 0;

  return (
    <header className={featuredHeroHeaderVariants({ size })}>
      <div className="flex w-full min-w-0 flex-col items-start gap-3 text-center">
        <h2 className={featuredHeroTitleVariants({ size })}>
          <Link className={wholeCardLinkClassName} href={href}>
            {title}
          </Link>
        </h2>
        {dek?.length ? (
          <PortableText components={dekPortableTextComponents} value={dek} />
        ) : null}
      </div>
      {hasAuthors ||
      (mediaDuration && (mediaType === "audio" || mediaType === "video")) ? (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
          {hasAuthors ? (
            <Byline authors={authors} intro={t(bylineLabel)} />
          ) : null}
          {mediaDuration && (mediaType === "audio" || mediaType === "video") ? (
            <Badge
              aria-label={tDuration(
                mediaType === "video" ? "videoBadgeLabel" : "audioBadgeLabel",
                {
                  spokenDuration: buildSpokenDuration(mediaDuration, tDuration),
                },
              )}
              label={mediaDuration}
              size="sm"
              variant={mediaType}
            />
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

type FeaturedHeroImageProps = Readonly<{
  image?: ImageProps;
  imageAspectRatio: FeaturedHeroImageAspectRatio;
  showImageBorder: boolean;
}>;

function FeaturedHeroImage({
  image,
  imageAspectRatio,
  showImageBorder,
}: FeaturedHeroImageProps) {
  if (!image) {
    return null;
  }

  return (
    <div
      className={featuredHeroImageFrameVariants({
        imageAspectRatio,
        showImageBorder,
      })}
    >
      <Image
        alt=""
        blurDataURL={image.blurDataURL}
        className={cn("size-full object-cover", image.className)}
        fill
        placeholder={image.placeholder}
        sizes={image.sizes ?? "(max-width: 1024px) 100vw, 636px"}
        src={image.src}
      />
    </div>
  );
}

export const FeaturedHeroCard = ({
  title,
  href,
  image,
  authors = defaultFeaturedHeroAuthors,
  dek,
  mediaType,
  mediaDuration,
  imageAspectRatio = "square",
  imagePosition = "below",
  relatedStories,
  showImageBorder = true,
  size = "lg",
  className,
  bylineLabel,
  ...rest
}: FeaturedHeroCardProps) => {
  return (
    <article
      className={cn(featuredHeroShellVariants({ size }), className)}
      data-testid="featured-hero-card"
      {...rest}
    >
      <div
        className={cn(
          "group/card-link relative",
          featuredHeroContentStackVariants({ imagePosition }),
        )}
      >
        <FeaturedHeroHeader
          authors={authors}
          bylineLabel={bylineLabel}
          dek={dek}
          href={href}
          mediaDuration={mediaDuration}
          mediaType={mediaType}
          size={size}
          title={title}
        />
        <FeaturedHeroImage
          image={image}
          imageAspectRatio={imageAspectRatio}
          showImageBorder={showImageBorder}
        />
      </div>
      {relatedStories?.length ? (
        <FeaturedHeroRelatedStories size={size} stories={relatedStories} />
      ) : null}
    </article>
  );
};

FeaturedHeroCard.displayName = "FeaturedHeroCard";
