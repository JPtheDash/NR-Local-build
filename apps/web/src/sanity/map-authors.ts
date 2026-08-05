import { personDisplayName } from "@nr/sanity/lib/person/person-display-name";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";
import { stegaClean } from "next-sanity";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import type {
  ArticleBylineProjection,
  ArticleBylineSecondaryProjection,
  AuthorBylineProjection,
} from "@nr/sanity/fragment-types";

const cleanText = (value: string | null | undefined): string =>
  stegaClean(value ?? "").trim();

const resolveAuthorName = (
  author: AuthorBylineProjection | null | undefined,
): string =>
  personDisplayName({
    firstName: cleanText(author?.firstName),
    middleName: cleanText(author?.middleName),
    lastName: cleanText(author?.lastName),
    displayNameByline: cleanText(author?.displayNameByline),
  }).trim();

export function mapBylineAuthor(
  author: AuthorBylineProjection | null | undefined,
): (BylineAuthor & { href: string }) | null {
  const _id = cleanText(author?._id);
  const slug = cleanText(author?.slug);
  const name = resolveAuthorName(author);
  const firstName = cleanText(author?.firstName);
  const lastName = cleanText(author?.lastName);
  const href = buildAuthorPath(slug);
  if (!_id || !name || href == null) {
    return null;
  }
  return { _id, href, name, firstName, lastName };
}

export function mapAuthorList(
  authors: readonly (AuthorBylineProjection | null)[] | null | undefined,
): BylineAuthor[] {
  return (authors ?? []).flatMap((author) => {
    const mapped = mapBylineAuthor(author);
    return mapped ? [mapped] : [];
  });
}

export function mapAuthors(
  byline:
    | ArticleBylineProjection
    | ArticleBylineSecondaryProjection
    | null
    | undefined,
): BylineAuthor[] {
  return mapAuthorList(byline?.authors);
}
