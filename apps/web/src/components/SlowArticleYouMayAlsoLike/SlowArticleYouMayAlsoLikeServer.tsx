import { getT } from "next-i18next/server";
import { Suspense } from "react";

import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import type {
  SlowArticleYouMayAlsoLikeFlag,
  SlowArticleYouMayAlsoLikeScenarios,
} from "@/lib/recombee/slow-article-you-may-also-like";
import {
  getSlowArticleYouMayAlsoLikeScenarios,
  resolveSlowArticleYouMayAlsoLike,
} from "@/lib/recombee/slow-article-you-may-also-like";

export type SlowArticleYouMayAlsoLikeServerProps = Readonly<{
  flag: SlowArticleYouMayAlsoLikeFlag;
  articleId: string;
}>;

type SlowArticleYouMayAlsoLikeServerInnerProps = Readonly<{
  scenarios: SlowArticleYouMayAlsoLikeScenarios;
  articleId: string;
}>;

async function SlowArticleYouMayAlsoLikeServerInner({
  scenarios,
  articleId,
}: SlowArticleYouMayAlsoLikeServerInnerProps) {
  const { t } = await getT("article", { lng: "en" });
  const contentPackage = await resolveSlowArticleYouMayAlsoLike({
    scenarios,
    articleId,
    label: t("youMayAlsoLikeHeading"),
  });
  if (contentPackage == null) {
    return null;
  }
  return <HighDensityContentPackage {...contentPackage} />;
}

export function SlowArticleYouMayAlsoLikeServer({
  flag,
  articleId,
}: SlowArticleYouMayAlsoLikeServerProps) {
  const scenarios = getSlowArticleYouMayAlsoLikeScenarios(flag);
  if (scenarios == null) {
    return null;
  }
  return (
    <Suspense fallback={null}>
      <SlowArticleYouMayAlsoLikeServerInner
        scenarios={scenarios}
        articleId={articleId}
      />
    </Suspense>
  );
}
