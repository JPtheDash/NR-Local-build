import Link from "next/link";

import { Button } from "@/components/Button/Button";
import { buttonVariants } from "@/components/Button/button-variants";
import type { CtaLink } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { usesNavigationPromotionalPrimaryButton } from "@/components/GlobalNavigation/global-navigation-utils";
import { cn } from "@/lib/cn";

type GlobalNavigationPromoActionsProps = Readonly<{
  ctaLinks: CtaLink[] | undefined;
  isSubscriber?: boolean;
}>;

type NavigationCtaLinkProps = Readonly<{
  cta: CtaLink;
}>;

type NavigationCtaPrimaryButtonProps = NavigationCtaLinkProps &
  Readonly<{
    isSubscriber: boolean;
  }>;

function resolveDisplayCtaLinks(
  ctaLinks: CtaLink[] | undefined,
  isSubscriber: boolean,
): CtaLink[] {
  if (ctaLinks == null || ctaLinks.length === 0) {
    return [];
  }

  if (!isSubscriber) {
    return ctaLinks;
  }

  return ctaLinks
    .filter((cta) => cta.role !== "subscribe")
    .map((cta) =>
      cta.role === "donate" ? { ...cta, variant: "primary" as const } : cta,
    );
}

function NavigationCtaPrimaryButton({
  cta,
  isSubscriber,
}: NavigationCtaPrimaryButtonProps) {
  return (
    <Button
      asChild
      className={cn(
        usesNavigationPromotionalPrimaryButton(cta.role, isSubscriber) &&
          cn(
            "border-border-button-primary-promotional-default bg-bg-button-primary-promotional-default text-text-button-primary-promotional-base-default",
            "hover:border-border-button-primary-promotional-hover hover:bg-bg-button-primary-promotional-hover hover:text-text-button-primary-promotional-base-hover",
            "active:border-border-button-primary-promotional-active active:bg-bg-button-primary-promotional-active active:text-text-button-primary-promotional-base-active",
            "disabled:border-border-button-primary-promotional-disabled disabled:bg-bg-button-primary-promotional-disabled disabled:text-text-button-primary-promotional-base-disabled",
          ),
      )}
      size={cta.size}
      variant="primary"
    >
      <Link data-testid={`nav-cta-${cta.role}`} href={cta.href}>
        {cta.label}
      </Link>
    </Button>
  );
}

function NavigationCtaSecondaryLink({ cta }: NavigationCtaLinkProps) {
  return (
    <Link
      className={cn(
        buttonVariants({ size: cta.size, variant: cta.variant }),
        // The shared tertiary button's hover token doesn't match navigation's hover
        // color (Figma colors/border/navigation/hover); override it in this nav-only context.
        cta.variant === "tertiary" &&
          "hover:border-b-border-navigation-hover hover:text-text-navigation-base-hover",
      )}
      data-testid={`nav-cta-${cta.role}`}
      href={cta.href}
    >
      {cta.label}
    </Link>
  );
}

export function GlobalNavigationPromoActions({
  ctaLinks,
  isSubscriber = false,
}: GlobalNavigationPromoActionsProps) {
  const displayLinks = resolveDisplayCtaLinks(ctaLinks, isSubscriber);

  if (displayLinks.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-5">
      {displayLinks.map((cta) =>
        cta.variant === "primary" ? (
          <NavigationCtaPrimaryButton
            key={`${cta.href}-${cta.label}`}
            cta={cta}
            isSubscriber={isSubscriber}
          />
        ) : (
          <NavigationCtaSecondaryLink
            key={`${cta.href}-${cta.label}`}
            cta={cta}
          />
        ),
      )}
    </div>
  );
}
