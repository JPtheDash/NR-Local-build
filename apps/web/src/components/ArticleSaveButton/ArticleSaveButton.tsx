"use client";

import { Suspense } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { BookmarkFilledIcon } from "@/components/icons/bookmark-filled";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { useFollow } from "@/hooks/use-follow";

export type ArticleSaveButtonProps = Readonly<{
  articleId: string;
  title: string;
  /** `list` is the compact card action; `toolbar` is the large article-toolbar toggle. */
  variant?: "list" | "toolbar";
}>;

const SaveButtonInner = ({
  articleId,
  title,
  variant,
}: ArticleSaveButtonProps) => {
  const { t } = useT("follows");
  const { isFollowed, toggleFollowed } = useFollow("article", articleId);
  const label = t(isFollowed ? "unsaveArticle" : "saveArticle", { title });

  if (variant === "toolbar") {
    return (
      <Button
        variant={isFollowed ? "primary" : "secondary"}
        size="lg"
        // Hold the height the text label would otherwise set on this icon-only button.
        className="min-h-(--size-button-height-lg)"
        leftIcon={isFollowed ? <BookmarkFilledIcon /> : <BookmarkIcon />}
        aria-label={label}
        aria-pressed={isFollowed}
        onClick={toggleFollowed}
      />
    );
  }

  return (
    <Button
      variant="icon-tertiary"
      size="sm"
      aria-pressed={isFollowed}
      icon={isFollowed ? <BookmarkFilledIcon /> : <BookmarkIcon />}
      srText={label}
      onClick={toggleFollowed}
    />
  );
};

/**
 * The persistent save/unsave toggle for one article, backed by the page-wide
 * follow state — every instance (list rows, article toolbar) stays in sync.
 */
export const ArticleSaveButton = ({
  articleId,
  title,
  variant = "list",
}: ArticleSaveButtonProps) => (
  <Suspense
    fallback={
      variant === "toolbar" ? (
        <Skeleton className="h-(--size-button-height-lg) w-14 rounded-sm" />
      ) : (
        <Skeleton className="size-6 rounded-sm" />
      )
    }
  >
    <SaveButtonInner articleId={articleId} title={title} variant={variant} />
  </Suspense>
);

ArticleSaveButton.displayName = "ArticleSaveButton";
