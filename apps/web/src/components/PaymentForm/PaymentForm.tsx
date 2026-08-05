"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useRecurly } from "@recurly/react-recurly";
import { useT } from "next-i18next/client";

import {
  getAddressRules,
  getCountryTitle,
  parsePostalCode,
} from "@nr/sanity/lib/checkout/address-rules";
import { ExpressCheckout } from "@/components/ExpressCheckout/ExpressCheckout";
import { resolveBillingName } from "@/components/PaymentForm/billing-name";
import {
  formatRecurlyTokenError,
  useRecurlyTokenMessages,
} from "@/components/PaymentForm/use-recurly-token-messages";
import type { RecurlyTokenError } from "@/components/PaymentForm/use-recurly-token-messages";
import {
  computeHostedFieldErrors,
  computeHostedFieldPlaceholders,
} from "@/components/PaymentForm/payment-form-visibility";
import { RecurlyPaymentFields } from "@/components/PaymentForm/RecurlyPaymentFields";
import { initialHostedFieldState } from "@/components/PaymentForm/payment-form-types";
import type {
  FocusedField,
  HostedFieldState,
} from "@/components/PaymentForm/payment-form-types";
import { PaymentFormCheckoutSummary } from "@/components/PaymentForm/PaymentFormCheckoutSummary";
import { useCheckout } from "@/hooks/use-checkout";
import { postalFieldCopy } from "@/lib/checkout/address-field-copy";

export { LegalAgreement } from "@/components/PaymentSection/PaymentSection";

export type PaymentFormProps = Readonly<{
  showExpressCheckout?: boolean;
  showTotalPrice?: boolean;
  showPurchaseButton?: boolean;
  showLegalText?: boolean;
  showPaymentMethod?: boolean;
  showSkipCta?: boolean;
  cardLast4?: string;
  billingNote?: string;
  salesTaxNote?: string;
  billingFrequencyNote?: string;
  savingsLabel?: string;
  legalTextClassName?: string;
  onChangePaymentMethod: () => void;
  onSkip: () => void;
  onPurchase: (tokenId: string) => void;
}>;

