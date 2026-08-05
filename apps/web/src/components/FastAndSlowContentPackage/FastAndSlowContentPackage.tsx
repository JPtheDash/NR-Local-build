"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";

import { FastAndSlowArchiveSection } from "@/components/FastAndSlowContentPackage/FastAndSlowArchiveSection";
import { FastAndSlowCornerSection } from "@/components/FastAndSlowContentPackage/FastAndSlowCornerSection";
import { FastAndSlowRecommendedSection } from "@/components/FastAndSlowContentPackage/FastAndSlowRecommendedSection";
import type { FastAndSlowContentPackageContent } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import { resolveFastAndSlowArchiveColumn } from "@/components/FastAndSlowContentPackage/resolve-fast-and-slow-archive-column";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

export type FastAndSlowContentPackageProps = Readonly<
  Omit<ComponentPropsWithRef<"section">, "children"> &
    Omit<FastAndSlowContentPackageContent, "recommendedArticles"> & {
      // Either pass resolved recommendations, or supply `recommendedSection` to
      // own that column (e.g. a Suspense boundary that streams them in).
      recommendedArticles?: FastAndSlowContentPackageContent["recommendedArticles"];
      recommendedSection?: ReactNode;
      archiveCta?: Readonly<{ label?: string; href: string }>;
      archiveTitle?: string;
      recommendedLabel?: string;
      viewIssueLabel?: string;
    }
>;

export const FastAndSlowContentPackage = ({
  magazineIssues,
  magazineArticles,
  cornerArticles,
  recommendedArticles,
  recommendedSection,
  archiveCta,
  archiveTitle,
  recommendedLabel,
  viewIssueLabel,
  className,
  ref,
  ...rest
}: FastAndSlowContentPackageProps) => {
  const { t } = useT("fast-and-slow");
  const archiveColumn = resolveFastAndSlowArchiveColumn({
    magazineIssues,
    magazineArticles,
  });

  return (
    <section
      ref={ref}
      aria-label={t("packageAriaLabel")}
      className={cn(
        "bg-bg-base-secondary w-full min-w-0 py-0 lg:py-16",
        className,
      )}
      data-testid="fast-and-slow-content-package"
      {...rest}
    >
      <div className="grid-standard gap-y-8 lg:items-start lg:gap-y-0">
        <Spacer
          className="order-1 col-span-4 shrink-0 md:col-span-12 lg:hidden"
          data-testid="fast-and-slow-top-spacer"
          size="lg"
        />
        <div className="order-2 col-span-4 min-w-0 md:col-span-12 lg:order-1 lg:col-span-7">
          <div className="flex flex-col gap-8">
            {cornerArticles ? (
              <>
                <FastAndSlowCornerSection cornerArticles={cornerArticles} />
                <Separator
                  className="hidden lg:block"
                  decorative
                  orientation="horizontal"
                />
              </>
            ) : null}
            {recommendedSection ?? (
              <FastAndSlowRecommendedSection
                label={recommendedLabel}
                recommendedArticles={recommendedArticles ?? []}
              />
            )}
          </div>
        </div>
        <div className="relative order-3 col-span-4 min-w-0 md:col-span-12 lg:order-2 lg:col-span-5">
          <FastAndSlowArchiveSection
            archiveColumn={archiveColumn}
            archiveCta={archiveCta}
            archiveTitle={archiveTitle}
            viewIssueLabel={viewIssueLabel}
          />
          <Separator
            className="absolute inset-y-0 left-[calc(var(--grid-gutter)/-2)] hidden -translate-x-1/2 lg:block"
            decorative
            orientation="vertical"
          />
        </div>
        <Spacer
          className="order-4 col-span-4 shrink-0 md:col-span-12 lg:hidden"
          data-testid="fast-and-slow-bottom-spacer"
          size="lg"
        />
      </div>
    </section>
  );
};

FastAndSlowContentPackage.displayName = "FastAndSlowContentPackage";
