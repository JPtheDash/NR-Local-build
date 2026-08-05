import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import type {
  SECTION_AUTHORS_BY_IDS_QUERY_RESULT,
  SECTION_HUB_QUERY_RESULT,
} from "@nr/sanity/types";

import type { AuthorLatestArticles } from "@/sanity/author-latest-articles";
import type { sanityImageToProps } from "@/sanity/image";
import {
  dedupeAuthorsById,
  mapFeaturedAuthor,
} from "@/sanity/map-author-content-package";

type BuildImage = typeof sanityImageToProps;

/**
 * Orders hydrated author documents by where each first appears in a window of
 * the section's bylines. That window is already newest-first, so an author's
 * position is the recency of their most recent story in this section — the
 * ordering Our Voices calls for, and one the hydrating query cannot express.
 */
export function mapSectionAuthors(
  orderedIds: readonly string[],
  people: SECTION_AUTHORS_BY_IDS_QUERY_RESULT,
  latestArticles: AuthorLatestArticles,
  buildImage: BuildImage,
): AuthorContentPackageAuthor[] {
  const byId = new Map(people.map((person) => [person._id, person]));

  return dedupeAuthorsById(
    orderedIds.flatMap((id) => {
      const person = byId.get(id);
      return person
        ? (mapFeaturedAuthor(person, latestArticles, buildImage) ?? [])
        : [];
    }),
  );
}

type CuratedAuthors = NonNullable<
  SECTION_HUB_QUERY_RESULT["section"]
>["curatedAuthors"];

export function mapCuratedSectionAuthors(
  curated: CuratedAuthors,
  latestArticles: AuthorLatestArticles,
  buildImage: BuildImage,
): AuthorContentPackageAuthor[] {
  return dedupeAuthorsById(
    (curated ?? []).flatMap(
      (author) => mapFeaturedAuthor(author, latestArticles, buildImage) ?? [],
    ),
  );
}

/**
 * Curated authors lead in the editor's order; the recency-ordered ones fill in
 * behind them. Deduping across the whole list is what stops a curated author
 * reappearing further along the carousel.
 */
export function mergeSectionAuthors(
  curated: readonly AuthorContentPackageAuthor[],
  dynamic: readonly AuthorContentPackageAuthor[],
): AuthorContentPackageAuthor[] {
  return dedupeAuthorsById([...curated, ...dynamic]);
}
