"use client";

import type {
  FeaturedHeroCardSize,
  FeaturedHeroRelatedStoriesProp,
  FeaturedHeroRelatedStory,
} from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import {
  featuredHeroRelatedStoriesLabelVariants,
  featuredHeroRelatedStoryTitleVariants,
} from "@/components/FeaturedHeroCard/featured-hero-card-variants";
import { RelatedStoriesArrowIcon } from "@/components/icons/related-stories-arrow";
import { Byline } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";
import { Image } from "@/components/Image/Image";
import Link from "next/link";

type FeaturedHeroRelatedStoriesProps = Readonly<{
  size: FeaturedHeroCardSize;
  stories: FeaturedHeroRelatedStoriesProp;
}>;

type RelatedStoryTitleLayout = "featured" | "pair" | "thumbnail";

type RelatedStoryProps = Readonly<{
  story: FeaturedHeroRelatedStory;
  titleLayout: RelatedStoryTitleLayout;
}>;

function RelatedStory({ story, titleLayout }: RelatedStoryProps) {
  const { t } = useT("byline");

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <h3
        className={featuredHeroRelatedStoryTitleVariants({
          layout: titleLayout,
        })}
      >
        <Link className="hover:underline" href={story.href}>
          {story.title}
        </Link>
      </h3>
      <Byline authors={story.authors} intro={t("by")} renderLinks={false} />
    </div>
  );
}

type RelatedStoriesLabelProps = Readonly<{
  size: FeaturedHeroCardSize;
}>;

function RelatedStoriesLabel({ size }: RelatedStoriesLabelProps) {
  const { t } = useT("featured-hero-card");

  return (
    <p className={featuredHeroRelatedStoriesLabelVariants({ size })}>
      {t("relatedStories")}
    </p>
  );
}

type RelatedStoriesPairProps = Readonly<{
  size: FeaturedHeroCardSize;
  stories: readonly [FeaturedHeroRelatedStory, FeaturedHeroRelatedStory];
}>;

function RelatedStoriesPair({ size, stories }: RelatedStoriesPairProps) {
  const { t } = useT("featured-hero-card");

  const [first, second] = stories;

  if (size === "sm") {
    return (
      <section
        aria-label={t("relatedStories")}
        className="flex w-full min-w-0 flex-col items-start justify-center gap-5 px-5"
      >
        <RelatedStoriesLabel size="sm" />
        <Separator orientation="horizontal" />
        <article className="w-full min-w-0">
          <RelatedStory story={first} titleLayout="pair" />
        </article>
        <Separator orientation="horizontal" />
        <article className="w-full min-w-0">
          <RelatedStory story={second} titleLayout="pair" />
        </article>
        <Separator orientation="horizontal" />
      </section>
    );
  }

  const hasThumbnails = stories.some((story) => story.image != null);

  if (hasThumbnails) {
    return (
      <section
        aria-label={t("relatedStories")}
        className="flex w-full min-w-0 flex-col items-start gap-6"
      >
        <Separator orientation="horizontal" />
        <div className="flex w-full min-w-0 flex-row items-center gap-6">
          <article className="flex min-w-0 flex-1 items-start gap-3">
            <RelatedStoryThumbnail story={first} />
          </article>
          <article className="flex min-w-0 flex-1 items-start gap-3">
            <RelatedStoryThumbnail story={second} />
          </article>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={t("relatedStories")}
      className="flex w-full min-w-0 flex-col items-start gap-4"
    >
      <RelatedStoriesLabel size="lg" />
      <div className="flex w-full min-w-0 flex-row items-center gap-4">
        <article className="flex min-w-0 flex-1 flex-col">
          <RelatedStory story={first} titleLayout="pair" />
        </article>
        <article className="flex min-w-0 flex-1 flex-col">
          <RelatedStory story={second} titleLayout="pair" />
        </article>
      </div>
    </section>
  );
}

type RelatedStoryThumbnailProps = Readonly<{
  story: FeaturedHeroRelatedStory;
}>;

function RelatedStoryThumbnail({ story }: RelatedStoryThumbnailProps) {
  return (
    <>
      {story.image ? (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-sm">
          <Image
            alt=""
            className={cn("object-cover", story.image.className)}
            fill
            sizes={story.image.sizes ?? "80px"}
            src={story.image.src}
          />
        </div>
      ) : null}
      <RelatedStory story={story} titleLayout="thumbnail" />
    </>
  );
}

type RelatedStoriesSingleProps = Readonly<{
  size: FeaturedHeroCardSize;
  story: FeaturedHeroRelatedStory;
}>;

function RelatedStoriesSingle({ size, story }: RelatedStoriesSingleProps) {
  const { t } = useT("featured-hero-card");

  const storyContent = (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <RelatedStory story={story} titleLayout="featured" />
    </div>
  );

  if (size === "sm") {
    return (
      <section
        aria-label={t("relatedStories")}
        className="flex w-full min-w-0 flex-col gap-5 px-5"
      >
        <RelatedStoriesLabel size={size} />
        <Separator orientation="horizontal" />
        {storyContent}
        <Separator orientation="horizontal" />
      </section>
    );
  }

  return (
    <section
      aria-label={t("relatedStories")}
      className="flex w-full min-w-0 items-center gap-6"
    >
      <div className="flex shrink-0 items-center gap-6">
        <RelatedStoriesLabel size={size} />
        <RelatedStoriesArrowIcon />
      </div>
      <div className="flex items-center self-stretch">
        <Separator className="h-full" orientation="vertical" />
      </div>
      {storyContent}
    </section>
  );
}

function toRelatedStoriesPair(
  stories: FeaturedHeroRelatedStoriesProp,
): readonly [FeaturedHeroRelatedStory, FeaturedHeroRelatedStory] {
  const first = stories[0];
  const second = stories[1];
  if (!first || !second) {
    throw new Error("Expected at least two related stories");
  }
  return [first, second];
}

export const FeaturedHeroRelatedStories = ({
  size,
  stories,
}: FeaturedHeroRelatedStoriesProps) => {
  const [firstStory, secondStory] = stories;

  if (!firstStory) {
    return null;
  }
  if (secondStory) {
    return (
      <RelatedStoriesPair size={size} stories={toRelatedStoriesPair(stories)} />
    );
  }
  return <RelatedStoriesSingle size={size} story={firstStory} />;
};

FeaturedHeroRelatedStories.displayName = "FeaturedHeroRelatedStories";
