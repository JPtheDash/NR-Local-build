"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";
import { Trans } from "react-i18next";

import { Button } from "@/components/Button/Button";
import { Separator } from "@/components/ui/separator/separator";

export type SubscriptionCancelledConfirmationProps = Readonly<{
  planName: string;
  accessUntilDate: string;
  finalCharge: string;
  reactivationNote: string;
  confirmationEmail: string;
  backToDashboardHref: string;
  reactivateHref: string;
}>;

type SummaryRowProps = Readonly<{
  label: string;
  value: string;
}>;

const SummaryRow = ({ label, value }: SummaryRowProps) => (
  <div className="flex items-center justify-between gap-4">
    <p className="body-xs-regular text-text-base-secondary">{label}</p>
    <p className="body-xs-medium">{value}</p>
  </div>
);

SummaryRow.displayName = "SummaryRow";

export const SubscriptionCancelledConfirmation = ({
  planName,
  accessUntilDate,
  finalCharge,
  reactivationNote,
  confirmationEmail,
  backToDashboardHref,
  reactivateHref,
}: SubscriptionCancelledConfirmationProps) => {
  const { t } = useT("subscription-cancelled-confirmation");

  return (
    <main className="flex flex-col items-center px-5 py-6 md:py-16">
      <div className="flex w-full max-w-103 flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="heading-md-regular">{t("heading")}</h1>
          <p className="body-xs-regular text-text-base-secondary">
            {t("accessContinuesUntil", { date: accessUntilDate })}
          </p>
        </div>

        <div className="border-border-base-primary rounded-base flex w-full flex-col gap-4 border-[length:var(--border-width-thin)] border-solid p-5">
          <h2 className="heading-xs-regular">{t("summaryHeading")}</h2>
          <div className="flex flex-col gap-4">
            <SummaryRow label={t("plan")} value={planName} />
            <SummaryRow label={t("accessUntil")} value={accessUntilDate} />
            <SummaryRow label={t("finalCharge")} value={finalCharge} />
            <Separator decorative />
            <SummaryRow label={t("reactivation")} value={reactivationNote} />
          </div>
        </div>

        <p className="body-xs-regular text-text-base-secondary text-center">
          <Trans
            i18nKey="confirmationSent"
            ns="subscription-cancelled-confirmation"
            components={{
              email: (
                <span className="body-xs-medium">{confirmationEmail}</span>
              ),
            }}
          />
        </p>

        <div className="flex w-full flex-col items-center gap-4">
          <Button asChild fullWidth size="lg" variant="primary">
            <Link href={backToDashboardHref}>{t("backToDashboard")}</Link>
          </Button>
          <Button asChild size="md" variant="tertiary">
            <Link href={reactivateHref}>{t("reactivate")}</Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

SubscriptionCancelledConfirmation.displayName =
  "SubscriptionCancelledConfirmation";
