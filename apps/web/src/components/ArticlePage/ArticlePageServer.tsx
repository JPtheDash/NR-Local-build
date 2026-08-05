import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";
import { initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getGlobalSettings } from "@/sanity/get-global-settings";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";
import i18nConfig from "@/lib/i18n/config";

import { ArticlePageContent } from "./ArticlePageContent";
import type { ArticlePageSearchParams } from "./LockedArticleGate";
import { LockedArticleGate } from "./LockedArticleGate";
import {
  ARTICLE_SLUG_SENTINEL,
  getArticleForRoute,
} from "./get-article-for-route";
import { isArticleLocked } from "./is-article-locked";

initServerI18next(i18nConfig);

export type ArticlePageServerProps = Readonly<{
  slug: string;
  currentPath: string;
  // The visitor's normalized entitlement-code set from the paywall proxy's
  // /paywall/[ents]/... rewrite (e.g. "dca"), joined with "-". Omitted by
  // the public article routes, which are never hit directly once the proxy's
  // rewrite is live — an absent value is treated the same as no entitlements
  // at all, so those routes stay locked-by-default for any gated article.
  ents?: string;
  // Only passed by the /paywall/[ents]/... route tree, so a gift/share
  // ?bypass_key= can override a locked decision. Reading this is deferred to
  // the locked branch (see LockedArticleGate) so the common unlocked case
  // stays fully cacheable.
  searchParams?: ArticlePageSearchParams;
}>;

export async function ArticlePageServer({
  slug,
  currentPath,
  ents,
  searchParams,
}: ArticlePageServerProps) {
  const { isEnabled: isDraftMode } = await draftMode();
  if (isDraftMode) {
    return (
      <Suspense fallback={null}>
        <DraftArticle
          slug={slug}
          currentPath={currentPath}
          ents={ents}
          searchParams={searchParams}
        />
      </Suspense>
    );
  }
  return (
    <PublishedArticle
      slug={slug}
      currentPath={currentPath}
      ents={ents}
      searchParams={searchParams}
    />
  );
}

function PublishedArticle({
  slug,
  currentPath,
  ents,
  searchParams,
}: ArticlePageServerProps) {
  return (
    <CachedArticle
      slug={slug}
      currentPath={currentPath}
      ents={ents}
      searchParams={searchParams}
      perspective="published"
      stega={false}
    />
  );
}

async function DraftArticle({
  slug,
  currentPath,
  ents,
  searchParams,
}: ArticlePageServerProps) {
  const { perspective, stega } = await getRequestFetchOptions();
  return (
    <CachedArticle
      slug={slug}
      currentPath={currentPath}
      ents={ents}
      searchParams={searchParams}
      perspective={perspective}
      stega={stega}
    />
  );
}

async function CachedArticle({
  slug,
  currentPath,
  ents,
  searchParams,
  perspective,
  stega,
}: ArticlePageServerProps & RequestFetchOptions) {
  if (slug === ARTICLE_SLUG_SENTINEL) {
    redirect("/");
  }

  const [article, globalSettings] = await Promise.all([
    getArticleForRoute(slug, perspective, stega),
    getGlobalSettings({ perspective, stega }),
  ]);

  if (!article) {
    notFound();
  }

  const canonicalPath = buildArticlePath({
    articleType: article.articleType,
    slug: article.slug ?? slug,
    sectionSlug: article.section?.slug,
    podcastSeriesSlug: article.podcastSeries?.slug,
  });

  if (canonicalPath && canonicalPath !== currentPath) {
    redirect(canonicalPath);
  }

  const fetchOptions: RequestFetchOptions = { perspective, stega };

  if (!isArticleLocked(article.accessLevel, ents)) {
    return (
      <ArticlePageContent
        article={article}
        fetchOptions={fetchOptions}
        globalSettings={globalSettings}
        locked={false}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <ArticlePageContent
          article={article}
          fetchOptions={fetchOptions}
          globalSettings={globalSettings}
          locked
        />
      }
    >
      <LockedArticleGate
        article={article}
        fetchOptions={fetchOptions}
        globalSettings={globalSettings}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
