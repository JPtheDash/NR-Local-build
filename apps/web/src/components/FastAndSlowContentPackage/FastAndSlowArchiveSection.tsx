"use client";

import { useId } from "react";
import type { ComponentProps } from "react";

import { Card } from "@/components/Card/Card";
import { FastAndSlowPackageCard } from "@/components/FastAndSlowContentPackage/FastAndSlowPackageCard";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { FastAndSlowArchiveColumn } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import { Button } from "@/components/Button/Button";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";
import Link from "next/link";

type FastAndSlowArchiveSectionProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    archiveColumn: FastAndSlowArchiveColumn;
    archiveCta?: Readonly<{ label?: string; href: string }>;
    archiveTitle?: string;
    viewIssueLabel?: string;
  }
>;

export const FastAndSlowArchiveSection = ({
  archiveColumn,
  archiveCta,
  archiveTitle,
  viewIssueLabel,
  className,
  ...rest
}: FastAndSlowArchiveSectionProps) => {
  const { t } = useT("fast-and-slow");
  const headingId = useId();
  const resolvedArchiveTitle = archiveTitle ?? t("archiveTitle");
  const resolvedViewIssueLabel = viewIssueLabel ?? t("viewIssueLabel");
  const resolvedCtaLabel = archiveCta?.label ?? t("archiveCtaLabel");

  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex w-full min-w-0 flex-col gap-6 lg:gap-5", className)}
      data-testid="fast-and-slow-archive-section"
      {...rest}
    >
      <div
        className={cn(
          "flex w-full min-w-0 flex-col gap-5",
          archiveCta &&
            "lg:flex-row lg:items-center lg:justify-between lg:gap-4",
        )}
      >
        <SectionHeader
          headingId={headingId}
          label={resolvedArchiveTitle}
          size="lg"
        />
        {archiveCta ? (
          <Button
            asChild
            className="w-fit shrink-0"
            size="md"
            variant="primary"
          >
            <Link href={archiveCta.href}>{resolvedCtaLabel}</Link>
          </Button>
        ) : null}
      </div>
      <div className="flex w-full min-w-0 flex-row items-start gap-4 lg:gap-10">
        {archiveColumn.layout === "issueAndArticle" ? (
          <>
            <Card
              actionLabel={
                archiveColumn.magazineIssues[0].showViewIssueButton
                  ? resolvedViewIssueLabel
                  : undefined
              }
              className={"w-full min-w-0 lg:min-w-0 lg:flex-1 lg:basis-0"}
              eyebrow={
                archiveColumn.magazineIssues[0].isLatestIssue
                  ? t("latestIssue")
                  : undefined
              }
              image={archiveColumn.magazineIssues[0].coverImage}
              link={{ href: archiveColumn.magazineIssues[0].href }}
              title={archiveColumn.magazineIssues[0].issueDate}
              variant="magazineCover"
            />
            <FastAndSlowPackageCard
              authors={archiveColumn.magazineArticles[0].authors}
              className={"w-full min-w-0 lg:min-w-0 lg:flex-1 lg:basis-0"}
              href={archiveColumn.magazineArticles[0].href}
              image={archiveColumn.magazineArticles[0].image}
              imageAspectRatio="3/4"
              size="md"
              title={archiveColumn.magazineArticles[0].title}
            />
          </>
        ) : null}
        {archiveColumn.layout === "twoIssues"
          ? archiveColumn.magazineIssues.map((issue) => (
              <Card
                actionLabel={
                  issue.showViewIssueButton ? resolvedViewIssueLabel : undefined
                }
                className={"w-full min-w-0 lg:min-w-0 lg:flex-1 lg:basis-0"}
                eyebrow={issue.isLatestIssue ? t("latestIssue") : undefined}
                image={issue.coverImage}
                key={issue.issueDate}
                link={{ href: issue.href }}
                title={issue.issueDate}
                variant="magazineCover"
              />
            ))
          : null}
        {archiveColumn.layout === "twoArticles"
          ? archiveColumn.magazineArticles.map((article) => (
              <FastAndSlowPackageCard
                authors={article.authors}
                className={"w-full min-w-0 lg:min-w-0 lg:flex-1 lg:basis-0"}
                href={article.href}
                image={article.image}
                imageAspectRatio="3/4"
                key={article.title}
                size="md"
                title={article.title}
              />
            ))
          : null}
      </div>
    </section>
  );
};

FastAndSlowArchiveSection.displayName = "FastAndSlowArchiveSection";
