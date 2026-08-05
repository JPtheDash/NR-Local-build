import { useId } from "react";
import type { ReactNode } from "react";

import type { CardComponentProps } from "@/components/Card/Card";
import { Card } from "@/components/Card/Card";
import type { FeaturedHeroCardProps } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import { FeaturedHeroCard } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import { normalizeStandardCardPackageSecondaryArticles } from "@/components/StandardCardPackage/standard-card-package-utils";
import type { SectionHeaderProps } from "@/components/SectionHeader/SectionHeader";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

export type StandardCardPackageSecondaryArticle = Readonly<
  Pick<CardComponentProps, "authors" | "image" | "link" | "title"> & {
    id: string;
  }
>;

export type StandardCardPackageFeaturedArticle = Readonly<
  Pick<FeaturedHeroCardProps, "authors" | "dek" | "href" | "image" | "title">
>;

export type StandardCardPackageSectionHeader = Readonly<
  Pick<SectionHeaderProps, "headingAs" | "label" | "secondaryText">
>;

export type StandardCardPackageProps = Readonly<{
  className?: string;
  featured: StandardCardPackageFeaturedArticle;
  secondaryArticles: readonly StandardCardPackageSecondaryArticle[];
  sectionHeader?: StandardCardPackageSectionHeader;
  topSpacing?: boolean;
  /** Desktop-only ad filling the cell after the last secondary card. */
  adSlot?: ReactNode;
}>;

type StandardCardPackageCardProps = Readonly<{
  item: StandardCardPackageSecondaryArticle;
  size: "md" | "xs";
}>;

const StandardCardPackageCard = ({
  item,
  size,
}: StandardCardPackageCardProps) => (
  <Card
    authors={item.authors}
    image={
      item.image && {
        ...item.image,
        className: cn("rounded-sm", item.image.className),
      }
    }
    link={item.link}
    size={size}
    title={item.title}
  />
);

type StandardCardPackageCardListProps = Readonly<{
  className?: string;
  items: readonly StandardCardPackageSecondaryArticle[];
  layout: "columns" | "stack";
  size: "md" | "xs";
  /** Extra cell after the last card — the expandable hub's in-package ad. */
  trailingSlot?: ReactNode;
}>;

const StandardCardPackageCardList = ({
  className,
  items,
  layout,
  size,
  trailingSlot,
}: StandardCardPackageCardListProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul
      className={cn(
        "m-0 min-w-0 list-none p-0",
        layout === "columns"
          ? // Column flow keeps items 1-2 in the first column and 3-4 in the second.
            "grid grid-flow-col grid-cols-2 grid-rows-[auto_auto] gap-x-(--grid-gutter) gap-y-8"
          : "flex flex-col gap-4",
        className,
      )}
      role="list"
    >
      {items.map((item) => (
        <li className="w-full min-w-0" key={item.id}>
          <StandardCardPackageCard item={item} size={size} />
        </li>
      ))}
      {trailingSlot ? <li className="w-full min-w-0">{trailingSlot}</li> : null}
    </ul>
  );
};

type StandardCardPackageFeaturedProps = Readonly<{
  featured: StandardCardPackageFeaturedArticle;
  imagePosition: "above" | "below";
  size: "lg" | "sm";
  showDek: boolean;
}>;

const StandardCardPackageFeatured = ({
  featured,
  imagePosition,
  size,
  showDek,
}: StandardCardPackageFeaturedProps) => (
  <FeaturedHeroCard
    authors={featured.authors}
    bylineLabel="by"
    dek={showDek ? featured.dek : undefined}
    href={featured.href}
    image={featured.image}
    imageAspectRatio="3/2"
    imagePosition={imagePosition}
    showImageBorder={false}
    size={size}
    title={featured.title}
  />
);

const ResponsiveSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

export const StandardCardPackage = ({
  className,
  featured,
  secondaryArticles,
  sectionHeader,
  topSpacing = true,
  adSlot,
}: StandardCardPackageProps) => {
  const headingId = useId();
  const sectionHeadingAs = sectionHeader?.headingAs ?? "h2";
  const normalizedSecondaryArticles =
    normalizeStandardCardPackageSecondaryArticles(secondaryArticles);
  const hasSecondaryArticles = normalizedSecondaryArticles.length > 0;

  return (
    <section
      aria-labelledby={sectionHeader ? headingId : undefined}
      className={cn("grid-standard gap-0", className)}
    >
      {topSpacing && <ResponsiveSpacer />}
      <div className="col-span-12 flex w-full min-w-0 flex-col gap-6 lg:gap-8">
        {sectionHeader ? (
          <SectionHeader
            className="justify-center lg:justify-start"
            headingAs={sectionHeadingAs}
            headingId={headingId}
            label={sectionHeader.label}
            secondaryText={sectionHeader.secondaryText}
            size="md"
          />
        ) : null}
        {/* Mobile: Featured card and card list */}
        <div className="flex w-full min-w-0 flex-col gap-6 lg:hidden">
          <StandardCardPackageFeatured
            featured={featured}
            imagePosition="below"
            showDek={false}
            size="sm"
          />
          {hasSecondaryArticles ? (
            <StandardCardPackageCardList
              items={normalizedSecondaryArticles}
              layout="stack"
              size="xs"
            />
          ) : null}
          {hasSecondaryArticles ? <Separator /> : null}
        </div>
        {/* Desktop: Featured card and secondary card grid */}
        <div className="hidden w-full min-w-0 flex-col gap-8 lg:flex">
          <div className="flex w-full min-w-0 items-start gap-(--grid-gutter)">
            <div className="min-w-0 flex-1">
              <StandardCardPackageFeatured
                featured={featured}
                imagePosition="above"
                showDek
                size="lg"
              />
            </div>
            {hasSecondaryArticles ? (
              <StandardCardPackageCardList
                className="flex-1"
                items={normalizedSecondaryArticles}
                layout="columns"
                size="md"
                trailingSlot={adSlot}
              />
            ) : null}
          </div>
        </div>
      </div>
      <ResponsiveSpacer />
    </section>
  );
};

StandardCardPackage.displayName = "StandardCardPackage";
