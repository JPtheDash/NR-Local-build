import { PaywallPromo } from "@/components/PaywallPromo/PaywallPromo";
import type { PaywallBannerVariantData } from "@/sanity/map-paywall-banner";
import { mapPaywallBannerVariant } from "@/sanity/map-paywall-banner";

import { PaywallCreateAccountForm } from "./PaywallCreateAccountForm";
import { PaywallIndicator } from "./PaywallIndicator";
import { articlePath } from "./article-template-data";
import type { ArticleTemplateArticle } from "./article-template-data";

export type PaywallBannerVariant = "zeroArticlesLeft" | "createAccount";

type PaywallBannerProps = Readonly<{
  article: ArticleTemplateArticle;
  variant: PaywallBannerVariant;
  freeRemaining: number;
}>;

type AccessLevelPaywallFields = Readonly<{
  subscriptionLandingPageUrl?: string | null;
  paywallBanner?: {
    zeroArticlesLeft?: PaywallBannerVariantData | null;
    createAccount?: PaywallBannerVariantData | null;
  } | null;
}>;

function readAccessLevelPaywallFields(
  accessLevel: ArticleTemplateArticle["accessLevel"],
): AccessLevelPaywallFields | null {
  if (accessLevel == null) {
    return null;
  }

  return accessLevel;
}

export async function PaywallBanner({
  article,
  variant,
  freeRemaining,
}: PaywallBannerProps) {
  const accessLevel = readAccessLevelPaywallFields(article.accessLevel);
  const bannerDoc = accessLevel?.paywallBanner;
  const bannerVariant =
    variant === "zeroArticlesLeft"
      ? bannerDoc?.zeroArticlesLeft
      : bannerDoc?.createAccount;

  const mapped = await mapPaywallBannerVariant(bannerVariant, {
    paywallVariant: variant,
    freeRemaining,
    subscriptionLandingPageUrl: accessLevel?.subscriptionLandingPageUrl,
    articlePath: articlePath(article),
  });

  if (mapped == null) {
    return (
      <PaywallIndicator
        accessLevel={article.accessLevel}
        articlePath={articlePath(article)}
      />
    );
  }

  const { signInFormHeading, ...promoProps } = mapped;
  const signInForm =
    variant === "createAccount" && signInFormHeading ? (
      <PaywallCreateAccountForm headingText={signInFormHeading} />
    ) : undefined;

  return (
    <PaywallPromo
      {...promoProps}
      isSubscriber={false}
      signInForm={signInForm}
    />
  );
}
