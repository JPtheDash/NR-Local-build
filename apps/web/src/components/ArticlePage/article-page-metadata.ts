import { personDisplayName } from "@nr/sanity/lib/person/person-display-name";
import type { Metadata } from "next";

import { buildArticleUrl } from "@/lib/articles/article-url";

import type { ArticleForRoute } from "./get-article-for-route";

type ArticleSeoFields = Readonly<{
  title: string | undefined;
  description: string | undefined;
  imageUrl: string | undefined;
  keywords: string[];
  authors: string[];
  url: string;
  section: string | undefined;
  publishedTime: string | undefined;
}>;

const resolveArticleImageUrl = (article: ArticleForRoute): string | undefined =>
  article.seoMetadata?.ogImageUrl || article.heroImageUrl || undefined;

const resolveArticleKeywords = (article: ArticleForRoute): string[] =>
  (article.tags ?? []).flatMap((tag) => (tag?.value ? [tag.value] : []));

const resolveArticleByline = (article: ArticleForRoute): string[] => {
  const authorNames = (article.authors ?? [])
    .map((author) => personDisplayName(author))
    .filter((name) => name.length > 0);
  if (authorNames.length > 0) {
    return authorNames;
  }
  return article.customByline ? [article.customByline] : [];
};

const resolveArticleSeoFields = (
  article: ArticleForRoute,
  url: string,
): ArticleSeoFields => ({
  title: article.seoMetadata?.title || article.title || undefined,
  description:
    article.seoMetadata?.description || article.summaryDek || undefined,
  imageUrl: resolveArticleImageUrl(article),
  keywords: resolveArticleKeywords(article),
  authors: resolveArticleByline(article),
  url,
  section: article.section?.title ?? undefined,
  publishedTime: article.publicationDate ?? undefined,
});

const buildOpenGraphMetadata = (
  fields: ArticleSeoFields,
): NonNullable<Metadata["openGraph"]> => ({
  title: fields.title,
  description: fields.description,
  url: fields.url,
  siteName: "National Review",
  type: "article",
  publishedTime: fields.publishedTime,
  authors: fields.authors.length > 0 ? fields.authors : undefined,
  section: fields.section,
  tags: fields.keywords.length > 0 ? fields.keywords : undefined,
  images: fields.imageUrl ? [fields.imageUrl] : undefined,
});

const buildTwitterMetadata = (
  fields: Pick<ArticleSeoFields, "title" | "description" | "imageUrl">,
): NonNullable<Metadata["twitter"]> => ({
  card: "summary_large_image",
  title: fields.title,
  description: fields.description,
  images: fields.imageUrl ? [fields.imageUrl] : undefined,
});

// Viafoura requires the og:url metadata, and Viafoura includes the "vf:domain" tag on their demo site. https://documentation.viafoura.com/docs/getting-started-setup
export const buildArticlePageMetadata = (
  article: ArticleForRoute,
  siteUrl: URL,
): Metadata => {
  const url = buildArticleUrl(siteUrl.href, {
    articleType: article.articleType,
    slug: article.slug ?? "",
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });

  if (url == null) {
    return {};
  }

  const fields = resolveArticleSeoFields(article, url);

  return {
    title: fields.title,
    description: fields.description,
    keywords: fields.keywords.length > 0 ? fields.keywords : undefined,
    authors:
      fields.authors.length > 0
        ? fields.authors.map((name) => ({ name }))
        : undefined,
    alternates: { canonical: url },
    robots: article.seoMetadata?.noIndex ? { index: false } : undefined,
    openGraph: buildOpenGraphMetadata(fields),
    twitter: buildTwitterMetadata(fields),
    other: { "vf:domain": siteUrl.host },
  };
};
