"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { PlanMetadataField } from "@/components/ManageSubscription/PlanMetadataField";
import {
  cardClassName,
  successBadgeClassName,
} from "@/components/ManageSubscription/manage-subscription-styles";
import type { ManageSubscriptionProps } from "@/components/ManageSubscription/ManageSubscription.types";
import { PauseSubscriptionModal } from "@/components/PauseSubscriptionModal/PauseSubscriptionModal";
import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type CurrentPlanCardProps = Readonly<{
  currentPlan: ManageSubscriptionProps["currentPlan"];
}>;

export const CurrentPlanCard = ({ currentPlan }: CurrentPlanCardProps) => {
  const { t } = useT("manage-subscription");

  return (
    <div className={cn(cardClassName, "col-span-12 md:col-span-6")}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="label-lg-medium">{t("currentPlan.title")}</h3>
          <Badge
            className={successBadgeClassName}
            label={currentPlan.statusLabel}
            size="sm"
            variant="default"
          />
        </div>
        <Button asChild className="shrink-0" size="md" variant="secondary">
          <Link href={currentPlan.upgradeHref}>{t("currentPlan.upgrade")}</Link>
        </Button>
      </div>

      <SubscriptionCard
        discountLabel={currentPlan.discountLabel}
        planName={currentPlan.planName}
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-9">
        <PlanMetadataField
          label={t("currentPlan.nextRenewal")}
          value={currentPlan.nextRenewal}
        />
        <PlanMetadataField
          label={t("currentPlan.billingCycle")}
          value={currentPlan.billingCycle}
        />
        <PlanMetadataField
          className="col-span-2 md:col-span-1"
          label={t("currentPlan.memberSince")}
          value={currentPlan.memberSince}
        />
      </div>

      <Separator decorative />

      <div className="flex items-center justify-between gap-4">
        <PauseSubscriptionModal>
          <Button size="md" variant="tertiary">
            {t("currentPlan.pauseSubscription")}
          </Button>
        </PauseSubscriptionModal>
        <Button asChild size="md" variant="tertiary">
          <Link href="/account/subscription/cancel">
            {t("currentPlan.cancelSubscription")}
          </Link>
        </Button>
      </div>
    </div>
  );
};

CurrentPlanCard.displayName = "CurrentPlanCard";
