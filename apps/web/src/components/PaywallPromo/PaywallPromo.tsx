import type { ReactNode } from "react";

import type {
  FlexibleCtaPromoCta,
  FlexibleCtaPromoImageProps,
} from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";
import { FlexibleCtaPromo } from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";

export type PaywallPromoProps = Readonly<{
  freeRemaining: number;
  isSubscriber: boolean;
  image?: FlexibleCtaPromoImageProps;
  eyebrowLabel?: string;
  title: string;
  titleClassName?: string;
  description?: string;
  primaryCta: FlexibleCtaPromoCta;
  secondaryCta?: FlexibleCtaPromoCta;
  /** Rendered above the title/CTA content, inside the same card — e.g. an inline sign-in form. */
  signInForm?: ReactNode;
}>;

const COUNT_TEMPLATE_PATTERN = /\{\{\s*count\s*\}\}|\{remainingArticles\}/g;

const interpolateCount = (titleTemplate: string, freeRemaining: number) =>
  titleTemplate.replaceAll(COUNT_TEMPLATE_PATTERN, () => String(freeRemaining));

export const PaywallPromo = ({
  freeRemaining,
  isSubscriber,
  image,
  eyebrowLabel,
  title,
  titleClassName,
  description,
  primaryCta,
  secondaryCta,
  signInForm,
}: PaywallPromoProps) => {
  if (isSubscriber) {
    return null;
  }

  return (
    <FlexibleCtaPromo
      images={image ? [image] : []}
      eyebrowLabel={eyebrowLabel}
      title={interpolateCount(title, freeRemaining)}
      titleClassName={titleClassName}
      description={description}
      primaryCta={primaryCta}
      secondaryCta={secondaryCta}
      variant="paywall"
      beforeContent={signInForm}
    />
  );
};
