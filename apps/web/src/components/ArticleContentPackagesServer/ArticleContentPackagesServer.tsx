import { getT } from "next-i18next/server";

import { ArticleContentPackagesSection } from "@/components/ArticleContentPackagesSection/ArticleContentPackagesSection";
import type { SlowArticleYouMayAlsoLikeServerProps } from "@/components/SlowArticleYouMayAlsoLike/SlowArticleYouMayAlsoLikeServer";
import { fetchArticleContentPackagesAction } from "@/sanity/get-article-content-packages";
import type { RequestFetchOptions } from "@/sanity/live";
import type { ArticleForContentPackages } from "@/sanity/map-article-content-packages";

export type ArticleContentPackagesServerProps = Readonly<{
  article: ArticleForContentPackages;
  fetchOptions: RequestFetchOptions;
  youMayAlsoLike?: SlowArticleYouMayAlsoLikeServerProps;
}>;

export async function ArticleContentPackagesServer({
  article,
  fetchOptions,
  youMayAlsoLike,
}: ArticleContentPackagesServerProps) {
  const { t } = await getT("article", { lng: "en" });

  // The Slow template already shows a "You may also like" recommendation
  // block in this exact spot — skip the auto-populated High Density package
  // there so the two don't stack (NR-464 follow-up).
  const headings = {
    highDensityLabel: youMayAlsoLike ? undefined : t("relatedArticlesHeading"),
    standardCardLabel: t("moreOnTheTopicHeading"),
    stickyAdLabel: t("mustReadsHeading"),
  };

  // Bound arguments are closure variables: Next.js round-trips them
  // (encrypted) to the client and back on every invocation. `article` here
  // is the full page-rendering object (bodyCopy, authors, paywall banner,
  // etc.), so narrow it to what the query actually needs before binding —
  // otherwise the whole article ships over the wire on every deferred fetch.
  const contentPackagesArticle: ArticleForContentPackages = {
    _id: article._id,
    topics: article.topics,
    tags: article.tags,
    section: article.section,
  };

  // Bound so the client wrapper only needs to call it with no arguments —
  // it defers invoking this (and therefore the query itself) until the
  // section scrolls into view.
  const contentPackagesFetcher = fetchArticleContentPackagesAction.bind(
    null,
    contentPackagesArticle,
    headings,
    fetchOptions,
  );

  return (
    <ArticleContentPackagesSection
      contentPackagesFetcher={contentPackagesFetcher}
      youMayAlsoLike={youMayAlsoLike}
    />
  );
}
