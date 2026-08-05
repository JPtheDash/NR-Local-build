import { getT } from "next-i18next/server";

import type { InlineRecirculationCard } from "@/components/ArticlePage/article-template-data";
import { Card } from "@/components/Card/Card";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";

type ArticleInlineRecirculationProps = Readonly<{
  articles: InlineRecirculationCard[];
}>;

export const ArticleInlineRecirculation = async ({
  articles,
}: ArticleInlineRecirculationProps) => {
  if (articles.length === 0) {
    return null;
  }

  const { t } = await getT("article", { lng: "en" });

  return (
    <section data-testid="inline-recirculation" className="my-4 lg:my-8">
      <Separator data-testid="separator" orientation="horizontal" />
      <div className="space-y-4 py-10">
        <SectionHeader label={t("relatedArticlesHeading")} size="sm" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {articles.map((article) => (
            <Card
              key={article._id}
              authors={article.authors}
              image={article.image}
              link={{ href: article.href }}
              size="sm"
              title={article.title}
              variant="image"
            />
          ))}
        </div>
      </div>
      <Separator data-testid="separator" orientation="horizontal" />
    </section>
  );
};
