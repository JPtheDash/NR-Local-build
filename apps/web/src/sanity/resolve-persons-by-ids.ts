import { cacheLife } from "next/cache";

import { PERSONS_BY_IDS_QUERY } from "@nr/sanity/queries";

import { sanityImageSourceToProps } from "@/sanity/image";
import { sanityFetch } from "@/sanity/live";
import { mapBylineAuthor } from "@/sanity/map-authors";

// 48px avatar at 2x density.
const AVATAR_IMAGE_SIZE = 96;

export type ResolvedPersonImage = Readonly<{
  src: string;
  alt: string;
  width: number;
  height: number;
}>;

/**
 * Resolves person ids to their byline author fields and avatar image.
 * Shared by every feature that turns a Sanity person id back into display
 * data (Follows, the search author lookup).
 */
export async function resolvePersonsByIds(ids: readonly string[]) {
  "use cache: remote";
  cacheLife("minutes");

  if (ids.length === 0) {
    return [];
  }
  const { data } = await sanityFetch({
    query: PERSONS_BY_IDS_QUERY,
    params: { ids: [...ids] },
    perspective: "published",
    stega: false,
  });
  const byId = new Map(data.map((person) => [person._id, person]));
  return ids.flatMap((id) => {
    const person = byId.get(id);
    const author = person ? mapBylineAuthor(person) : null;
    if (!person || !author) {
      return [];
    }
    const headshot = sanityImageSourceToProps(
      person.headshot,
      { width: AVATAR_IMAGE_SIZE, height: AVATAR_IMAGE_SIZE },
      author.name,
    );
    const image: ResolvedPersonImage | undefined =
      headshot && typeof headshot.src === "string"
        ? {
            src: headshot.src,
            alt: headshot.alt,
            width: AVATAR_IMAGE_SIZE,
            height: AVATAR_IMAGE_SIZE,
          }
        : undefined;
    return [{ person, author, image }];
  });
}
