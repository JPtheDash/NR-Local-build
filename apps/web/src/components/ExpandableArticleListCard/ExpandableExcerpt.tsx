"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { truncateExcerpt } from "@/components/ExpandableArticleListCard/truncate-excerpt";

export type ExpandableExcerptProps = Readonly<{
  excerpt?: string;
  phase: "collapsed" | "loading" | "expanded" | "failed";
  bodyId: string;
  onToggle: () => void;
}>;

/**
 * The excerpt with one persistent Expand/View Less toggle, so assistive
 * technology hears the same control flip `aria-expanded`, plus the retry
 * notice when an expansion attempt failed.
 */
export const ExpandableExcerpt = ({
  excerpt,
  phase,
  bodyId,
  onToggle,
}: ExpandableExcerptProps) => {
  const { t } = useT("article-list-card");
  const isExpanded = phase === "expanded";
  const toggleLabelKey = isExpanded ? "viewLess" : "expand";

  return (
    <>
      <p className="body-xs-regular text-text-base-secondary">
        {!isExpanded && excerpt ? `${truncateExcerpt(excerpt)} ` : null}
        <Button
          size="sm"
          variant="tertiary"
          aria-busy={phase === "loading"}
          aria-controls={bodyId}
          aria-expanded={isExpanded}
          onClick={onToggle}
          className="body-xs-regular text-text-base-secondary hover:text-text-base-secondary active:text-text-base-secondary inline-block cursor-pointer border-0 bg-transparent p-0 not-italic underline hover:bg-transparent active:bg-transparent"
        >
          {phase === "loading" ? t("loading") : t(toggleLabelKey)}
        </Button>
      </p>
      {phase === "failed" ? (
        <p role="alert" className="body-xs-regular text-text-base-secondary">
          {t("expandError")}{" "}
          <Button
            size="sm"
            variant="tertiary"
            onClick={onToggle}
            className="body-xs-regular text-text-base-secondary hover:text-text-base-secondary active:text-text-base-secondary inline-block cursor-pointer border-0 bg-transparent p-0 not-italic underline hover:bg-transparent active:bg-transparent"
          >
            {t("retry")}
          </Button>
        </p>
      ) : null}
    </>
  );
};

ExpandableExcerpt.displayName = "ExpandableExcerpt";
