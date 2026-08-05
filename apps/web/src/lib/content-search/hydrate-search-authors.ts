import type { ContentHitImage } from "@/lib/content-search/types";
import { resolvePersonsByIds } from "@/sanity/resolve-persons-by-ids";

type SearchAuthorLookup = {
  _id: string;
  name: string;
  href: string;
  firstName: string;
  lastName: string;
  image?: ContentHitImage;
};

/** Resolves author ids (as faceted in Algolia) to display data for the search UI. */
export async function hydrateSearchAuthors(
  ids: readonly string[],
): Promise<SearchAuthorLookup[]> {
  const resolved = await resolvePersonsByIds(ids);
  return resolved.map(({ author, image }) => ({
    _id: author._id,
    name: author.name,
    href: author.href,
    firstName: author.firstName ?? "",
    lastName: author.lastName ?? "",
    ...(image ? { image } : {}),
  }));
}
