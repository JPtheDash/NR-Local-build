"use client";

import { useId } from "react";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { AccountPromoBanner } from "@/components/AccountPromoBanner/AccountPromoBanner";
import { useAccount } from "@/components/AccountProvider/use-account";
import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { List } from "@/components/List/List";
import { Separator } from "@/components/ui/separator/separator";
import type { AccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";
import Link from "next/link";

type RenderablePromoBanner = Readonly<{
  headline: string;
  subtitle: string | null;
  ctaLabel: string;
  ctaLink: string;
  backgroundColor: AccountDashboardPromoBanner["backgroundColor"];
}>;

function splitBenefitsColumns(
  benefits: readonly string[],
): readonly [readonly string[], readonly string[]] {
  const midpoint = Math.ceil(benefits.length / 2);
  return [benefits.slice(0, midpoint), benefits.slice(midpoint)];
}

function toRenderablePromoBanner(
  banner: AccountDashboardPromoBanner | null,
): RenderablePromoBanner | null {
  if (banner == null) {
    return null;
  }
  if (
    banner.headline == null ||
    banner.ctaLabel == null ||
    banner.ctaLink == null
  ) {
    return null;
  }

  return {
    headline: banner.headline,
    subtitle: banner.subtitle,
    ctaLabel: banner.ctaLabel,
    ctaLink: banner.ctaLink,
    backgroundColor: banner.backgroundColor,
  };
}

export const AccountSummary = () => {
  const { t } = useT("account-summary");
  const headingId = useId();
  const { subscription, promoBanner } = useAccount();

  if (subscription == null) {
    return null;
  }

  const renderablePromoBanner = toRenderablePromoBanner(promoBanner);

  const { planName, statusLabel, renewalDate, priceLabel, benefits } =
    subscription;
  const hasBenefits = benefits.length > 0;
  const [primaryBenefits, secondaryBenefits] = splitBenefitsColumns(benefits);

  return (
    <section aria-labelledby={headingId} className="grid-standard gap-y-6">
      <h2 className="heading-md-regular col-span-12" id={headingId}>
        {t("heading")}
      </h2>

      <div className="border-border-base-primary rounded-base col-span-12 grid grid-cols-subgrid gap-y-6 border-[length:var(--border-width-thin)] border-solid p-6">
        <div className="col-span-12 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <p className="label-lg-medium shrink-0">{planName}</p>
            <Badge
              label={statusLabel}
              size="sm"
              variant="default"
              className="bg-bg-base-success hover:bg-bg-base-success border-transparent hover:border-transparent"
            />
          </div>
          <p className="body-sm-regular shrink-0">
            <Trans
              i18nKey="renewsOn"
              ns="account-summary"
              components={{
                secondary: <span className="text-text-base-secondary" />,
                date: <span className="body-sm-medium">{renewalDate}</span>,
                price: <span>{priceLabel}</span>,
              }}
            />
          </p>
        </div>

        {hasBenefits ? (
          <>
            <Separator className="col-span-12" decorative />
            <List
              className="col-span-12 md:col-span-6"
              items={primaryBenefits}
              size="lg"
              variant="check"
            />
            {secondaryBenefits.length > 0 ? (
              <List
                className="col-span-12 md:col-span-6"
                items={secondaryBenefits}
                size="lg"
                variant="check"
              />
            ) : null}
            <Separator className="col-span-12" decorative />
          </>
        ) : null}

        <div className="col-span-12 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary">
              {t("changePlan")}
            </Button>
            <Button size="sm" variant="secondary">
              {t("updatePayment")}
            </Button>
          </div>
          <Button asChild size="sm" variant="tertiary">
            <Link href="/account/subscription/cancel">
              {t("pauseOrCancel")}
            </Link>
          </Button>
        </div>
      </div>

      {renderablePromoBanner == null ? null : (
        <AccountPromoBanner
          background={renderablePromoBanner.backgroundColor ?? undefined}
          className="col-span-12"
          cta={{
            href: renderablePromoBanner.ctaLink,
            label: renderablePromoBanner.ctaLabel,
          }}
          headline={renderablePromoBanner.headline}
          subtitle={renderablePromoBanner.subtitle ?? ""}
        />
      )}
    </section>
  );
};

AccountSummary.displayName = "AccountSummary";