export function PaymentForm({
  showExpressCheckout = true,
  showTotalPrice = true,
  showPurchaseButton = true,
  showLegalText = true,
  showPaymentMethod = false,
  showSkipCta = false,
  cardLast4,
  billingNote,
  salesTaxNote,
  billingFrequencyNote,
  savingsLabel,
  legalTextClassName,
  onChangePaymentMethod,
  onSkip,
  onPurchase,
}: PaymentFormProps) {
  const {
    billingFirstName,
    billingLastName,
    billingEmail,
    isPurchaseDisabled,
    countrySettings,
  } = useCheckout();
  const { t } = useT("subscription");
  const recurly = useRecurly();
  const formRef = useRef<HTMLFormElement>(null);
  const countryId = useId();
  const zipId = useId();

  const [zip, setZip] = useState("");
  const [country, setCountry] = useState<string>(
    countrySettings.defaultCountry,
  );
  const [focusedField, setFocusedField] = useState<FocusedField | null>(null);
  const [cardNumberState, setCardNumberState] = useState<HostedFieldState>(
    initialHostedFieldState,
  );
  const [cardMonthState, setCardMonthState] = useState<HostedFieldState>(
    initialHostedFieldState,
  );
  const [cardYearState, setCardYearState] = useState<HostedFieldState>(
    initialHostedFieldState,
  );
  const [cvvState, setCvvState] = useState<HostedFieldState>(
    initialHostedFieldState,
  );
  const [cardError, setCardError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formDisabled = isSubmitting || isPurchaseDisabled;

  const countryOptions = useMemo(
    () =>
      countrySettings.availableCountries.map((value) => ({
        value,
        title: getCountryTitle(value) ?? value,
      })),
    [countrySettings.availableCountries],
  );

  const postal = postalFieldCopy[getAddressRules(country).postalKind];
  const zipLabel = t(`checkoutPayment.${postal.paymentLabel}`);
  const zipPlaceholder = t(`checkoutPayment.${postal.paymentPlaceholder}`);

  const billingName =
    billingEmail == null
      ? { firstName: "", lastName: "" }
      : resolveBillingName({
          firstName: billingFirstName,
          lastName: billingLastName,
          email: billingEmail,
        });
  const tokenMessages = useRecurlyTokenMessages();
  const formatTokenError = useCallback(
    (error: RecurlyTokenError) => formatRecurlyTokenError(error, tokenMessages),
    [tokenMessages],
  );
  const validateBeforeTokenize = useCallback((): string | null => {
    if (!cardNumberState.empty && !cardNumberState.valid) {
      return tokenMessages.invalidCardNumber;
    }
    if (zip.trim().length === 0) {
      return t(`checkoutPayment.${postal.paymentRequired}`);
    }
    if (parsePostalCode(country, zip) == null) {
      return t(`checkoutPayment.${postal.paymentInvalid}`);
    }
    return null;
  }, [
    cardNumberState,
    tokenMessages.invalidCardNumber,
    zip,
    country,
    postal,
    t,
  ]);

  function handleCountryChange(value: string) {
    setCountry(value);
    setZip("");
  }

  function handlePurchase() {
    if (formRef.current == null) {
      return;
    }

    const validationMessage = validateBeforeTokenize();
    if (validationMessage != null) {
      setCardError(validationMessage);
      return;
    }

    setIsSubmitting(true);
    setCardError(null);
    recurly.token(formRef.current, (err, token) => {
      setIsSubmitting(false);
      if (err != null) {
        setCardError(formatTokenError(err));
        return;
      }
      onPurchase(token.id);
    });
  }

  const { showCardNumberPlaceholder, showCvvPlaceholder } =
    computeHostedFieldPlaceholders({ cardNumberState, cvvState });
  const { showCardNumberError, showExpiryError, showCvvError } =
    computeHostedFieldErrors({
      cardNumberState,
      cardMonthState,
      cardYearState,
      cvvState,
    });

  return (
    <div className="flex w-full flex-col gap-6">
      {showExpressCheckout && <ExpressCheckout />}

      <div className="flex w-full flex-col gap-4">
        <RecurlyPaymentFields
          formRef={formRef}
          billingName={billingName}
          countryId={countryId}
          zipId={zipId}
          zip={zip}
          country={country}
          countryOptions={countryOptions}
          zipLabel={zipLabel}
          zipPlaceholder={zipPlaceholder}
          zipInputMode={postal.inputMode}
          focusedField={focusedField}
          showCardNumberPlaceholder={showCardNumberPlaceholder}
          showCvvPlaceholder={showCvvPlaceholder}
          showCardNumberError={showCardNumberError}
          showExpiryError={showExpiryError}
          showCvvError={showCvvError}
          disabled={formDisabled}
          onZipChange={setZip}
          onCountryChange={handleCountryChange}
          onFocusedFieldChange={setFocusedField}
          onCardNumberStateChange={setCardNumberState}
          onCardMonthStateChange={setCardMonthState}
          onCardYearStateChange={setCardYearState}
          onCvvStateChange={setCvvState}
        />

        <PaymentFormCheckoutSummary
          cardError={cardError}
          showTotalPrice={showTotalPrice}
          showPurchaseButton={showPurchaseButton}
          showPaymentMethod={showPaymentMethod}
          showSkipCta={showSkipCta}
          showLegalText={showLegalText}
          cardLast4={cardLast4}
          billingNote={billingNote}
          salesTaxNote={salesTaxNote}
          billingFrequencyNote={billingFrequencyNote}
          savingsLabel={savingsLabel}
          legalTextClassName={legalTextClassName}
          isSubmitting={formDisabled}
          onChangePaymentMethod={onChangePaymentMethod}
          onSkip={onSkip}
          onPurchase={handlePurchase}
        />
      </div>
    </div>
  );
}
