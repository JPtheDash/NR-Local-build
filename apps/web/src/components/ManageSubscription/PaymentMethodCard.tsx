"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { cardClassName } from "@/components/ManageSubscription/manage-subscription-styles";
import type { ManageSubscriptionProps } from "@/components/ManageSubscription/ManageSubscription.types";
import { Input } from "@/components/ui/input/input";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type PaymentMethodCardProps = Readonly<{
  paymentMethod: ManageSubscriptionProps["paymentMethod"];
}>;

export const PaymentMethodCard = ({
  paymentMethod,
}: PaymentMethodCardProps) => {
  const { t } = useT("manage-subscription");

  return (
    <div className={cn(cardClassName, "col-span-12 p-5 md:col-span-6 md:p-6")}>
      <div className="flex items-center justify-between gap-4">
        <h3 className="label-lg-medium">{t("paymentMethod.title")}</h3>
        <Button asChild className="shrink-0" size="md" variant="secondary">
          <Link href={paymentMethod.editHref}>{t("paymentMethod.edit")}</Link>
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          appendIcon={
            <CreditCardIcon className="text-text-input-base-default size-4" />
          }
          className="**:data-[slot=input]:text-text-input-base-default"
          readOnly
          showClearButton={false}
          value={t("paymentMethod.cardNumberMasked", {
            last4: paymentMethod.last4,
          })}
        />
        <Button asChild fullWidth size="lg" variant="secondary">
          <Link href={paymentMethod.addPaymentHref}>
            {t("paymentMethod.addPaymentMethod")}
          </Link>
        </Button>
      </div>

      <Separator decorative />

      <div className="flex flex-col gap-2">
        <h4 className="label-lg-medium">{t("paymentMethod.billingAddress")}</h4>
        <div className="body-sm-regular flex flex-col">
          {paymentMethod.billingAddressLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

PaymentMethodCard.displayName = "PaymentMethodCard";
