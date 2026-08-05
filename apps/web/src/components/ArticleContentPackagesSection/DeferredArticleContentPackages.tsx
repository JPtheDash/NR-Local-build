"use client";

import { Suspense, useState } from "react";
import { useIntersectionObserver } from "usehooks-ts";

import { ArticleContentPackagesResolved } from "@/components/ArticleContentPackagesSection/ArticleContentPackagesResolved";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { cn } from "@/lib/cn";
import type { ArticleContentPackagesData } from "@/sanity/map-article-content-packages";

export type DeferredArticleContentPackagesProps = Readonly<{
  fetcher: () => Promise<ArticleContentPackagesData>;
}>;

const skeletonClassName = cn("col-span-4 h-96 w-full md:col-span-12");

export const DeferredArticleContentPackages = ({
  fetcher,
}: DeferredArticleContentPackagesProps) => {
  const [promise, setPromise] =
    useState<Promise<ArticleContentPackagesData> | null>(null);

  // onChange fires once, from the observer's own callback, the moment the
  // placeholder scrolls near the viewport — that's the moment the server
  // query actually runs, not just when it's rendered. Call fetcher() here,
  // not inside the setState updater below — React can invoke a functional
  // updater during a later render pass, which would fire the underlying
  // Server Action mid-render instead of from this event callback.
  const { ref } = useIntersectionObserver({
    rootMargin: "200px",
    freezeOnceVisible: true,
    onChange: (isIntersecting) => {
      if (isIntersecting && !promise) {
        setPromise(fetcher());
      }
    },
  });

  if (!promise) {
    return <Skeleton ref={ref} className={skeletonClassName} />;
  }

  return (
    <Suspense fallback={<Skeleton className={skeletonClassName} />}>
      <ArticleContentPackagesResolved promise={promise} />
    </Suspense>
  );
};

DeferredArticleContentPackages.displayName = "DeferredArticleContentPackages";
