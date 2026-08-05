"use client";

import { useT } from "next-i18next/client";

import { cn } from "@/lib/cn";
import { useBoolean } from "usehooks-ts";

type ArticleListCardDekProps = Readonly<{
  dek: string;
  expandedDek?: string;
  className?: string;
}>;

export const ArticleListCardDek = ({
  dek,
  expandedDek,
  className,
}: ArticleListCardDekProps) => {
  const { t } = useT("article-list-card");
  const isExpandable = Boolean(expandedDek);
  const { value: isExpanded, toggle: toggleExpanded } = useBoolean(false);

  return (
    <p
      className={cn(
        "body-xs-regular text-text-base-secondary",
        className,
        !isExpanded && "line-clamp-3",
      )}
    >
      {isExpanded ? expandedDek : dek}
      {isExpandable && (
        <>
          &nbsp;
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={toggleExpanded}
            className="body-xs-regular text-text-base-secondary cursor-pointer underline"
          >
            {t(isExpanded ? "viewLess" : "expand")}
          </button>
        </>
      )}
    </p>
  );
};

ArticleListCardDek.displayName = "ArticleListCardDek";
