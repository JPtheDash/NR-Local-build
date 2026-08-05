"use client";

import type { RefObject } from "react";
import { useMemo, useRef, useState } from "react";
import { useT } from "next-i18next/client";
import {
  CardCvvElement,
  CardMonthElement,
  CardNumberElement,
  CardYearElement,
} from "@recurly/react-recurly";

import { AmexPaymentIcon } from "@/components/icons/payment/amex-payment-icon";
import { DiscoverPaymentIcon } from "@/components/icons/payment/discover-payment-icon";
import { MastercardPaymentIcon } from "@/components/icons/payment/mastercard-payment-icon";
import { VisaPaymentIcon } from "@/components/icons/payment/visa-payment-icon";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { PinIcon } from "@/components/icons/pin";
import { Label } from "@/components/Label/Label";
import { cn } from "@/lib/cn";
import type { BillingName } from "@/components/PaymentForm/billing-name";
import {
  isRecurlyCardBrand,
  matchesExpectedCardNumberLength,
} from "@/components/PaymentForm/map-recurly-card-brand";
import { useHostedFieldStyle } from "@/components/PaymentForm/use-hosted-field-style";
import type {
  CardBrand,
  FocusedField,
  HostedFieldState,
} from "@/components/PaymentForm/payment-form-types";

const paymentFieldControlClassName = cn(
  "flex h-10 w-full overflow-hidden rounded-sm",
  "border-[length:var(--border-width-thin)] border-solid",
  "border-border-input-default bg-bg-input-default",
  "hover:border-border-input-hover hover:bg-bg-input-hover",
);

const hostedFieldMountClassName = cn(
  "relative z-2 size-full min-h-0",
  "[&_.recurly-element]:h-full [&_iframe]:block [&_iframe]:h-full [&_iframe]:min-h-full",
);

const nativePaymentInputClassName = cn(
  paymentFieldControlClassName,
  "body-sm-regular px-4",
  "text-text-input-base-selected placeholder:text-text-input-base-default",
  "focus:border-border-input-focused focus:outline-none",
  "focus:hover:border-border-input-focused focus:hover:bg-bg-input-default",
);

const expiryHostedFieldClassName = cn(
  "relative z-2 w-10 shrink-0 min-h-0",
  "[&_.recurly-element]:h-full [&_iframe]:block [&_iframe]:h-full [&_iframe]:min-h-full",
);

const paymentFieldRowClassName = cn("grid grid-cols-2 gap-4");

function updateHostedFieldState(
  event: Readonly<{ empty: boolean; valid: boolean }>,
): HostedFieldState {
  return { empty: event.empty, valid: event.valid };
}

function paymentFieldBorderClassName(
  isFocused: boolean,
  hasError: boolean,
): string {
  if (isFocused) {
    return "border-border-input-focused hover:border-border-input-focused hover:bg-bg-input-default";
  }
  if (hasError) {
    return "border-border-input-error hover:border-border-input-error";
  }
  return "";
}

type RecurlyIndividualElement = { focus: () => void };

function PaymentFieldLabel({
  htmlFor,
  children,
  hasError = false,
}: Readonly<{
  htmlFor: string;
  children: string;
  hasError?: boolean;
}>) {
  return (
    <Label
      htmlFor={htmlFor}
      size="md"
      className={cn(hasError && "text-text-base-destructive")}
    >
      {children}
    </Label>
  );
}

function HostedFieldPlaceholder({
  visible,
  children,
  className,
}: Readonly<{
  visible: boolean;
  children: string;
  className?: string;
}>) {
  if (!visible) {
    return null;
  }

  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 left-4 z-1 flex items-center",
        "body-sm-regular text-text-input-base-default",
        className,
      )}
    >
      {children}
    </span>
  );
}

export type RecurlyPaymentFieldsProps = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  billingName: BillingName;
  countryId: string;
  zipId: string;
  zip: string;
  country: string;
  countryOptions: readonly Readonly<{ value: string; title: string }>[];
  zipLabel: string;
  zipPlaceholder: string;
  zipInputMode: "numeric" | "text";
  focusedField: FocusedField | null;
  showCardNumberPlaceholder: boolean;
  showCvvPlaceholder: boolean;
  showCardNumberError: boolean;
  showExpiryError: boolean;
  showCvvError: boolean;
  disabled?: boolean;
  onZipChange: (value: string) => void;
  onCountryChange: (value: string) => void;
  onFocusedFieldChange: (field: FocusedField | null) => void;
  onCardNumberStateChange: (state: HostedFieldState) => void;
  onCardMonthStateChange: (state: HostedFieldState) => void;
  onCardYearStateChange: (state: HostedFieldState) => void;
  onCvvStateChange: (state: HostedFieldState) => void;
}>;

