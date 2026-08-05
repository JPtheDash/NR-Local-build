"use client";

import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { SpinnerIcon } from "@/components/icons/spinner";
import { InlineBanner } from "@/components/InlineBanner/InlineBanner";
import { computePaymentFormVisibility } from "@/components/PaymentForm/payment-form-visibility";
import {
  LegalAgreement,
  PaymentSection,
} from "@/components/PaymentSection/PaymentSection";
import { useCheckout } from "@/hooks/use-checkout";

function DueTodayRow({
  dueToday,
  savingsLabel,
  isLoading = false,
}: Readonly<{
  dueToday: string;
  savingsLabel?: string;
  isLoading?: boolean;
}>) {
  const { t } = useT("subscription");

  return (
    <div className="flex items-center justify-between">
      <span className="body-xs-regular text-text-base-secondary">
        {t("checkoutPayment.dueToday")}
      </span>
      <div className="flex items-center gap-3">
        {savingsLabel != null && (
          <Badge label={savingsLabel} size="sm" variant="default" />
        )}
        <span className="heading-lg-regular" aria-busy={isLoading}>
          {isLoading ? "—" : dueToday}
        </span>
      </div>
    </div>
  );
}

export type PaymentFormCheckoutSummaryProps = Readonly<{
  cardError: string | null;
  showTotalPrice: boolean;
  showPurchaseButton: boolean;
  showPaymentMethod: boolean;
  showSkipCta: boolean;
  showLegalText: boolean;
  cardLast4?: string;
  billingNote?: string;
  salesTaxNote?: string;
  billingFrequencyNote?: string;
  savingsLabel?: string;
  legalTextClassName?: string;
  isSubmitting: boolean;
  onChangePaymentMethod: () => void;
  onSkip: () => void;
  onPurchase: () => void;
}>;

export function PaymentFormCheckoutSummary({
  cardError,
  showTotalPrice,
  showPurchaseButton,
  showPaymentMethod,
  showSkipCta,
  showLegalText,
  cardLast4,
  billingNote,
  salesTaxNote,
  billingFrequencyNote,
  savingsLabel,
  legalTextClassName,
  isSubmitting,
  onChangePaymentMethod,
  onSkip,
  onPurchase,
}: PaymentFormCheckoutSummaryProps) {
  const { t } = useT("subscription");
  const { dueToday, dueTodayLoading } = useCheckout();

  const {
    showPricingSection,
    showInlineBanner,
    inlineCheckoutActions,
    usePaymentSection,
    showStandalonePurchase,
  } = computePaymentFormVisibility({
    showTotalPrice,
    showPurchaseButton,
    showPaymentMethod,
    showSkipCta,
    showLegalText,
    billingNote,
    dueToday,
    salesTaxNote,
    billingFrequencyNote,
  });

  return (
    <>
      {cardError != null && (
        <p role="alert" className="body-xs-regular text-text-base-destructive">
          {cardError}
        </p>
      )}

      {showPricingSection && (
        <div className="flex flex-col gap-4">
          {showInlineBanner && (
            <InlineBanner
              headline={billingNote}
              detail={
                [salesTaxNote, billingFrequencyNote]
                  .filter((s): s is string => s != null)
                  .join(" | ") || undefined
              }
            />
          )}
          {dueToday != null && (
            <DueTodayRow
              dueToday={dueToday}
              savingsLabel={savingsLabel}
              isLoading={dueTodayLoading}
            />
          )}
          {inlineCheckoutActions && (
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
          {showLegalText && inlineCheckoutActions && (
            <LegalAgreement className={legalTextClassName} />
          )}
        </div>
      )}

      {usePaymentSection && (
        <PaymentSection
          showPaymentMethod={showPaymentMethod}
          cardLast4={cardLast4}
          onChangePaymentMethod={onChangePaymentMethod}
          showPurchaseButton
          showSkipCta={showSkipCta}
          showLegalText={showLegalText}
          legalTextClassName={legalTextClassName}
          onPurchase={onPurchase}
          onSkip={onSkip}
          isSubmitting={isSubmitting}
        />
      )}

      {showStandalonePurchase && (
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
    </>
  );
}
