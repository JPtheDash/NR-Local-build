"use client";

import { Fragment } from "react";
import type { ReactNode } from "react";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { ArticleHeroDateline } from "@/components/ArticleHero/ArticleHeroDateline";
import { Button } from "@/components/Button/Button";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { ShareArticle } from "@/components/ShareArticle/ShareArticle";
import type { SlowArticleMediaData } from "@/components/SlowArticleMedia/SlowArticleMedia";
import { SlowArticleMedia } from "@/components/SlowArticleMedia/SlowArticleMedia";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type SlowArticleHeroTopic = Readonly<{
  id: string;
  label: string;
  href: string;
}>;

export type SlowArticleHeroProps = Readonly<{
  title: string;
  dek?: string;
  publishedLabel: string;
  publicationDate?: string;
  topics: SlowArticleHeroTopic[];
  authors: BylineAuthor[];
  shareUrl: string | null;
  sectionLogo?: ReactNode;
  media: SlowArticleMediaData | undefined;
  showArchiveBadge?: boolean;
  className?: string;
}>;

export const SlowArticleHero = ({
  authors,
  className,
  dek,
  media,
  publicationDate,
  publishedLabel,
  sectionLogo,
  shareUrl,
  showArchiveBadge,
  topics,
  title,
}: SlowArticleHeroProps) => {
  const { t } = useT("byline");
  const primaryAuthor = authors[0];

  return (
    <header
      className={cn(
        "bg-bg-base-secondary pt-global-nav w-full min-w-0",
        className,
      )}
      data-testid="slow-article-hero"
    >
      <div className="grid-standard">
        <div className="col-span-4 flex flex-col items-center gap-8 py-16 text-center md:col-span-12 lg:col-span-6 lg:justify-between">
          <div className="flex w-full flex-col items-center gap-6">
            <ArticleHeroDateline
              layout="slow"
              publicationDate={publicationDate}
              publishedLabel={publishedLabel}
              sectionLogo={sectionLogo}
              showArchiveBadge={showArchiveBadge}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {topics.map((topic, index) => (
                <Fragment key={topic.id}>
                  <Button asChild size="sm" variant="tertiary">
                    <Link href={topic.href}>{topic.label}</Link>
                  </Button>
                  {index < topics.length - 1 ? (
                    <Separator orientation="vertical" />
                  ) : null}
                </Fragment>
              ))}
            </div>
            <h1 className="heading-xl-regular lg:display-sm-regular">
              {title}
            </h1>
            {primaryAuthor ? (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <Byline authors={authors} intro={t("writtenAndNarratedBy")} />
                <FollowButton
                  name={primaryAuthor.name}
                  size="sm"
                  targetId={primaryAuthor._id}
                  targetType="author"
                />
              </div>
            ) : null}
          </div>
          <div className="flex w-full max-w-147 flex-col items-center gap-8">
            {dek ? <p className="heading-xs-regular">{dek}</p> : null}
            {shareUrl ? <ShareArticle url={shareUrl} title={title} /> : null}
          </div>
        </div>
        {media && (
          <SlowArticleMedia
            {...media}
            className="col-span-4 md:col-span-12 lg:col-span-6"
          />
        )}
      </div>
    </header>
  );
};

SlowArticleHero.displayName = "SlowArticleHero";
