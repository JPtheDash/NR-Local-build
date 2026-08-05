import type { HostedFieldState } from "@/components/PaymentForm/payment-form-types";

export function computePaymentFormVisibility({
  showTotalPrice,
  showPurchaseButton,
  showPaymentMethod,
  showSkipCta,
  showLegalText,
  billingNote,
  dueToday,
  salesTaxNote,
  billingFrequencyNote,
}: Readonly<{
  showTotalPrice: boolean;
  showPurchaseButton: boolean;
  showPaymentMethod: boolean;
  showSkipCta: boolean;
  showLegalText: boolean;
  billingNote?: string;
  dueToday?: string;
  salesTaxNote?: string;
  billingFrequencyNote?: string;
}>) {
  const showPricingSection =
    showTotalPrice && (billingNote != null || dueToday != null);
  const showInlineBanner =
    billingNote != null || salesTaxNote != null || billingFrequencyNote != null;
  const inlineCheckoutActions = showPurchaseButton && showPricingSection;
  const usePaymentSection =
    showPurchaseButton &&
    !showPricingSection &&
    (showPaymentMethod || showSkipCta || showLegalText);
  const showStandalonePurchase =
    showPurchaseButton && !showPricingSection && !usePaymentSection;

  return {
    showPricingSection,
    showInlineBanner,
    inlineCheckoutActions,
    usePaymentSection,
    showStandalonePurchase,
  };
}

export function computeHostedFieldPlaceholders({
  cardNumberState,
  cvvState,
}: Readonly<{
  cardNumberState: HostedFieldState;
  cvvState: HostedFieldState;
}>) {
  return {
    showCardNumberPlaceholder: cardNumberState.empty,
    showCvvPlaceholder: cvvState.empty,
  };
}

function isHostedFieldInvalid(state: HostedFieldState): boolean {
  return !state.empty && !state.valid;
}

export function computeHostedFieldErrors({
  cardNumberState,
  cardMonthState,
  cardYearState,
  cvvState,
}: Readonly<{
  cardNumberState: HostedFieldState;
  cardMonthState: HostedFieldState;
  cardYearState: HostedFieldState;
  cvvState: HostedFieldState;
}>) {
  return {
    showCardNumberError: isHostedFieldInvalid(cardNumberState),
    showExpiryError:
      isHostedFieldInvalid(cardMonthState) ||
      isHostedFieldInvalid(cardYearState),
    showCvvError: isHostedFieldInvalid(cvvState),
  };
}
