import type { ComponentProps } from "react";

import { Button } from "@/components/Button/Button";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import {
  subscriptionCtaCopyClassName,
  subscriptionCtaImageFrameVariants,
  subscriptionCtaLayoutVariants,
} from "@/components/SubscriptionCtaBlock/subscription-cta-block-variants";
import type { SubscriptionCtaBlockSize } from "@/components/SubscriptionCtaBlock/subscription-cta-block-variants";
import { cn } from "@/lib/cn";
import Link from "next/link";

export type SubscriptionCtaBlockCta = Readonly<{
  label: string;
  href: string;
}>;

export type SubscriptionCtaBlockImageProps = Omit<ImageProps, "alt">;

export type SubscriptionCtaBlockProps = Readonly<
  Omit<ComponentProps<"aside">, "children"> & {
    cta: SubscriptionCtaBlockCta;
    image: SubscriptionCtaBlockImageProps;
    size?: SubscriptionCtaBlockSize;
    text: string;
  }
>;

type SubscriptionCtaImageFrameProps = Readonly<{
  image: SubscriptionCtaBlockImageProps;
  size: SubscriptionCtaBlockSize;
}>;

function SubscriptionCtaImageFrame({
  image,
  size,
}: SubscriptionCtaImageFrameProps) {
  return (
    <div className={subscriptionCtaImageFrameVariants({ size })}>
      <Image
        {...image}
        alt=""
        className={cn("h-auto w-full", image.className)}
      />
    </div>
  );
}

type SubscriptionCtaButtonProps = Readonly<{
  cta: SubscriptionCtaBlockCta;
}>;

function SubscriptionCtaButton({ cta }: SubscriptionCtaButtonProps) {
  return (
    <Button asChild fullWidth size="lg" variant="primary">
      <Link href={cta.href}>{cta.label}</Link>
    </Button>
  );
}

type SubscriptionCtaBlockLayoutProps = Readonly<{
  cta: SubscriptionCtaBlockCta;
  image: SubscriptionCtaBlockImageProps;
  size: SubscriptionCtaBlockSize;
  text: string;
}>;

const exhaustSubscriptionCtaSize = (size: never): never => {
  throw new Error(`Unhandled subscription CTA size: ${JSON.stringify(size)}`);
};

function SubscriptionCtaBlockLayout({
  cta,
  image,
  size,
  text,
}: SubscriptionCtaBlockLayoutProps) {
  switch (size) {
    case "medium":
      return (
        <div className={subscriptionCtaLayoutVariants({ size })}>
          <SubscriptionCtaImageFrame image={image} size={size} />
          <p className={cn(subscriptionCtaCopyClassName, "text-center")}>
            {text}
          </p>
          <SubscriptionCtaButton cta={cta} />
        </div>
      );
    case "small":
      return (
        <div className={subscriptionCtaLayoutVariants({ size })}>
          <SubscriptionCtaImageFrame image={image} size={size} />
          <div className="flex min-w-0 flex-1 flex-col gap-4 pt-4">
            <p className={subscriptionCtaCopyClassName}>{text}</p>
            <SubscriptionCtaButton cta={cta} />
          </div>
        </div>
      );
    default:
      return exhaustSubscriptionCtaSize(size);
  }
}

export const SubscriptionCtaBlock = ({
  cta,
  image,
  size = "medium",
  text,
  className,
  ...rest
}: SubscriptionCtaBlockProps) => (
  <aside
    aria-label="Subscription offer"
    className={cn("w-full min-w-0", className)}
    data-size={size}
    data-testid="subscription-cta-block"
    {...rest}
  >
    <SubscriptionCtaBlockLayout
      cta={cta}
      image={image}
      size={size}
      text={text}
    />
  </aside>
);

SubscriptionCtaBlock.displayName = "SubscriptionCtaBlock";
