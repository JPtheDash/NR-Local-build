"use client";

import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { cn } from "@/lib/cn";

export type ArticleArchiveBadgeProps = Readonly<{
  className?: string;
}>;

export function ArticleArchiveBadge({ className }: ArticleArchiveBadgeProps) {
  const { t } = useT("article");

  return (
    <Badge
      className={cn("min-w-0 py-0.5", className)}
      data-testid="article-archive-badge"
      label={t("archiveBadgeLabel")}
      size="sm"
      variant="default"
    />
  );
}

ArticleArchiveBadge.displayName = "ArticleArchiveBadge";
