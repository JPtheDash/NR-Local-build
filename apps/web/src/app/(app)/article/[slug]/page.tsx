import type { Metadata } from "next";

import { ArticlePageServer } from "@/components/ArticlePage/ArticlePageServer";
import { generateArticleMetadata } from "@/components/ArticlePage/generate-article-metadata";
import { ARTICLE_SLUG_SENTINEL } from "@/components/ArticlePage/get-article-for-route";

type Props = Readonly<{
  params: Promise<{ slug: string }>;
}>;

export function generateStaticParams() {
  return [{ slug: ARTICLE_SLUG_SENTINEL }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return generateArticleMetadata(slug);
}

// Doubles as the live route for the "article" section (Next.js gives this
// literal folder priority over [section]/[slug]) and as a legacy redirect for
// old /article/[slug] links: ArticlePageServer only redirects when the
// article's actual canonical section differs from "article".
export default async function LegacyOrArticleSectionPage({ params }: Props) {
  const { slug } = await params;
  return <ArticlePageServer slug={slug} currentPath={`/article/${slug}`} />;
}
