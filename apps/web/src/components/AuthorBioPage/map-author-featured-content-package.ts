import type { StandardCardPackageProps } from "@/components/StandardCardPackage/StandardCardPackage";
import type { StandardCardPackageSecondaryArticle } from "@/components/StandardCardPackage/standard-card-package-types";
import {
  mapFeaturedArticle,
  mapSecondaryArticle,
} from "@/components/StandardCardPackage/map-standard-card-package";
import type {
  AuthorBioContentPackage,
  AuthorBioPoolArticle,
} from "@/components/AuthorBioPage/author-bio-page-types";

type FeaturedPackage = Extract<
  AuthorBioContentPackage,
  { _type: "authorFeaturedContentPackage" }
>;

const SECONDARY_COUNT = 4;

const dedupeById = (
  cards: StandardCardPackageSecondaryArticle[],
): StandardCardPackageSecondaryArticle[] => {
  const seen = new Set<string>();
  return cards.filter((card) => {
    if (seen.has(card.id)) {
      return false;
    }
    seen.add(card.id);
    return true;
  });
};

export function mapAuthorFeaturedContentPackage(
  contentPackage: Pick<FeaturedPackage, "featuredItem" | "secondaryItems">,
  latestArticles: AuthorBioPoolArticle[],
  label: string,
): StandardCardPackageProps | null {
  const overrideFeatured = mapFeaturedArticle(contentPackage.featuredItem);
  const overrideSecondary = dedupeById(
    (contentPackage.secondaryItems ?? []).flatMap(
      (article) => mapSecondaryArticle(article) ?? [],
    ),
  );

  const usedIds = new Set(overrideSecondary.map((card) => card.id));
  if (contentPackage.featuredItem) {
    usedIds.add(contentPackage.featuredItem._id);
  }
  const pool = latestArticles.filter((article) => !usedIds.has(article._id));

  // The most recent article leads when no hero is picked; later pool articles
  // fill the remaining card slots.
  const heroSource = overrideFeatured
    ? undefined
    : pool.find((article) => mapFeaturedArticle(article) != null);
  const featured = overrideFeatured ?? mapFeaturedArticle(heroSource);
  if (!featured) {
    return null;
  }

  const fill = pool
    .filter((article) => article !== heroSource)
    .flatMap((article) => mapSecondaryArticle(article) ?? []);

  return {
    featured,
    secondaryArticles: [...overrideSecondary, ...fill].slice(
      0,
      SECONDARY_COUNT,
    ),
    sectionHeader: { label },
  };
}
