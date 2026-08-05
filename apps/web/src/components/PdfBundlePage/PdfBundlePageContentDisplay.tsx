import { Card } from "@/components/Card/Card";
import { PdfBundleCheckout } from "@/components/PdfBundlePage/PdfBundleCheckout";
import type { PdfBundleArticle } from "@/lib/recombee/pdf-bundle-articles";

export type PdfBundlePageContentDisplayProps = Readonly<{
  articles: PdfBundleArticle[];
  recommId?: string;
  title: string;
  description: string;
  articleCountLabel: string;
  emptyMessage: string;
}>;

export const PdfBundlePageContentDisplay = ({
  articles,
  recommId,
  title,
  description,
  articleCountLabel,
  emptyMessage,
}: PdfBundlePageContentDisplayProps) => {
  if (articles.length === 0) {
    return (
      <main className="grid-standard gap-y-6">
        <header className="col-span-12 flex flex-col gap-2 md:col-span-8">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p>{emptyMessage}</p>
        </header>
      </main>
    );
  }

  return (
    <main className="grid-standard gap-y-6">
      <header className="col-span-12 flex flex-col gap-2 md:col-span-8">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p>{description}</p>
        <p className="text-sm">{articleCountLabel}</p>
      </header>
      <ul className="col-span-12 flex flex-col gap-4 md:col-span-8">
        {articles.map((article) => (
          <li key={article.id}>
            <Card
              authors={article.authors}
              image={article.image}
              link={{ href: article.href }}
              size="sm"
              title={article.title}
            />
          </li>
        ))}
      </ul>
      <aside className="col-span-12 md:col-span-4">
        <PdfBundleCheckout
          articleIds={articles.map((article) => article.id)}
          recommId={recommId}
        />
      </aside>
    </main>
  );
};
