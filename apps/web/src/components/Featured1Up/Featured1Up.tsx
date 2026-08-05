"use client";

import { useT } from "next-i18next/client";

import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import { Featured1UpRelatedStoriesSection } from "@/components/Featured1Up/Featured1UpRelatedStories";
import type { Featured1UpProps } from "@/components/Featured1Up/featured-1-up-types";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { Image } from "@/components/Image/Image";
import { Byline } from "@/components/ui/byline/byline";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";
import Link from "next/link";

type Featured1UpLayout = "desktop" | "mobile";

type Featured1UpAuthorInfoProps = Readonly<{
  authors: NonNullable<Featured1UpProps["featured"]["authors"]>;
  avatar: Featured1UpProps["featured"]["avatar"];
  layout: Featured1UpLayout;
  variant: Featured1UpProps["featured"]["variant"];
  videoDuration: Featured1UpProps["featured"]["videoDuration"];
}>;

const Featured1UpAuthorInfo = ({
  authors,
  avatar,
  layout,
  variant,
  videoDuration,
}: Featured1UpAuthorInfoProps) => {
  const { t } = useT("byline");
  const mediaBadgeVariant = variant === "video" ? "video" : "audio";
  const isAudio = variant !== "video" && videoDuration != null;

  return (
    <div
      className={cn(
        "relative z-10 flex items-center",
        layout === "desktop"
          ? "w-full flex-col gap-5"
          : "flex-wrap justify-center gap-3",
      )}
    >
      {avatar == null ? null : (
        <Avatar
          className={layout === "mobile" ? "size-8" : undefined}
          size={layout === "desktop" ? "lg" : "sm"}
          {...avatar}
        />
      )}
      <Byline
        authors={authors}
        intro={t(isAudio ? "writtenAndNarratedBy" : "by")}
        renderLinks={false}
      />
      {videoDuration && (
        <Badge label={videoDuration} size="sm" variant={mediaBadgeVariant} />
      )}
    </div>
  );
};

type Featured1UpFeaturedCopyProps = Readonly<{
  featured: Featured1UpProps["featured"];
  layout: Featured1UpLayout;
}>;

const Featured1UpFeaturedCopy = ({
  featured,
  layout,
}: Featured1UpFeaturedCopyProps) => (
  <div
    className={cn(
      "flex w-full flex-col text-center",
      layout === "desktop"
        ? "min-w-0 flex-1 items-center justify-center gap-14"
        : "items-center gap-4",
    )}
  >
    {featured.eyebrow ? (
      <Eyebrow variant="darker">{featured.eyebrow}</Eyebrow>
    ) : null}
    <h2
      className={cn(
        "w-full group-hover/card-link:underline",
        layout === "desktop" ? "display-sm-regular" : "heading-lg-regular",
      )}
    >
      {featured.title}
    </h2>
    {featured.authors ? (
      <Featured1UpAuthorInfo
        authors={featured.authors}
        avatar={featured.avatar}
        layout={layout}
        variant={featured.variant}
        videoDuration={featured.videoDuration}
      />
    ) : null}
  </div>
);

const featuredImageFrameClassName = cn(
  "relative aspect-square w-full shrink-0 overflow-hidden",
);

const featuredLinkClassName = cn(
  "group/card-link relative flex w-full min-w-0",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)",
  "after:absolute after:inset-0 after:content-['']",
);

export const Featured1Up = ({
  className,
  featured,
  ref,
  relatedStories,
  topSpacing = true,
  ...rest
}: Featured1UpProps) => {
  const featuredLink = featured.link;
  const featuredImageSizes =
    featured.image.sizes ?? "(max-width: 1024px) 100vw, 50vw";

  return (
    <section
      ref={ref}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid="featured-1-up"
      {...rest}
    >
      {topSpacing ? (
        <>
          <Spacer className="col-span-12 lg:hidden" size="lg" />
          <Spacer className="col-span-12 hidden lg:block" size="xl" />
        </>
      ) : null}
      <div className="col-span-12 flex w-full min-w-0 flex-col">
        {featuredLink ? (
          <>
            <Link
              {...featuredLink}
              className={cn(
                featuredLinkClassName,
                "hidden items-center gap-(--grid-gutter) lg:flex",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className={featuredImageFrameClassName}>
                  <Image
                    alt={featured.image.alt}
                    className={cn("object-cover", featured.image.className)}
                    fill
                    sizes={featuredImageSizes}
                    src={featured.image.src}
                  />
                </div>
              </div>
              <Featured1UpFeaturedCopy featured={featured} layout="desktop" />
            </Link>
            <Link
              {...featuredLink}
              className={cn(featuredLinkClassName, "flex-col gap-6 lg:hidden")}
            >
              <Featured1UpFeaturedCopy featured={featured} layout="mobile" />
              <div className={featuredImageFrameClassName}>
                <Image
                  alt={featured.image.alt}
                  className={cn("object-cover", featured.image.className)}
                  fill
                  sizes={featuredImageSizes}
                  src={featured.image.src}
                />
              </div>
            </Link>
          </>
        ) : (
          <>
            <div className="hidden items-center gap-(--grid-gutter) lg:flex">
              <div className="min-w-0 flex-1">
                <div className={featuredImageFrameClassName}>
                  <Image
                    alt={featured.image.alt}
                    className={cn("object-cover", featured.image.className)}
                    fill
                    sizes={featuredImageSizes}
                    src={featured.image.src}
                  />
                </div>
              </div>
              <Featured1UpFeaturedCopy featured={featured} layout="desktop" />
            </div>
            <div className="flex flex-col gap-6 lg:hidden">
              <Featured1UpFeaturedCopy featured={featured} layout="mobile" />
              <div className={featuredImageFrameClassName}>
                <Image
                  alt={featured.image.alt}
                  className={cn("object-cover", featured.image.className)}
                  fill
                  sizes={featuredImageSizes}
                  src={featured.image.src}
                />
              </div>
            </div>
          </>
        )}
        {relatedStories ? (
          <Featured1UpRelatedStoriesSection stories={relatedStories} />
        ) : null}
      </div>
      <Spacer className="col-span-12 lg:hidden" size="lg" />
      <Spacer className="col-span-12 hidden lg:block" size="xl" />
    </section>
  );
};

Featured1Up.displayName = "Featured1Up";
