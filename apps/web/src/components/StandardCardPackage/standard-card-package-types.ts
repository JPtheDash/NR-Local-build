import type { CardComponentProps } from "@/components/Card/Card";
import type { FeaturedHeroCardProps } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import type { SectionHeaderProps } from "@/components/SectionHeader/SectionHeader";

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
