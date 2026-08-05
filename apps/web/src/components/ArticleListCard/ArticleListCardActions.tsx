"use client";

import { ArticleSaveButton } from "@/components/ArticleSaveButton/ArticleSaveButton";
import { CommentsCountBadge } from "@/components/CommentsSection/CommentsCountBadge";
import { ShareArticle } from "@/components/ShareArticle/ShareArticle";
import { getAppUrl } from "@/lib/app-url";
import { isViafouraEnabled } from "@/lib/viafoura";

type ArticleListCardActionsProps = Readonly<{
  articleId: string;
  title: string;
  href: string;
}>;

// Share the canonical article URL — the href may carry a recommId
// attribution query that should not spread beyond the feed.
const toShareUrl = (href: string): string => {
  const url = new URL(href, getAppUrl());
  url.search = "";
  return url.href;
};

export const ArticleListCardActions = ({
  articleId,
  title,
  href,
}: ArticleListCardActionsProps) => (
  <div className="flex items-center gap-3">
    {isViafouraEnabled() && <CommentsCountBadge containerId={articleId} />}
    <ShareArticle url={toShareUrl(href)} title={title} variant="icon" />
    <ArticleSaveButton articleId={articleId} title={title} />
  </div>
);
