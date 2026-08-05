import { cva } from "class-variance-authority";
import Link from "next/link";

import { Button } from "@/components/Button/Button";
import { cn } from "@/lib/cn";

export type AccountPromoBannerBackground = "information" | "promo";

export type AccountPromoBannerCta = Readonly<{
  label: string;
  href: string;
}>;

export type AccountPromoBannerProps = Readonly<{
  headline: string;
  subtitle: string;
  cta: AccountPromoBannerCta;
  background?: AccountPromoBannerBackground;
  className?: string;
}>;

const accountPromoBannerBackgroundVariants = cva("w-full rounded-sm", {
  variants: {
    background: {
      information: "bg-bg-base-information",
      promo: "bg-bg-promo-offer-default",
    },
  },
  defaultVariants: {
    background: "information",
  },
});

export const AccountPromoBanner = ({
  headline,
  subtitle,
  cta,
  background = "information",
  className,
}: AccountPromoBannerProps) => (
  <aside
    className={cn(
      accountPromoBannerBackgroundVariants({ background }),
      "flex flex-col items-start gap-6 p-5",
      "md:flex-row md:items-center md:gap-9 md:p-6",
      className,
    )}
    data-testid="account-promo-banner"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <p className="heading-xs-medium">{headline}</p>
      <p className="body-xs-regular text-text-base-secondary">{subtitle}</p>
    </div>
    <Button
      asChild
      className="h-11 shrink-0 gap-2 px-3 py-2"
      size="md"
      variant="primary"
    >
      <Link href={cta.href}>{cta.label}</Link>
    </Button>
  </aside>
);

AccountPromoBanner.displayName = "AccountPromoBanner";
