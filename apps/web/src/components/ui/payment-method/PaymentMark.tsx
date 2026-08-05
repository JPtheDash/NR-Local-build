"use client";

import type { SVGProps } from "react";

import { useT } from "next-i18next/client";

import { AmexPaymentIcon } from "@/components/icons/payment/amex-payment-icon";
import { ApplePayPaymentIcon } from "@/components/icons/payment/apple-pay-payment-icon";
import { DiscoverPaymentIcon } from "@/components/icons/payment/discover-payment-icon";
import { GooglePayPaymentIcon } from "@/components/icons/payment/google-pay-payment-icon";
import { MastercardPaymentIcon } from "@/components/icons/payment/mastercard-payment-icon";
import { PaypalPaymentIcon } from "@/components/icons/payment/paypal-payment-icon";
import { VisaPaymentIcon } from "@/components/icons/payment/visa-payment-icon";
import type { PaymentBrand } from "@/components/ui/payment-method/payment-brands";

type PaymentMarkProps = Readonly<{
  brand: PaymentBrand;
  compact?: boolean;
}>;

const paymentMarkWrapperClassName = (compact: boolean) =>
  compact ? "h-4 w-[1.4375rem] shrink-0" : "h-4 w-6 shrink-0";

const paymentMarkIconProps = (label: string): SVGProps<SVGSVGElement> => ({
  "aria-label": label,
  className: "size-full",
  role: "img",
});

export const PaymentMark = ({ brand, compact = false }: PaymentMarkProps) => {
  const wrapperClassName = paymentMarkWrapperClassName(compact);
  const { t } = useT("payment");

  const brandLabel = t(`brandLabels.${brand}`);

  const iconProps = paymentMarkIconProps(brandLabel);

  switch (brand) {
    case "visa": {
      return (
        <span className={wrapperClassName}>
          <VisaPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "mastercard": {
      return (
        <span className={wrapperClassName}>
          <MastercardPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "amex": {
      return (
        <span className={wrapperClassName}>
          <AmexPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "discover": {
      return (
        <span className={wrapperClassName}>
          <DiscoverPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "applePay": {
      return (
        <span className={wrapperClassName}>
          <ApplePayPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "googlePay": {
      return (
        <span className={wrapperClassName}>
          <GooglePayPaymentIcon {...iconProps} />
        </span>
      );
    }
    case "paypal": {
      return (
        <span className={wrapperClassName}>
          <PaypalPaymentIcon {...iconProps} />
        </span>
      );
    }
  }
};

PaymentMark.displayName = "PaymentMark";
