"use client";

import Link from "next/link";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { SpinnerIcon } from "@/components/icons/spinner";
import { cn } from "@/lib/cn";

export type PaymentSectionProps = Readonly<{
  showPaymentMethod: boolean;
  cardLast4?: string;
  onChangePaymentMethod: () => void;
  showPurchaseButton: boolean;
  showSkipCta: boolean;
  showLegalText: boolean;
  onPurchase: () => void;
  onSkip: () => void;
  isSubmitting: boolean;
  legalTextClassName?: string;
  className?: string;
}>;

export function LegalAgreement({
  className,
}: Readonly<{ className?: string }>) {
  return (
    <p className={cn("body-xs-regular text-text-base-secondary", className)}>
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
  );
}

export function PaymentSection({
  showPaymentMethod,
  cardLast4,
  onChangePaymentMethod,
  showPurchaseButton,
  showSkipCta,
  showLegalText,
  onPurchase,
  onSkip,
  isSubmitting,
  legalTextClassName,
  className,
}: PaymentSectionProps) {
  const { t } = useT("subscription");

  return (
    <div className={cn("flex w-full flex-col gap-6", className)}>
      <div className="flex w-full flex-col gap-4">
        {showPaymentMethod && (
          <div className="flex w-full items-center justify-between gap-2">
            <p className="body-xs-regular text-text-base-secondary min-w-0">
              {t("payment.cardCharged", { last4: cardLast4 })}
            </p>
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              className="shrink-0"
              onClick={onChangePaymentMethod}
            >
              {t("payment.changeMethod")}
            </Button>
          </div>
        )}

        <div className="flex w-full flex-col gap-2">
          {showPurchaseButton && (
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              onClick={onPurchase}
              disabled={isSubmitting}
              leftIcon={isSubmitting ? <SpinnerIcon /> : undefined}
            >
              {t("payment.purchase")}
            </Button>
          )}

          {showSkipCta && (
            <div className="flex w-full flex-col items-center justify-center">
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                onClick={onSkip}
              >
                {t("payment.skip")}
              </Button>
            </div>
          )}
        </div>
      </div>

      {showLegalText && <LegalAgreement className={legalTextClassName} />}
    </div>
  );
}
