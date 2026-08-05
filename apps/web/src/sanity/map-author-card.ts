import { stegaClean } from "next-sanity";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { AuthorCardProjection } from "@nr/sanity/fragment-types";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";

import { sanityImageSourceToProps } from "@/sanity/image";
import type { ImageProps } from "@/components/Image/Image";

export type AuthorCardBase = Readonly<{
  id: string;
  name: string;
  href: string;
  bylineAuthor: BylineAuthor;
}>;

export function mapAuthorCardBase(
  person: AuthorCardProjection,
): AuthorCardBase | null {
  const slug = stegaClean(person.slug ?? "").trim();
  const name = stegaClean(person.displayNameByline ?? "").trim();
  const id = stegaClean(person._id).trim();
  const href = buildAuthorPath(slug);
  if (!name || !id || href == null) {
    return null;
  }

  const bylineAuthor: BylineAuthor = {
    _id: id,
    href,
    name,
  };

  return {
    id,
    name,
    href,
    bylineAuthor,
  };
}

export function mapAuthorCardImage(
  person: AuthorCardProjection,
  box: Readonly<{ width: number; height: number }>,
): ImageProps | undefined {
  const base = mapAuthorCardBase(person);
  if (!base) {
    return undefined;
  }

  return sanityImageSourceToProps(person.headshot, box, base.name);
}
