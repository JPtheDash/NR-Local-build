import { stegaClean } from "next-sanity";

import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import type {
  AuthorListCardArticle,
  AuthorListCardPodcast,
} from "@/components/AuthorListCard/AuthorListCard";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import type {
  AuthorLatestArticle,
  AuthorLatestArticles,
} from "@/sanity/author-latest-articles";
import type { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import {
  mapAuthorCardBase,
  mapAuthorCardImage,
} from "@/sanity/map-author-card";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

export type AuthorContentPackageData = Extract<
  ContentPackage,
  { _type: "authorContentPackage" }
>;

type FeaturedAuthor = NonNullable<
  AuthorContentPackageData["featuredAuthors"]
>[number];

type PodcastSeries = FeaturedAuthor["podcastSeries"];

type BuildImage = typeof sanityImageToProps;

export const authorSearchPath = "/authors";
const avatarBox = { width: 187, height: 187 } as const;
const articleThumbnailBox = { width: 80, height: 80 } as const;

const podcastHref = (slug: string) => `/podcasts/${slug}`;

function mapLatestArticle(
  article: AuthorLatestArticle,
  buildImage: BuildImage,
): AuthorListCardArticle | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const image = buildImage(article.heroImage, articleThumbnailBox);

  return {
    id: base.id,
    link: { href: base.href },
    title: base.title,
    ...(image ? { image } : {}),
  };
}

function mapPodcast(
  podcastSeries: PodcastSeries,
): AuthorListCardPodcast | undefined {
  const label = stegaClean(podcastSeries?.title ?? "").trim();
  const slug = stegaClean(podcastSeries?.slug ?? "").trim();
  if (!label || !slug) {
    return undefined;
  }

  return { label, link: { href: podcastHref(slug) } };
}

export function mapFeaturedAuthor(
  person: FeaturedAuthor,
  latestArticles: AuthorLatestArticles,
  buildImage: BuildImage,
): AuthorContentPackageAuthor | null {
  const base = mapAuthorCardBase(person);
  if (!base) {
    return null;
  }

  const podcast = mapPodcast(person.podcastSeries);

  return {
    id: base.id,
    articles: (latestArticles[base.id] ?? []).flatMap(
      (article) => mapLatestArticle(article, buildImage) ?? [],
    ),
    image: mapAuthorCardImage(person, avatarBox),
    link: { href: base.href },
    name: base.name,
    ...(podcast ? { podcast } : {}),
  };
}

/** The person ids a package's cards need articles for. */
export function featuredAuthorIds(
  authors: readonly (Readonly<{ _id: string }> | null)[] | null | undefined,
): string[] {
  const ids = (authors ?? []).flatMap((author) =>
    author ? [stegaClean(author._id).trim()] : [],
  );
  return [...new Set(ids.filter(Boolean))];
}

type AuthorContentPackageProps = Readonly<{
  authors: AuthorContentPackageAuthor[];
  featuredAuthorIndex?: number;
  label: string;
  searchPath: string;
}>;

export function dedupeAuthorsById(
  authors: AuthorContentPackageAuthor[],
): AuthorContentPackageAuthor[] {
  const seen = new Set<string>();
  return authors.filter((author) => {
    if (seen.has(author.id)) {
      return false;
    }
    seen.add(author.id);
    return true;
  });
}

function resolveFeaturedAuthorIndex(
  authors: AuthorContentPackageAuthor[],
  featuredAuthorId: string | null | undefined,
): number | undefined {
  const id = stegaClean(featuredAuthorId ?? "").trim();
  const index = authors.findIndex((author) => author.id === id);
  return index === -1 ? undefined : index;
}

export function mapAuthorContentPackage(
  contentPackage: AuthorContentPackageData,
  latestArticles: AuthorLatestArticles,
  buildImage: BuildImage,
): AuthorContentPackageProps | null {
  if (!contentPackage.sectionLabel) {
    return null;
  }

  const authors = dedupeAuthorsById(
    (contentPackage.featuredAuthors ?? []).flatMap(
      (person) => mapFeaturedAuthor(person, latestArticles, buildImage) ?? [],
    ),
  );

  if (authors.length === 0) {
    return null;
  }

  const featuredAuthorIndex = resolveFeaturedAuthorIndex(
    authors,
    contentPackage.featuredAuthorId,
  );

  return {
    authors,
    label: contentPackage.sectionLabel,
    searchPath: authorSearchPath,
    ...(featuredAuthorIndex === undefined ? {} : { featuredAuthorIndex }),
  };
}
