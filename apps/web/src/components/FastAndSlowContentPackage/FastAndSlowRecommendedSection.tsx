"use client";

import { useId } from "react";
import type { ComponentProps } from "react";

import { FastAndSlowPackageCard } from "@/components/FastAndSlowContentPackage/FastAndSlowPackageCard";
import { FastAndSlowPackageCardSkeleton } from "@/components/FastAndSlowContentPackage/FastAndSlowPackageCardSkeleton";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { FastAndSlowRecommendedArticles } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

const CARD_ITEM_CLASS = "shrink-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:basis-0";

// Placeholder count while recommendations stream in; matches a typical row.
const SKELETON_CARD_KEYS = ["one", "two", "three"] as const;

type FastAndSlowRecommendedSectionProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    recommendedArticles?: FastAndSlowRecommendedArticles;
    label?: string;
    loading?: boolean;
  }
>;

export const FastAndSlowRecommendedSection = ({
  recommendedArticles,
  label,
  loading = false,
  className,
  ...rest
}: FastAndSlowRecommendedSectionProps) => {
  const { t } = useT("fast-and-slow");
  const headingId = useId();
  const resolvedLabel = label ?? t("recommendedLabel");

  return (
    <section
      aria-busy={loading || undefined}
      aria-labelledby={headingId}
      className={cn("flex w-full min-w-0 flex-col gap-6", className)}
      data-testid="fast-and-slow-recommended-section"
      {...rest}
    >
      <SectionHeader headingId={headingId} label={resolvedLabel} size="sm" />
      <div
        className={cn(
          "-mx-(--grid-margin) overflow-x-auto lg:mx-0 lg:overflow-visible",
        )}
        data-testid="fast-and-slow-recommended-scroll"
      >
        <ul
          className={cn(
            "flex w-max min-w-full list-none flex-row gap-4 p-0",
            "px-(--grid-margin)",
            "lg:w-full lg:min-w-0 lg:gap-6 lg:px-0",
          )}
        >
          {loading
            ? SKELETON_CARD_KEYS.map((key) => (
                <li className={CARD_ITEM_CLASS} key={key}>
                  <FastAndSlowPackageCardSkeleton />
                </li>
              ))
            : recommendedArticles?.map((article) => (
                <li className={CARD_ITEM_CLASS} key={article.title}>
                  <FastAndSlowPackageCard
                    authors={article.authors}
                    href={article.href}
                    image={article.image}
                    size="sm"
                    title={article.title}
                  />
                </li>
              ))}
        </ul>
      </div>
      <Separator className="lg:hidden" decorative orientation="horizontal" />
    </section>
  );
};

FastAndSlowRecommendedSection.displayName = "FastAndSlowRecommendedSection";