export function RecurlyPaymentFields({
  formRef,
  billingName,
  countryId,
  zipId,
  zip,
  country,
  countryOptions,
  zipLabel,
  zipPlaceholder,
  zipInputMode,
  focusedField,
  showCardNumberPlaceholder,
  showCvvPlaceholder,
  showCardNumberError,
  showExpiryError,
  showCvvError,
  disabled,
  onZipChange,
  onCountryChange,
  onFocusedFieldChange,
  onCardNumberStateChange,
  onCardMonthStateChange,
  onCardYearStateChange,
  onCvvStateChange,
}: RecurlyPaymentFieldsProps) {
  const { t } = useT("subscription");
  const hostedFieldStyle = useHostedFieldStyle();
  const cardYearElementRef = useRef<RecurlyIndividualElement | null>(null);
  const cardMonthLengthRef = useRef(0);
  const [activeBrand, setActiveBrand] = useState<CardBrand | null>(null);

  const cardMonthStyle = useMemo(
    () => ({
      ...hostedFieldStyle,
      padding: `0 0 0 ${hostedFieldStyle.horizontalPadding}`,
      textAlign: "right" as const,
      placeholder: {
        color: hostedFieldStyle.placeholderColor,
        content: t("checkoutPayment.expirationMonthPlaceholder"),
      },
    }),
    [hostedFieldStyle, t],
  );
  const cardYearStyle = useMemo(
    () => ({
      ...hostedFieldStyle,
      padding: "0",
      placeholder: {
        color: hostedFieldStyle.placeholderColor,
        content: t("checkoutPayment.expirationYearPlaceholder"),
      },
    }),
    [hostedFieldStyle, t],
  );

  return (
    <form ref={formRef} className="flex flex-col gap-4">
      <input
        type="hidden"
        data-recurly="first_name"
        value={billingName.firstName}
        readOnly
      />
      <input
        type="hidden"
        data-recurly="last_name"
        value={billingName.lastName}
        readOnly
      />

      <div className="flex flex-col gap-2">
        <PaymentFieldLabel htmlFor="card-number" hasError={showCardNumberError}>
          {t("checkoutPayment.cardNumber")}
        </PaymentFieldLabel>
        <div
          className={cn(
            paymentFieldControlClassName,
            "relative items-stretch gap-3",
            paymentFieldBorderClassName(
              focusedField === "number",
              showCardNumberError,
            ),
          )}
        >
          <div className="relative flex min-w-0 flex-1">
            <HostedFieldPlaceholder visible={showCardNumberPlaceholder}>
              {t("checkoutPayment.cardNumberPlaceholder")}
            </HostedFieldPlaceholder>
            <CardNumberElement
              className={hostedFieldMountClassName}
              style={hostedFieldStyle}
              onChange={(event) => {
                const brand = isRecurlyCardBrand(event.brand)
                  ? event.brand
                  : null;
                onCardNumberStateChange({
                  empty: event.empty,
                  valid:
                    event.valid &&
                    matchesExpectedCardNumberLength(brand, event.length),
                });
                setActiveBrand(brand);
              }}
              onFocus={() => onFocusedFieldChange("number")}
              onBlur={() => onFocusedFieldChange(null)}
            />
          </div>
          <div className="flex shrink-0 items-center gap-1 self-center pr-4">
            <VisaPaymentIcon
              className={cn(
                activeBrand != null &&
                  activeBrand !== "visa" &&
                  "opacity-30 transition-opacity",
              )}
            />
            <MastercardPaymentIcon
              className={cn(
                activeBrand != null &&
                  activeBrand !== "master" &&
                  "opacity-30 transition-opacity",
              )}
            />
            <AmexPaymentIcon
              className={cn(
                activeBrand != null &&
                  activeBrand !== "american_express" &&
                  "opacity-30 transition-opacity",
              )}
            />
            <DiscoverPaymentIcon
              className={cn(
                activeBrand != null &&
                  activeBrand !== "discover" &&
                  "opacity-30 transition-opacity",
              )}
            />
          </div>
        </div>
      </div>

      <div className={paymentFieldRowClassName}>
        <div className="flex flex-col gap-2">
          <PaymentFieldLabel htmlFor="card-expiry" hasError={showExpiryError}>
            {t("checkoutPayment.expiration")}
          </PaymentFieldLabel>
          <div
            className={cn(
              paymentFieldControlClassName,
              "items-stretch",
              paymentFieldBorderClassName(
                focusedField === "expiry",
                showExpiryError,
              ),
            )}
          >
            <CardMonthElement
              className={expiryHostedFieldClassName}
              style={cardMonthStyle}
              onChange={(event) => {
                if (event.length === 2 && cardMonthLengthRef.current !== 2) {
                  cardYearElementRef.current?.focus();
                }
                cardMonthLengthRef.current = event.length;
                onCardMonthStateChange(updateHostedFieldState(event));
              }}
              onFocus={() => onFocusedFieldChange("expiry")}
              onBlur={() => onFocusedFieldChange(null)}
            />
            <span
              aria-hidden
              className="body-sm-regular text-text-input-base-default shrink-0 self-center"
            >
              /
            </span>
            <CardYearElement
              className={expiryHostedFieldClassName}
              style={cardYearStyle}
              onReady={
                // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- @recurly/react-recurly types onReady as VoidFunction, but recurly-js forwards the underlying hosted field element so .focus() can be called on it programmatically
                ((element: RecurlyIndividualElement) => {
                  cardYearElementRef.current = element;
                }) as VoidFunction
              }
              onChange={(event) =>
                onCardYearStateChange(updateHostedFieldState(event))
              }
              onFocus={() => onFocusedFieldChange("expiry")}
              onBlur={() => onFocusedFieldChange(null)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <PaymentFieldLabel htmlFor="card-cvv" hasError={showCvvError}>
            {t("checkoutPayment.securityCode")}
          </PaymentFieldLabel>
          <div
            className={cn(
              paymentFieldControlClassName,
              "relative items-stretch gap-3",
              paymentFieldBorderClassName(focusedField === "cvv", showCvvError),
            )}
          >
            <div className="relative flex min-w-0 flex-1">
              <HostedFieldPlaceholder visible={showCvvPlaceholder}>
                {t("checkoutPayment.securityCodePlaceholder")}
              </HostedFieldPlaceholder>
              <CardCvvElement
                className={hostedFieldMountClassName}
                style={hostedFieldStyle}
                onChange={(event) =>
                  onCvvStateChange(updateHostedFieldState(event))
                }
                onFocus={() => onFocusedFieldChange("cvv")}
                onBlur={() => onFocusedFieldChange(null)}
              />
            </div>
            <div className="flex shrink-0 items-center self-center pr-4">
              <CreditCardIcon className="text-text-input-base-default size-4" />
            </div>
          </div>
        </div>
      </div>

      <div className={paymentFieldRowClassName}>
        <div className="flex flex-col gap-2">
          <PaymentFieldLabel htmlFor={countryId}>
            {t("checkoutPayment.country")}
          </PaymentFieldLabel>
          <div className="relative">
            <select
              id={countryId}
              data-recurly="country"
              value={country}
              disabled={disabled}
              onChange={(e) => onCountryChange(e.target.value)}
              className={cn(
                paymentFieldControlClassName,
                "body-sm-regular appearance-none px-3 py-2 pr-8",
                "text-text-input-base-default",
                "focus:border-border-input-focused focus:outline-none",
                "focus:hover:border-border-input-focused focus:hover:bg-bg-input-default",
              )}
            >
              {countryOptions.map(({ value, title }) => (
                <option key={value} value={value}>
                  {title}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDownIcon className="text-text-input-base-default size-4" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <PaymentFieldLabel htmlFor={zipId}>{zipLabel}</PaymentFieldLabel>
          <div className="relative">
            <input
              id={zipId}
              data-recurly="postal_code"
              type="text"
              inputMode={zipInputMode}
              autoComplete="postal-code"
              value={zip}
              disabled={disabled}
              onChange={(e) => onZipChange(e.target.value)}
              placeholder={zipPlaceholder}
              className={cn(nativePaymentInputClassName, "pr-10")}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
              <PinIcon className="text-text-input-base-default size-4" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
