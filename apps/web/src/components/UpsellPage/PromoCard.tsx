"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { Checkbox } from "@/components/ui/checkbox/checkbox";
import { Separator } from "@/components/ui/separator/separator";

export type PromoCardProps = Readonly<{
  title: string;
  subtitle?: string;
  pricePerWeek: string;
  savingsAmount: string;
  weeklyPrice: string;
  discountPercent: number;
  dueToday: string;
  savedAmount: string;
  onViewTerms?: () => void;
  namespace: "upsell" | "gift-upsell";
  selectedTopSlot?: ReactNode;
  onSelectedChange?: (selected: boolean) => void;
}>;

export const PromoCard = ({
  title,
  subtitle,
  pricePerWeek,
  savingsAmount,
  weeklyPrice,
  discountPercent,
  dueToday,
  savedAmount,
  onViewTerms,
  namespace,
  selectedTopSlot,
  onSelectedChange,
}: PromoCardProps) => {
  const { t } = useT(namespace);
  const [selected, setSelected] = useState(false);

  const handleToggle = (checked: boolean | "indeterminate") => {
    const next = checked === true;
    setSelected(next);
    onSelectedChange?.(next);
  };

  return (
    <div className="border-border-base-primary flex w-full flex-col gap-4 rounded-sm border p-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="heading-xs-regular">{title}</p>
            {subtitle != null && (
              <p className="body-xs-regular text-text-base-secondary">
                {subtitle}
              </p>
            )}
          </div>
          <Checkbox
            variant="circular-select"
            checked={selected}
            onCheckedChange={handleToggle}
            aria-label={title}
          />
        </div>
        <Separator decorative />
      </div>

      <div className="flex items-center gap-2">
        <p className="label-md-regular">
          {t("card.pricePerWeek", { price: pricePerWeek })}
        </p>
        {!selected && (
          <span className="body-xs-medium border-border-badge-primary-default bg-bg-badge-primary-default text-text-badge-primary-base-default rounded-sm border px-1.5 py-1 whitespace-nowrap">
            {t("card.saveAmount", { amount: savingsAmount })}
          </span>
        )}
      </div>

      {selected && (
        <div className="flex flex-col gap-4">
          <Separator decorative />

          {selectedTopSlot != null && (
            <>
              {selectedTopSlot}
              <Separator decorative />
            </>
          )}

          <div className="flex items-center justify-between">
            <p className="body-xs-regular text-text-base-secondary">
              {t("card.weeklyPrice")}
            </p>
            <p className="label-md-regular">{weeklyPrice}</p>
          </div>

          <div className="bg-bg-banner-default flex flex-col gap-1 rounded-sm p-4">
            <p className="body-sm-medium">
              {t("card.discountApplied", { percent: discountPercent })}
            </p>
            <p className="body-xs-regular text-text-base-secondary">
              {t("card.billedAnnually")}
            </p>
            <p className="body-xs-regular text-text-base-secondary">
              {t("card.salesTaxNote")}
            </p>
            <Button variant="tertiary" size="sm" onClick={onViewTerms}>
              {t("card.viewTerms")}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <p className="body-xs-regular text-text-base-secondary">
              {t("card.dueToday")}
            </p>
            <div className="flex items-center gap-3">
              <span className="body-xs-medium border-border-badge-primary-default bg-bg-badge-primary-default text-text-badge-primary-base-default rounded-sm border px-1.5 py-1 whitespace-nowrap">
                {t("card.youSaved", { amount: savedAmount })}
              </span>
              <p className="heading-md-regular">{dueToday}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

PromoCard.displayName = "PromoCard";
