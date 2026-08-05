import { getT } from "next-i18next/server";

import type { FlexibleCtaPromoCta } from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";
import type { PaywallPromoProps } from "@/components/PaywallPromo/PaywallPromo";
import { buildPaywallCtaHref } from "@/lib/paywall/build-paywall-cta-href";
import { urlFor } from "@/sanity/image";

const PAYWALL_IMAGE_WIDTH = 122;
const PAYWALL_IMAGE_HEIGHT = 135;
const FALLBACK_SUBSCRIBE_URL = "/subscribe";

export type PaywallBannerVariantData = Readonly<{
  overline?: string | null;
  title?: string | null;
  description?: string | null;
  visualAssets?:
    | ({
        alt?: string | null;
        asset?: Parameters<typeof urlFor>[0] | null;
        crop?: unknown;
        hotspot?: unknown;
      } | null)[]
    | null;
}>;

function mapImage(
  variant: PaywallBannerVariantData,
): PaywallPromoProps["image"] | null {
  const asset = variant.visualAssets?.find((item) => item?.asset)?.asset;
  if (asset == null) {
    return null;
  }

  return {
    src: urlFor(asset)
      .width(PAYWALL_IMAGE_WIDTH)
      .height(PAYWALL_IMAGE_HEIGHT)
      .fit("max")
      .url(),
    width: PAYWALL_IMAGE_WIDTH,
    height: PAYWALL_IMAGE_HEIGHT,
  };
}

function buildCtas(
  paywallVariant: "zeroArticlesLeft" | "createAccount",
  subscriptionLandingPageUrl: string,
  articlePath: string | null,
  labels: Readonly<{
    becomeMember: string;
    seeOffers: string;
  }>,
): Readonly<{
  primaryCta: FlexibleCtaPromoCta;
  secondaryCta?: FlexibleCtaPromoCta;
}> {
  if (paywallVariant === "createAccount") {
    return {
      primaryCta: {
        label: labels.seeOffers,
        href: buildPaywallCtaHref(subscriptionLandingPageUrl, articlePath),
      },
    };
  }

  return {
    primaryCta: {
      label: labels.becomeMember,
      href: buildPaywallCtaHref(subscriptionLandingPageUrl, articlePath),
    },
  };
}

/**
 * For the createAccount variant, the CMS title becomes the inline sign-in
 * form's heading, and the promo heading below it is the fixed "Unlock
 * unlimited access" copy with no description — mirroring how CTAs are fixed
 * per variant rather than authored in the CMS.
 */
function resolveDisplayContent(
  paywallVariant: "zeroArticlesLeft" | "createAccount",
  title: string,
  description: string | undefined,
  unlockAccessHeading: string,
): Readonly<{
  title: string;
  titleClassName?: string;
  description?: string;
  signInFormHeading?: string;
}> {
  if (paywallVariant === "createAccount") {
    return { title: unlockAccessHeading, signInFormHeading: title };
  }

  const zeroArticlesLeftContent = {
    title,
    titleClassName: "heading-md-regular lg:heading-lg-regular",
  };

  return description
    ? { ...zeroArticlesLeftContent, description }
    : zeroArticlesLeftContent;
}

export type PaywallBannerMappedProps = Omit<
  PaywallPromoProps,
  "isSubscriber" | "signInForm"
> &
  Readonly<{ signInFormHeading?: string }>;

/**
 * Maps a CMS paywall banner variant into PaywallPromo props. CTAs are fixed
 * per variant rather than authored in the CMS — only the subscription
 * landing page URL is configurable.
 */
export async function mapPaywallBannerVariant(
  variant: PaywallBannerVariantData | null | undefined,
  options: Readonly<{
    paywallVariant: "zeroArticlesLeft" | "createAccount";
    freeRemaining: number;
    subscriptionLandingPageUrl?: string | null;
    articlePath: string | null;
  }>,
): Promise<PaywallBannerMappedProps | null> {
  if (variant == null) {
    return null;
  }

  const title = variant.title?.trim();
  if (!title) {
    return null;
  }

  // The createAccount variant never shows an image — its card is the inline
  // sign-in form plus the fixed "Unlock unlimited access" CTA.
  const isCreateAccount = options.paywallVariant === "createAccount";
  const image = isCreateAccount ? null : mapImage(variant);

  const subscriptionLandingPageUrl =
    options.subscriptionLandingPageUrl?.trim() || FALLBACK_SUBSCRIBE_URL;

  const { t } = await getT("paywall", { lng: "en" });
  const ctas = buildCtas(
    options.paywallVariant,
    subscriptionLandingPageUrl,
    options.articlePath,
    {
      becomeMember: t("bannerBecomeMemberCta"),
      seeOffers: t("bannerSeeOffersCta"),
    },
  );

  const displayContent = resolveDisplayContent(
    options.paywallVariant,
    title,
    variant.description?.trim(),
    t("unlockAccessHeading"),
  );

  const eyebrowLabel = variant.overline?.trim();

  return {
    freeRemaining: options.freeRemaining,
    ...(image ? { image } : {}),
    ...displayContent,
    ...ctas,
    ...(eyebrowLabel ? { eyebrowLabel } : {}),
  };
}
