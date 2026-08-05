"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { ArticleArchiveBadge } from "@/components/ArticleHero/ArticleArchiveBadge";
import { FastArticleHero } from "@/components/ArticleHero/FastArticleHero";
import { Badge } from "@/components/Badge/Badge";
import type { BadgeVariant } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { ShareArticle } from "../ShareArticle/ShareArticle";
import { Fragment } from "react";

export type ArticleHeroImmersiveMediaBadge = Readonly<{
  variant: Extract<BadgeVariant, "audio" | "video">;
  durationLabel: string;
}>;

export type ArticleHeroImmersiveTag = Readonly<{
  label: string;
  href: string;
}>;

export type ArticleHeroImmersiveTopic = Readonly<{
  id: string;
  label: string;
  href: string;
}>;

export type ArticleHeroImmersiveProps = Readonly<{
  title: string;
  shareUrl: string | null;
  dek?: string;
  publishedLabel: string;
  publicationDate?: string;
  image: ImageProps | undefined;
  topics: ArticleHeroImmersiveTopic[];
  authors: BylineAuthor[];
  mediaBadge?: ArticleHeroImmersiveMediaBadge;
  showArchiveBadge?: boolean;
  className?: string;
}>;

const heroOverlayGradient =
  "linear-gradient(0deg, var(--colors-bg-base-alpha-40, rgba(0, 0, 0, 0.4)) 0%, transparent 60%), linear-gradient(180deg, var(--gradient-overlay-primary-stop-2, rgba(0, 0, 0, 0.6)) 0%, var(--gradient-overlay-primary-stop-1, rgba(0, 0, 0, 0)) 40%)";

export const ArticleHeroImmersive = ({
  shareUrl,
  authors,
  dek,
  image,
  mediaBadge,
  publishedLabel,
  publicationDate,
  showArchiveBadge,
  title,
  topics,
  className,
}: ArticleHeroImmersiveProps) => {
  const { t } = useT("byline");
  const hasMediaOrByline = authors.length > 0 || Boolean(mediaBadge);

  if (!image) {
    return (
      <FastArticleHero
        authors={authors}
        dek={dek}
        publicationDate={publicationDate}
        publishedLabel={publishedLabel}
        shareUrl={shareUrl}
        showArchiveBadge={showArchiveBadge}
        title={title}
        topics={topics}
      />
    );
  }

  return (
    <section
      className={cn(
        "themedark text-text-base-primary relative flex min-h-180 flex-col",
        className,
      )}
      data-testid="article-hero-immersive"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <Image
            {...image}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: heroOverlayGradient }}
        />
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-end gap-8 px-5 py-10 xl:px-16.5 xl:py-16">
        <div
          className={cn(
            "flex w-full flex-col items-center gap-1.5",
            showArchiveBadge &&
              "gap-4 md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-3",
          )}
        >
          {showArchiveBadge ? (
            <div className="order-1 flex justify-center md:order-2 md:w-auto">
              <ArticleArchiveBadge />
            </div>
          ) : null}
          <div className="order-2 flex flex-wrap items-center justify-center gap-1.5 md:order-1">
            <time className="body-sm-regular" dateTime={publicationDate}>
              {publishedLabel}
            </time>
            <Separator color="dark" orientation="vertical" />
            {topics.map((topic, index) => (
              <Fragment key={topic.id}>
                <Button asChild size="sm" variant="tertiary">
                  <Link href={topic.href}>{topic.label}</Link>
                </Button>
                {index < topics.length - 1 && (
                  <Separator color="dark" orientation="vertical" />
                )}
              </Fragment>
            ))}
          </div>
        </div>
        <div className="grid-standard gap-y-4 text-center">
          <h1 className="heading-xl-regular md:display-sm-regular col-span-12 md:col-span-8 md:col-start-3">
            {title}
          </h1>
          {dek ? (
            <p className="heading-xs-regular md:heading-sm-regular col-span-12 md:col-span-8 md:col-start-3">
              {dek}
            </p>
          ) : null}
        </div>
        {hasMediaOrByline ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {mediaBadge ? (
              <Badge
                label={mediaBadge.durationLabel}
                size="sm"
                variant={mediaBadge.variant}
              />
            ) : null}
            {authors.length > 0 ? (
              <Byline authors={authors} intro={t("writtenBy")} />
            ) : null}
          </div>
        ) : null}
        <div className="relative">
          {shareUrl ? <ShareArticle url={shareUrl} title={title} /> : null}
        </div>
      </div>
    </section>
  );
};

ArticleHeroImmersive.displayName = "ArticleHeroImmersive";
