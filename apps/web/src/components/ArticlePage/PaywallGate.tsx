import { PaywallBanner } from "./PaywallBanner";
import type { PaywallBannerVariant } from "./PaywallBanner";
import { PaywallFade } from "./PaywallFade";
import { PaywallIndicator } from "./PaywallIndicator";
import { articlePath } from "./article-template-data";
import type { ArticleTemplateArticle } from "./article-template-data";

type PaywallGateProps = Readonly<{
  article: ArticleTemplateArticle;
  locked: boolean;
  paywallBannerVariant?: PaywallBannerVariant;
  freeRemaining?: number;
}>;

// Renders as a full-width band directly below the entire teaser + sidebar
// grid-standard row — identical for both the Fast ("standard") and Slow
// ("immersive") article layouts, since it's a sibling of that row rather
// than nested inside either of its columns. Uses grid-standard's own
// margin-inline for the screen-edge inset (matching every other full-width
// block on the site) rather than adding a second margin on top of it.
export const PaywallGate = ({
  article,
  locked,
  paywallBannerVariant,
  freeRemaining = 0,
}: PaywallGateProps) => {
  if (!locked) {
    return null;
  }

  return (
    <section className="w-full">
      <div className="grid-standard">
        <div className="relative col-span-4 md:col-span-12">
          <PaywallFade />
          <div className="relative z-10">
            {paywallBannerVariant == null ? (
              <PaywallIndicator
                accessLevel={article.accessLevel}
                articlePath={articlePath(article)}
              />
            ) : (
              <PaywallBanner
                article={article}
                variant={paywallBannerVariant}
                freeRemaining={freeRemaining}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
