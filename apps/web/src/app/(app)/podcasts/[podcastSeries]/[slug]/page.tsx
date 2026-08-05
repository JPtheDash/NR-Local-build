import type { Metadata } from "next";

import { ArticlePageServer } from "@/components/ArticlePage/ArticlePageServer";
import { generateArticleMetadata } from "@/components/ArticlePage/generate-article-metadata";
import { ARTICLE_SLUG_SENTINEL } from "@/components/ArticlePage/get-article-for-route";

type Props = Readonly<{
  params: Promise<{ podcastSeries: string; slug: string }>;
}>;

export function generateStaticParams() {
  return [
    { podcastSeries: ARTICLE_SLUG_SENTINEL, slug: ARTICLE_SLUG_SENTINEL },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return generateArticleMetadata(slug);
}

export default async function PodcastArticlePage({ params }: Props) {
  const { podcastSeries, slug } = await params;
  return (
    <ArticlePageServer
      slug={slug}
      currentPath={`/podcasts/${podcastSeries}/${slug}`}
    />
  );
}
