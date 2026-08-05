"use client";

import { Fragment, useId } from "react";
import type { ComponentProps } from "react";

import { FastAndSlowPackageCard } from "@/components/FastAndSlowContentPackage/FastAndSlowPackageCard";
import type { FastAndSlowArticleTriple } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import { TheCornerLogo } from "@/components/icons/the-corner-logo";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

type FastAndSlowCornerSectionProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    cornerArticles: FastAndSlowArticleTriple;
  }
>;

export const FastAndSlowCornerSection = ({
  cornerArticles,
  className,
  ...rest
}: FastAndSlowCornerSectionProps) => {
  const { t } = useT("fast-and-slow");
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex w-full min-w-0 flex-col gap-5", className)}
      data-testid="fast-and-slow-corner-section"
      {...rest}
    >
      <h2 id={headingId} aria-label={t("theCornerHeading")}>
        <TheCornerLogo />
      </h2>
      <ul
        className="flex w-full min-w-0 list-none flex-col gap-4 p-0 lg:hidden"
        role="list"
      >
        <li>
          <Separator aria-hidden decorative orientation="horizontal" />
        </li>
        {cornerArticles.map((article) => (
          <Fragment key={article.title}>
            <li>
              <FastAndSlowPackageCard
                authors={article.authors}
                href={article.href}
                image={article.image}
                reverse
                size="sm"
                title={article.title}
              />
            </li>
            <li>
              <Separator aria-hidden decorative orientation="horizontal" />
            </li>
          </Fragment>
        ))}
      </ul>
      <ul
        className="hidden w-full min-w-0 list-none flex-row gap-6 p-0 lg:flex"
        role="list"
      >
        {cornerArticles.map((article) => (
          <li className="min-w-0 flex-1" key={article.title}>
            <FastAndSlowPackageCard
              authors={article.authors}
              href={article.href}
              image={article.image}
              size="md"
              title={article.title}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

FastAndSlowCornerSection.displayName = "FastAndSlowCornerSection";
