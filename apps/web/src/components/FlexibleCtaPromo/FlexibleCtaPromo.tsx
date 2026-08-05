"use client";

import { cva } from "class-variance-authority";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

export type FlexibleCtaPromoCta = Readonly<{
  label: string;
  href: string;
}>;

export type FlexibleCtaPromoImageProps = Omit<ImageProps, "alt">;

export type FlexibleCtaPromoVariant = "breaker" | "paywall";

export type FlexibleCtaPromoProps = Readonly<{
  images: readonly FlexibleCtaPromoImageProps[];
  eyebrowLabel?: string;
  title: string;
  description?: string;
  primaryCta: FlexibleCtaPromoCta;
  secondaryCta?: FlexibleCtaPromoCta;
  rounded?: boolean;
  variant?: FlexibleCtaPromoVariant;
  className?: string;
  titleClassName?: string;
  /** Rendered above the image/title/CTA content, inside the same card. */
  beforeContent?: ReactNode;
}>;

const imageVariants = cva("object-contain", {
  variants: {
    size: {
      default: "h-33.75 w-30.5",
      flanking: "h-47.5 w-42.75",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const promoContentVariants = cva(
  "bg-bg-promo-offer-default flex flex-col items-center gap-4",
  {
    variants: {
      variant: {
        breaker: "col-span-12 px-5 py-8 lg:gap-6 lg:py-10",
        paywall: "w-full p-10",
      },
    },
    defaultVariants: {
      variant: "breaker",
    },
  },
);

type FlexibleCtaPromoImageSize = "default" | "flanking";

type FlexibleCtaPromoImageSlotProps = Readonly<{
  image: FlexibleCtaPromoImageProps;
  size?: FlexibleCtaPromoImageSize;
  className?: string;
}>;

function FlexibleCtaPromoImage({
  image,
  size = "default",
  className,
}: FlexibleCtaPromoImageSlotProps) {
  return (
    <div className={cn("shrink-0 items-center justify-center", className)}>
      <Image
        {...image}
        alt=""
        className={cn(imageVariants({ size }), image.className)}
      />
    </div>
  );
}

type FlexibleCtaPromoActionsProps = Readonly<{
  primaryCta: FlexibleCtaPromoCta;
  secondaryCta?: FlexibleCtaPromoCta;
}>;

function FlexibleCtaPromoActions({
  primaryCta,
  secondaryCta,
}: FlexibleCtaPromoActionsProps) {
  return (
    <div className="flex w-full flex-col items-center gap-3 lg:mx-auto lg:w-71">
      <Button asChild fullWidth size="lg" variant="primary">
        <Link href={primaryCta.href}>{primaryCta.label}</Link>
      </Button>
      {secondaryCta && (
        <Button asChild size="lg" variant="tertiary">
          <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
        </Button>
      )}
    </div>
  );
}

export const FlexibleCtaPromo = ({
  images,
  eyebrowLabel,
  title,
  description,
  primaryCta,
  secondaryCta,
  rounded = true,
  variant = "breaker",
  className,
  titleClassName,
  beforeContent,
}: FlexibleCtaPromoProps) => {
  const validImages = images.filter((image) => Boolean(image?.src));
  const hasFlankingImages = validImages.length === 2;

  const content = (
    <div
      className={cn(
        promoContentVariants({ variant }),
        rounded && "rounded-lg",
        hasFlankingImages && "lg:flex-row lg:items-center lg:justify-between",
      )}
      data-testid="flexible-cta-promo"
    >
      {hasFlankingImages && (
        <FlexibleCtaPromoImage
          image={validImages[0]}
          size="flanking"
          className="hidden lg:flex"
        />
      )}
      <div
        className={cn(
          "flex w-full flex-col items-center gap-4 lg:w-159 lg:gap-6",
          !hasFlankingImages && "lg:mx-auto",
        )}
      >
        {beforeContent}
        {hasFlankingImages ? (
          <FlexibleCtaPromoImage image={validImages[0]} className="lg:hidden" />
        ) : (
          validImages.length > 0 && (
            <div className="flex shrink-0 items-center justify-center gap-4">
              {validImages.map((image) => (
                <FlexibleCtaPromoImage
                  key={typeof image.src === "string" ? image.src : undefined}
                  image={image}
                />
              ))}
            </div>
          )
        )}
        <div className="flex w-full flex-col items-center gap-2 text-center">
          {eyebrowLabel && <Eyebrow variant="darker">{eyebrowLabel}</Eyebrow>}
          <h2 className={cn("heading-xs-regular", titleClassName)}>{title}</h2>
          {description && (
            <p className="body-lg-regular text-text-base-secondary">
              {description}
            </p>
          )}
        </div>
        <FlexibleCtaPromoActions
          primaryCta={primaryCta}
          secondaryCta={secondaryCta}
        />
      </div>
      {hasFlankingImages && (
        <FlexibleCtaPromoImage
          image={validImages[1]}
          size="flanking"
          className="hidden lg:flex"
        />
      )}
    </div>
  );

  if (variant === "paywall") {
    return <section className={className}>{content}</section>;
  }

  return (
    <section className={cn("w-full", className)}>
      <div className="grid-standard">{content}</div>
    </section>
  );
};

FlexibleCtaPromo.displayName = "FlexibleCtaPromo";
