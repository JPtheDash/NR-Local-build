import { getT } from "next-i18next/server";

import { Card } from "@/components/Card/Card";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { cn } from "@/lib/cn";
import type { RecommendedArticles } from "@/lib/recombee/recommended-article";

const HEADING_ID = "article-recommendations-heading";
const SKELETON_CARD_KEYS = ["one", "two", "three", "four"] as const;

type ArticleRecommendationsRailProps = Readonly<{
  articles?: RecommendedArticles;
  loading?: boolean;
  className?: string;
}>;

const RailCardSkeleton = () => (
  <div
    className="flex w-full gap-4"
    data-testid="article-recommendations-rail-skeleton"
  >
    <Skeleton className="size-20 shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  </div>
);

export const ArticleRecommendationsRail = async ({
  articles,
  loading = false,
  className,
}: ArticleRecommendationsRailProps) => {
  if (!loading && (articles == null || articles.length === 0)) {
    return null;
  }

  const { t } = await getT("article", { lng: "en" });

  return (
    <section
      aria-busy={loading || undefined}
      aria-labelledby={HEADING_ID}
      className={cn("flex w-full min-w-0 flex-col gap-6", className)}
      data-testid="article-recommendations-rail"
    >
      <SectionHeader
        headingId={HEADING_ID}
        label={t("youMayAlsoLikeHeading")}
        size="md"
      />
      <ul className="flex w-full list-none flex-col gap-6 p-0">
        {loading
          ? SKELETON_CARD_KEYS.map((key) => (
              <li key={key}>
                <RailCardSkeleton />
              </li>
            ))
          : articles?.map((article, index) => (
              <li
                className="flex flex-col gap-6"
                key={
                  typeof article.href === "string"
                    ? article.href
                    : article.title
                }
              >
                {index > 0 && <Separator orientation="horizontal" />}
                <Card
                  authors={article.authors}
                  image={{
                    ...article.image,
                    className: cn("rounded-sm", article.image.className),
                  }}
                  link={{ href: article.href }}
                  size="xs"
                  title={article.title}
                />
              </li>
            ))}
      </ul>
    </section>
  );
};

ArticleRecommendationsRail.displayName = "ArticleRecommendationsRail";
