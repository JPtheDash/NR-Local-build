import type { ArticleRecommendation } from "@nr/recombee/recommend-articles";
import { recommendArticles } from "@nr/recombee/recommend-articles";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";
import { cacheLife } from "next/cache";
import { z } from "zod";

import type { BylineAuthor } from "@/components/ui/byline/byline";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";
import { RECOMMENDED_CARD_IMAGE_SIZE } from "@/lib/recombee/recommended-article";
import type {
  RecommendedArticle,
  RecommendedArticles,
} from "@/lib/recombee/recommended-article";

// Every author renders as a link, so the slug is required. The only synced
// entries without one are free-text customByline fallbacks (see
// @nr/recombee/map-article); those are dropped rather than making `href`
// optional for every consumer.
const bylineEntrySchema = z.object({
  id: z.string().min(1).nullable().default(null),
  name: z.string().min(1),
  slug: z.string().min(1),
});

type BylineEntry = z.infer<typeof bylineEntrySchema>;

// The bylines item property is a JSON-encoded Byline[] (see
// @nr/recombee/bylines). A malformed or slugless entry degrades to a shorter
// byline rather than dropping the card.
const parseBylines = (raw: unknown): BylineEntry[] => {
  if (typeof raw !== "string") {
    return [];
  }
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    return [];
  }
  const parsed = z.array(z.unknown()).safeParse(decoded);
  if (!parsed.success) {
    return [];
  }
  return parsed.data.flatMap((entry) => {
    const result = bylineEntrySchema.safeParse(entry);
    return result.success ? [result.data] : [];
  });
};

// An item missing any of these card fields cannot be rendered; it is dropped
// rather than failing the whole response.
const recommendedItemSchema = z.object({
  title: z.string().min(1),
  url: z.string().min(1),
  image: z.string().min(1),
  bylines: z.unknown().optional(),
});

type RecommendedItem = z.infer<typeof recommendedItemSchema>;

const toBylineAuthor = ({ id, name, slug }: BylineEntry): BylineAuthor => ({
  _id: id ?? slug,
  name,
  href: buildAuthorPath(slug) ?? undefined,
});

// Appends the recommId without assuming whether `url` is relative or absolute,
// already carries a query string, or ends in a fragment.
export const appendRecommId = (url: string, recommId: string): string => {
  const hashIndex = url.indexOf("#");
  const base = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const fragment = hashIndex === -1 ? "" : url.slice(hashIndex);
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}recommId=${encodeURIComponent(recommId)}${fragment}`;
};

const toRecommendedArticle = (
  item: RecommendedItem,
  recommId: string,
): RecommendedArticle => ({
  title: item.title,
  href: appendRecommId(item.url, recommId),
  image: {
    src: item.image,
    // The adjacent card title already names the article.
    alt: "",
    width: RECOMMENDED_CARD_IMAGE_SIZE,
    height: RECOMMENDED_CARD_IMAGE_SIZE,
  },
  authors: parseBylines(item.bylines).map(toBylineAuthor),
});

export const mapRecommendationsToArticles = (
  recommendations: readonly ArticleRecommendation[],
  recommId: string,
): RecommendedArticles =>
  recommendations.flatMap((recommendation) => {
    const parsed = recommendedItemSchema.safeParse(recommendation.values);
    return parsed.success ? [toRecommendedArticle(parsed.data, recommId)] : [];
  });

type FetchRecommendedArticlesOptions = Readonly<{
  userId: string;
  scenario: string;
  count: number;
}>;

export async function fetchRecommendedArticles({
  userId,
  scenario,
  count,
}: FetchRecommendedArticlesOptions): Promise<RecommendedArticles | null> {
  if (scenario === "" || !isRecombeeConfigured()) {
    return null;
  }
  return fetchCachedRecommendedArticles({ userId, scenario, count });
}

// Cached per (userId, scenario) in the platform's remote cache (the Data
// Cache on Vercel), capping Recombee at ~one call per user per minute.
// Lifetimes are explicit because the default profile (next.config.ts) sets a
// one-year revalidate for Sanity Live, which a partial override would inherit.
async function fetchCachedRecommendedArticles({
  userId,
  scenario,
  count,
}: FetchRecommendedArticlesOptions): Promise<RecommendedArticles | null> {
  "use cache: remote";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const { recommendations, recommId } = await recommendArticles({
    client: getRecombeeClient(),
    userId,
    count,
    scenario,
  });

  return mapRecommendationsToArticles(recommendations, recommId);
}
