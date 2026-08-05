import type { Metadata } from "next";

import { ArticlePageServer } from "@/components/ArticlePage/ArticlePageServer";
import { generateArticleMetadata } from "@/components/ArticlePage/generate-article-metadata";
import { ARTICLE_SLUG_SENTINEL } from "@/components/ArticlePage/get-article-for-route";

type Props = Readonly<{
  params: Promise<{ section: string; slug: string }>;
}>;

export function generateStaticParams() {
  return [{ section: ARTICLE_SLUG_SENTINEL, slug: ARTICLE_SLUG_SENTINEL }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return generateArticleMetadata(slug);
}

export default async function SectionArticlePage({ params }: Props) {
  const { section, slug } = await params;
  return <ArticlePageServer slug={slug} currentPath={`/${section}/${slug}`} />;
}
