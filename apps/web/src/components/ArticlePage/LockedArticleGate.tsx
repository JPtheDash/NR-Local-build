import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";

import { ArticlePageContent } from "./ArticlePageContent";
import type { ArticleForRoute } from "./get-article-for-route";
import { resolveLockedArticleAccess } from "./resolve-locked-article-access";

export type ArticlePageSearchParams = Promise<{ bypass_key?: string }>;

type LockedArticleGateProps = Readonly<{
  article: ArticleForRoute;
  fetchOptions: RequestFetchOptions;
  globalSettings: GLOBAL_SETTINGS_QUERY_RESULT;
  searchParams: ArticlePageSearchParams | undefined;
}>;

// Only rendered once the entitlement-only decision has already determined
// "locked" — so this is the sole place that reads the dynamic `bypass_key`
// search param and runs metered unlock, keeping the common (entitled)
// unlocked case fully cacheable.
export async function LockedArticleGate({
  article,
  fetchOptions,
  globalSettings,
  searchParams,
}: LockedArticleGateProps) {
  const resolvedSearchParams = await searchParams;
  const access = await resolveLockedArticleAccess({
    articleId: article._id,
    requiredEntitlementCode: article.accessLevel?.entitlementCode,
    bypassKey: resolvedSearchParams?.bypass_key,
  });

  if (!access.locked) {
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
    <ArticlePageContent
      article={article}
      fetchOptions={fetchOptions}
      globalSettings={globalSettings}
      locked
      paywallBannerVariant={access.bannerVariant}
      freeRemaining={access.freeRemaining}
    />
  );
}
