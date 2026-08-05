"use client";

import type { ReactNode } from "react";
import { Fragment } from "react";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { ArticleHeroDateline } from "@/components/ArticleHero/ArticleHeroDateline";
import type { ArticleMediaData } from "@/components/ArticleMedia/ArticleMedia";
import { ArticleMedia } from "@/components/ArticleMedia/ArticleMedia";
import { Button } from "@/components/Button/Button";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { ShareArticle } from "@/components/ShareArticle/ShareArticle";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type FastArticleHeroTopic = Readonly<{
  id: string;
  label: string;
  href: string;
}>;

export type FastArticleHeroProps = Readonly<{
  title: string;
  dek?: string;
  publishedLabel: string;
  publicationDate?: string;
  topics: FastArticleHeroTopic[];
  authors: BylineAuthor[];
  shareUrl: string | null;
  sectionLogo?: ReactNode;
  media?: ArticleMediaData;
  showArchiveBadge?: boolean;
  className?: string;
}>;

export const FastArticleHero = ({
  authors,
  className,
  dek,
  media,
  publicationDate,
  publishedLabel,
  sectionLogo,
  shareUrl,
  showArchiveBadge,
  title,
  topics,
}: FastArticleHeroProps) => {
  const { t } = useT("byline");
  const primaryAuthor = authors[0];

  return (
    <header
      className={cn(
        "bg-bg-base-secondary w-full min-w-0 pt-[calc(var(--global-navigation-height)+var(--spacing-16))] pb-12",
        className,
      )}
      data-testid="fast-article-hero"
    >
      <div className="grid-standard">
        <div
          className={cn(
            "col-span-4 flex flex-col gap-10 md:col-span-12",
            media ? "lg:col-span-6" : "lg:col-span-12",
          )}
        >
          <ArticleHeroDateline
            layout="fast"
            publicationDate={publicationDate}
            publishedLabel={publishedLabel}
            sectionLogo={sectionLogo}
            showArchiveBadge={showArchiveBadge}
          />
          <div className="flex max-w-195 flex-col gap-6">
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
              <div className="flex flex-wrap items-center gap-1.5">
                <Byline authors={authors} intro={t("writtenBy")} />
                <FollowButton
                  name={primaryAuthor.name}
                  size="sm"
                  targetId={primaryAuthor._id}
                  targetType="author"
                />
              </div>
            ) : null}
            {dek ? <p className="heading-xs-regular">{dek}</p> : null}
          </div>
          {shareUrl ? <ShareArticle url={shareUrl} title={title} /> : null}
        </div>
        {media ? (
          <ArticleMedia
            {...media}
            className="col-span-4 md:col-span-12 lg:col-span-6"
          />
        ) : null}
      </div>
    </header>
  );
};

FastArticleHero.displayName = "FastArticleHero";
