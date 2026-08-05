import { AuthorContentPackage } from "@/components/AuthorContentPackage/AuthorContentPackage";
import { fetchAuthorLatestArticles } from "@/sanity/author-latest-articles";
import { fetchAuthorListingAuthors } from "@/sanity/author-listing-authors";
import { sanityImageToProps } from "@/sanity/image";
import type { AuthorContentPackageData } from "@/sanity/map-author-content-package";
import {
  featuredAuthorIds,
  mapAuthorContentPackage,
} from "@/sanity/map-author-content-package";

type AuthorContentPackageServerProps = Readonly<{
  contentPackage: AuthorContentPackageData;
}>;

/**
 * Resolves the article links each card lists, which the package projection no
 * longer carries, and the authors themselves when an editor has picked none —
 * then the carousel shows the /authors listing. Both fetches are cached, so no
 * Suspense boundary is needed.
 */
export async function AuthorContentPackageServer({
  contentPackage,
}: AuthorContentPackageServerProps) {
  const curatedAuthors = contentPackage.featuredAuthors ?? [];
  const featuredAuthors =
    curatedAuthors.length > 0
      ? curatedAuthors
      : await fetchAuthorListingAuthors();

  const latestArticles = await fetchAuthorLatestArticles(
    featuredAuthorIds(featuredAuthors),
  );

  const props = mapAuthorContentPackage(
    { ...contentPackage, featuredAuthors },
    latestArticles,
    sanityImageToProps,
  );

  return props == null ? null : <AuthorContentPackage {...props} />;
}
