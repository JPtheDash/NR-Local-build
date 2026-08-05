import type { ReactNode } from "react";
import Link from "next/link";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { SpinnerIcon } from "@/components/icons/spinner";
import { Input } from "@/components/ui/input/input";
import { cardPaymentBrands } from "@/components/ui/payment-method/payment-brands";
import { PaymentGroup } from "@/components/ui/payment-method/payment-group";
import { cn } from "@/lib/cn";

export type SavedPaymentMethod = Readonly<{
  last4: string;
  brandIcon?: ReactNode;
}>;

export type PaymentProps = Readonly<{
  savedPaymentMethod: SavedPaymentMethod;
  disabled?: boolean;
  onPurchase?: () => void;
  onChangePaymentMethod?: () => void;
  multiCardAppendIcon?: boolean;
  className?: string;
}>;

export const Payment = ({
  savedPaymentMethod,
  disabled,
  onPurchase,
  onChangePaymentMethod,
  multiCardAppendIcon = false,
  className,
}: PaymentProps) => {
  const { t } = useT("subscription");

  const maskedCard = t("payment.maskedCard", {
    last4: savedPaymentMethod.last4,
  });

  const appendIcon = multiCardAppendIcon ? (
    <PaymentGroup brands={cardPaymentBrands} compact />
  ) : (
    savedPaymentMethod.brandIcon
  );

  return (
    <div
      className={cn(
        "rounded-base flex w-full flex-col gap-4 bg-(--brand-color-primary-alpha-8-10) p-5 md:w-103",
        className,
      )}
    >
      {onChangePaymentMethod != null && (
        <div className="flex items-center justify-between">
          <span className="heading-xs-regular">{t("payment.method")}</span>
          <Button variant="tertiary" size="sm" onClick={onChangePaymentMethod}>
            {t("payment.changeMethod")}
          </Button>
        </div>
      )}
      <Input
        label={t("payment.cardLabel")}
        value={maskedCard}
        readOnly
        appendIcon={appendIcon}
        showClearButton={false}
        controlClassName={
          multiCardAppendIcon ? "gap-2 overflow-hidden px-3" : undefined
        }
        className={cn(
          "**:data-[slot=input]:text-text-input-base-default",
          multiCardAppendIcon && "**:data-[slot=input]:min-w-0",
        )}
      />
      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onPurchase}
        disabled={disabled}
        leftIcon={disabled ? <SpinnerIcon /> : undefined}
      >
        {t("payment.purchase")}
      </Button>
      <p className="body-xs-regular text-text-base-secondary">
        <Trans
          i18nKey="payment.legalAgreement"
          ns="subscription"
          components={[
            <span key="0" />,
            <Link key="1" href="/terms-of-sale" className="underline">
              {"Terms of Sale"}
            </Link>,
            <Link key="2" href="/terms-of-service" className="underline">
              {"Terms of Service"}
            </Link>,
            <Link key="3" href="/privacy-policy" className="underline">
              {"Privacy Policy"}
            </Link>,
          ]}
        />
      </p>
    </div>
  );
};

Payment.displayName = "Payment";
