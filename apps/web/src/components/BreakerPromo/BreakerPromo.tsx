import type {
  FlexibleCtaPromoCta,
  FlexibleCtaPromoImageProps,
} from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";
import { FlexibleCtaPromo } from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";

export type BreakerPromoCta = FlexibleCtaPromoCta;

export type BreakerPromoProps = Readonly<{
  images: readonly FlexibleCtaPromoImageProps[];
  eyebrowLabel?: string;
  title: string;
  description?: string;
  primaryCta: BreakerPromoCta;
  secondaryCta?: BreakerPromoCta;
  className?: string;
}>;

export const BreakerPromo = ({
  images,
  eyebrowLabel,
  title,
  description,
  primaryCta,
  secondaryCta,
  className,
}: BreakerPromoProps) => (
  <FlexibleCtaPromo
    images={images}
    eyebrowLabel={eyebrowLabel}
    title={title}
    description={description}
    primaryCta={primaryCta}
    secondaryCta={secondaryCta}
    rounded={false}
    className={className}
  />
);

BreakerPromo.displayName = "BreakerPromo";
