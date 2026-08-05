import type { Metadata } from "next";

import { ArticlePageServer } from "@/components/ArticlePage/ArticlePageServer";
import { generateArticleMetadata } from "@/components/ArticlePage/generate-article-metadata";
import { ARTICLE_SLUG_SENTINEL } from "@/components/ArticlePage/get-article-for-route";

type Props = Readonly<{
  params: Promise<{ ents: string; podcastSeries: string; slug: string }>;
  searchParams: Promise<{ bypass_key?: string }>;
}>;

export function generateStaticParams() {
  return [
    {
      ents: ARTICLE_SLUG_SENTINEL,
      podcastSeries: ARTICLE_SLUG_SENTINEL,
      slug: ARTICLE_SLUG_SENTINEL,
    },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return generateArticleMetadata(slug);
}

export default async function GatedPodcastArticlePage({
  params,
  searchParams,
}: Props) {
  const { ents, podcastSeries, slug } = await params;
  return (
    <ArticlePageServer
      slug={slug}
      currentPath={`/podcasts/${podcastSeries}/${slug}`}
      ents={ents}
      searchParams={searchParams}
    />
  );
}
