"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { AmazonPayExpressMark } from "@/components/icons/payment/amazon-pay-express-mark";
import { ApplePayExpressMark } from "@/components/icons/payment/apple-pay-express-mark";
import { GooglePayExpressMark } from "@/components/icons/payment/google-pay-express-mark";
import { PaypalExpressMark } from "@/components/icons/payment/paypal-express-mark";
import { cn } from "@/lib/cn";

export type ExpressCheckoutProps = Readonly<{
  className?: string;
}>;

const expressCheckoutMethods = [
  { id: "applePay", labelKey: "applePay", Mark: ApplePayExpressMark },
  { id: "googlePay", labelKey: "googlePay", Mark: GooglePayExpressMark },
  { id: "paypal", labelKey: "paypal", Mark: PaypalExpressMark },
  { id: "amazonPay", labelKey: "amazonPay", Mark: AmazonPayExpressMark },
] as const;

export function ExpressCheckout({ className }: ExpressCheckoutProps) {
  const { t } = useT("subscription");
  const { t: tPayment } = useT("payment");

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <p className="heading-md-regular">
        {t("checkoutPayment.expressCheckout")}
      </p>

      <div className="flex w-full gap-3">
        {expressCheckoutMethods.map(({ id, labelKey, Mark }) => (
          <Button
            key={id}
            type="button"
            variant="icon-secondary"
            size="lg"
            icon={<Mark />}
            srText={tPayment(`brandLabels.${labelKey}`)}
            className="aspect-auto h-9 min-w-0 flex-1"
          />
        ))}
      </div>
    </div>
  );
}
