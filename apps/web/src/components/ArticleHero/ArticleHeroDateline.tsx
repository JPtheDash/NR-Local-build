"use client";

import type { ReactNode } from "react";

import { ArticleArchiveBadge } from "@/components/ArticleHero/ArticleArchiveBadge";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type ArticleHeroDatelineLayout = "fast" | "slow";

export type ArticleHeroDatelineProps = Readonly<{
  publishedLabel: string;
  publicationDate?: string;
  sectionLogo?: ReactNode;
  showArchiveBadge?: boolean;
  layout: ArticleHeroDatelineLayout;
}>;

function ArticleHeroDatelineDate({
  publishedLabel,
  publicationDate,
  className,
}: Readonly<{
  publishedLabel: string;
  publicationDate?: string;
  className?: string;
}>) {
  return (
    <time
      className={cn("body-sm-regular", className)}
      dateTime={publicationDate}
    >
      {publishedLabel}
    </time>
  );
}

function ArticleHeroDatelineSectionLogo({
  sectionLogo,
  className,
}: Readonly<{
  sectionLogo: ReactNode;
  className?: string;
}>) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <Separator orientation="vertical" />
      {sectionLogo}
    </span>
  );
}

function ArticleHeroDatelineFast({
  publishedLabel,
  publicationDate,
  sectionLogo,
  showArchiveBadge,
}: Omit<ArticleHeroDatelineProps, "layout">) {
  const archiveBadge = showArchiveBadge ? <ArticleArchiveBadge /> : null;

  if (showArchiveBadge) {
    return (
      <div
        className="flex w-full flex-col items-center gap-4 md:flex-row md:items-center md:justify-start md:gap-3"
        data-layout="fast"
        data-testid="article-hero-dateline"
      >
        <div className="order-1 flex w-full justify-center md:order-2 md:w-auto md:justify-start">
          {archiveBadge}
        </div>
        <ArticleHeroDatelineDate
          className="order-2 md:order-1"
          publicationDate={publicationDate}
          publishedLabel={publishedLabel}
        />
        {sectionLogo ? (
          <ArticleHeroDatelineSectionLogo
            className="order-3 hidden md:flex"
            sectionLogo={sectionLogo}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-3"
      data-layout="fast"
      data-testid="article-hero-dateline"
    >
      <ArticleHeroDatelineDate
        publicationDate={publicationDate}
        publishedLabel={publishedLabel}
      />
      {sectionLogo ? (
        <ArticleHeroDatelineSectionLogo sectionLogo={sectionLogo} />
      ) : null}
    </div>
  );
}

function ArticleHeroDatelineSlow({
  publishedLabel,
  publicationDate,
  sectionLogo,
  showArchiveBadge,
}: Omit<ArticleHeroDatelineProps, "layout">) {
  const archiveBadge = showArchiveBadge ? <ArticleArchiveBadge /> : null;

  if (showArchiveBadge) {
    return (
      <div
        className="flex w-full max-w-87.5 flex-wrap content-center items-center gap-3 md:max-w-none md:justify-center"
        data-layout="slow"
        data-testid="article-hero-dateline"
      >
        <ArticleHeroDatelineDate
          className="min-w-0 flex-[1_0_0] md:flex-none"
          publicationDate={publicationDate}
          publishedLabel={publishedLabel}
        />
        {archiveBadge}
        {sectionLogo ? (
          <ArticleHeroDatelineSectionLogo
            className="hidden md:flex"
            sectionLogo={sectionLogo}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1.5"
      data-layout="slow"
      data-testid="article-hero-dateline"
    >
      <ArticleHeroDatelineDate
        publicationDate={publicationDate}
        publishedLabel={publishedLabel}
      />
      {sectionLogo ? (
        <ArticleHeroDatelineSectionLogo sectionLogo={sectionLogo} />
      ) : null}
    </div>
  );
}

export function ArticleHeroDateline({
  layout,
  ...props
}: ArticleHeroDatelineProps) {
  if (layout === "fast") {
    return <ArticleHeroDatelineFast {...props} />;
  }

  return <ArticleHeroDatelineSlow {...props} />;
}

ArticleHeroDateline.displayName = "ArticleHeroDateline";
