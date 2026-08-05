import { Separator } from "@/components/ui/separator/separator";
import type { ArticleLayoutVariant } from "@/lib/articles/article-layout-variant";

export type PullQuoteArticleType = ArticleLayoutVariant;

type PullQuoteDisplayProps = Readonly<{
  quote: string;
  attribution?: string;
  subCopy?: string;
  articleType?: PullQuoteArticleType;
}>;

export const PullQuoteDisplay = ({
  quote,
  attribution,
  subCopy,
  articleType = "standard",
}: PullQuoteDisplayProps) => {
  if (!quote.trim()) {
    return null;
  }

  const hasAttribution = Boolean(attribution?.trim());
  const isImmersive = articleType === "immersive";

  if (!isImmersive) {
    return (
      <div className="flex w-full flex-col items-start gap-10">
        <Separator />
        <blockquote className="flex w-full flex-col items-start gap-4 text-left">
          <p className="quote-md-regular text-text-base-information">{quote}</p>
          {hasAttribution || subCopy ? (
            <div className="flex w-full flex-col items-start gap-1">
              {hasAttribution ? (
                <cite className="body-md-medium not-italic">{attribution}</cite>
              ) : null}
              {subCopy ? (
                <p className="body-xs-regular-italic">{subCopy}</p>
              ) : null}
            </div>
          ) : null}
        </blockquote>
        <Separator />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <Separator className="lg:article-body-breakout-page" />
      <blockquote className="lg:article-body-breakout flex w-full flex-col items-center gap-4 text-center">
        <p className="quote-md-regular text-text-base-information">{quote}</p>
        {hasAttribution || subCopy ? (
          <div className="flex w-full flex-col items-center gap-1">
            {hasAttribution ? (
              <cite className="body-md-medium not-italic">{attribution}</cite>
            ) : null}
            {subCopy ? (
              <p className="body-xs-regular-italic">{subCopy}</p>
            ) : null}
          </div>
        ) : null}
      </blockquote>
      <Separator className="lg:article-body-breakout-page" />
    </div>
  );
};
