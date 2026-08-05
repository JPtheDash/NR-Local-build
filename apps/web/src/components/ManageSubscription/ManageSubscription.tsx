"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { CurrentPlanCard } from "@/components/ManageSubscription/CurrentPlanCard";
import { InvoiceHistoryCard } from "@/components/ManageSubscription/InvoiceHistoryCard";
import { ManageGroupCard } from "@/components/ManageSubscription/ManageGroupCard";
import type { ManageSubscriptionProps } from "@/components/ManageSubscription/ManageSubscription.types";
import { PaymentMethodCard } from "@/components/ManageSubscription/PaymentMethodCard";
import { cn } from "@/lib/cn";

export type {
  ManageSubscriptionInvoice,
  ManageSubscriptionMember,
  ManageSubscriptionProps,
} from "@/components/ManageSubscription/ManageSubscription.types";

export const ManageSubscription = ({
  currentPlan,
  paymentMethod,
  group,
  invoices,
  className,
}: ManageSubscriptionProps) => {
  const { t } = useT("manage-subscription");
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard gap-y-4 md:gap-y-6", className)}
    >
      <h2 className="heading-md-regular col-span-12" id={headingId}>
        {t("heading")}
      </h2>

      <CurrentPlanCard currentPlan={currentPlan} />
      <PaymentMethodCard paymentMethod={paymentMethod} />
      <div
        className="border-border-base-primary col-span-12 rounded-sm border border-dashed p-6"
        data-testid="upgrade-promo-placeholder"
      >
        <p className="body-xs-regular text-text-base-secondary">
          {t("upgradePromo.placeholder")}
        </p>
      </div>
      <ManageGroupCard group={group} />
      <InvoiceHistoryCard invoices={invoices} />
    </section>
  );
};

ManageSubscription.displayName = "ManageSubscription";
