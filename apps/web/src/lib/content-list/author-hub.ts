import { stegaClean } from "next-sanity";

import type { AuthorCardProjection } from "@nr/sanity/fragment-types";
import { AUTHOR_HUB_PAGE_QUERY } from "@nr/sanity/queries";

import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import { toGroqMatchTerm } from "@/lib/content-list/list-paging";
import type { AuthorHit, AuthorListPage } from "@/lib/content-search/types";
import {
  mapAuthorCardBase,
  mapAuthorCardImage,
} from "@/sanity/map-author-card";
import { sanityFetch } from "@/sanity/live";

// 100px design size at 2x density.
const AVATAR_BOX = { width: 200, height: 200 } as const;

type AuthorHubItemProjection = AuthorCardProjection &
  Readonly<{ shortBioText?: string | null }>;

const cleanOptional = (value: string | null | undefined): string | undefined =>
  stegaClean(value ?? "").trim() || undefined;

export function mapAuthorHubItems(
  items: readonly AuthorHubItemProjection[],
): AuthorHit[] {
  return items.flatMap((person) => {
    const base = mapAuthorCardBase(person);
    if (!base) {
      return [];
    }

    const firstName = cleanOptional(person.firstName);
    const lastName = cleanOptional(person.lastName);
    const shortBio = cleanOptional(person.shortBioText);
    const imageProps = mapAuthorCardImage(person, AVATAR_BOX);
    return [
      {
        objectID: base.id,
        name: base.name,
        href: base.href,
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
        ...(shortBio ? { shortBio } : {}),
        ...(imageProps && typeof imageProps.src === "string"
          ? {
              image: {
                src: imageProps.src,
                alt: imageProps.alt,
                width: AVATAR_BOX.width,
                height: AVATAR_BOX.height,
                ...(imageProps.blurDataURL
                  ? { blurDataURL: imageProps.blurDataURL }
                  : {}),
              },
            }
          : {}),
      },
    ];
  });
}

export async function fetchAuthorHubPage({
  query,
  page,
  hitsPerPage,
}: ContentListPageOptions): Promise<AuthorListPage> {
  "use cache: remote";

  const offset = page * hitsPerPage;
  const { data } = await sanityFetch({
    query: AUTHOR_HUB_PAGE_QUERY,
    params: {
      q: toGroqMatchTerm(query),
      offset,
      end: offset + hitsPerPage,
    },
    perspective: "published",
    stega: false,
  });

  const hits = mapAuthorHubItems(data.items);
  return {
    hits,
    page,
    nbPages: Math.max(1, Math.ceil(data.total / hitsPerPage)),
    nbHits: data.total,
    hitsPerPage,
  };
}
