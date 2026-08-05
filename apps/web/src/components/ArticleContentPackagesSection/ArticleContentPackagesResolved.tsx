"use client";

import { use } from "react";

import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import { StickyAdContentPackage } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import { TopicListContentPackage } from "@/components/TopicListContentPackage/TopicListContentPackage";
import type { ArticleContentPackagesData } from "@/sanity/map-article-content-packages";

export type ArticleContentPackagesResolvedProps = Readonly<{
  promise: Promise<ArticleContentPackagesData>;
}>;

export const ArticleContentPackagesResolved = ({
  promise,
}: ArticleContentPackagesResolvedProps) => {
  const { highDensity, standardCard, stickyAd, topicList } = use(promise);

  return (
    <>
      {highDensity && <HighDensityContentPackage {...highDensity} />}
      {standardCard && <StandardCardPackage {...standardCard} />}
      {stickyAd && <StickyAdContentPackage {...stickyAd} />}
      {topicList && <TopicListContentPackage {...topicList} />}
    </>
  );
};

ArticleContentPackagesResolved.displayName = "ArticleContentPackagesResolved";
