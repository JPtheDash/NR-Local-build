import { stegaClean } from "next-sanity";

import type { AuthorSocialQuote } from "@/components/AuthorSocialQuotesPackage/AuthorSocialQuotesPackage";
import type { AuthorBioContentPackage } from "@/components/AuthorBioPage/author-bio-page-types";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { sanityImageToProps } from "@/sanity/image";

type QuotesPackage = Extract<
  AuthorBioContentPackage,
  { _type: "authorSocialQuotesContentPackage" }
>;

type QuoteData = NonNullable<QuotesPackage["quotes"]>[number];

const quoteImageBox = { width: 160, height: 160 } as const;

function mapQuote(
  data: QuoteData,
  fallbackAttribution: string,
): AuthorSocialQuote | null {
  const quote = stegaClean(data.quote ?? "").trim();
  const article = data.article ? mapArticleCardBase(data.article) : null;
  if (!quote || !article) {
    return null;
  }

  const quoteAuthor =
    stegaClean(data.attribution ?? "").trim() || fallbackAttribution;

  return {
    id: data._key,
    quote,
    quoteAuthor,
    articleTitle: article.title,
    articleAuthors: article.authors,
    image: sanityImageToProps(data.article?.heroImage, quoteImageBox),
    link: { href: article.href },
  };
}

export function mapAuthorSocialQuotesPackage(
  contentPackage: Pick<QuotesPackage, "quotes">,
  fallbackAttribution: string,
): AuthorSocialQuote[] {
  return (contentPackage.quotes ?? []).flatMap(
    (quote) => mapQuote(quote, fallbackAttribution) ?? [],
  );
}
