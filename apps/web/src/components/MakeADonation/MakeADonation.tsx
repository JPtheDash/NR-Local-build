"use client";

import Image from "next/image";
import { useId, useReducer, useRef } from "react";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import {
  InputControl,
  InputDescription,
} from "@/components/ui/input/input-components";
import { cn } from "@/lib/cn";

const PREDEFINED_AMOUNTS = ["$1", "$10", "$50"] as const;
type PredefinedAmount = (typeof PREDEFINED_AMOUNTS)[number];

// eslint-disable-next-line security/detect-unsafe-regex -- anchored with bounded quantifier; not susceptible to ReDoS
const AMOUNT_PATTERN = /^\d+(\.\d{0,2})?$/;

const isValidAmount = (value: string): boolean =>
  AMOUNT_PATTERN.test(value) && Number(value) > 0;

const computeIsError = (touched: boolean, customAmount: string): boolean =>
  touched && customAmount !== "" && !isValidAmount(customAmount);

const computeCanDonate = (
  selectedAmount: PredefinedAmount | null,
  customAmount: string,
): boolean =>
  (selectedAmount !== null && customAmount === "") ||
  (customAmount !== "" && isValidAmount(customAmount));

const resolveAmount = (
  selectedAmount: PredefinedAmount | null,
  customAmount: string,
): number =>
  selectedAmount === null
    ? Number(customAmount)
    : Number(selectedAmount.slice(1));

type State = Readonly<{
  selectedAmount: PredefinedAmount | null;
  customAmount: string;
  customAmountTouched: boolean;
}>;

type Action =
  | { type: "selectAmount"; amount: PredefinedAmount }
  | { type: "setCustomAmount"; value: string }
  | { type: "touchCustomAmount" }
  | { type: "clearCustomAmount" };

const initialState: State = {
  selectedAmount: null,
  customAmount: "",
  customAmountTouched: false,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "selectAmount":
      return {
        ...state,
        selectedAmount: action.amount,
        customAmount: "",
        customAmountTouched: false,
      };
    case "setCustomAmount":
      return { ...state, customAmount: action.value, selectedAmount: null };
    case "touchCustomAmount":
      return { ...state, customAmountTouched: true };
    case "clearCustomAmount":
      return { ...state, customAmount: "", customAmountTouched: false };
  }
};

export type MakeADonationProps = Readonly<{
  onDonate?: (amount: number) => void;
  onSkip?: () => void;
  bookCoverSrc?: string;
  termsOfSaleHref?: string;
  termsOfServiceHref?: string;
  privacyPolicyHref?: string;
  className?: string;
}>;

const dollarPrefix = (
  <span
    aria-hidden
    className="body-sm-regular text-text-input-base-focused shrink-0"
  >
    $
  </span>
);

export const MakeADonation = ({
  onDonate,
  onSkip,
  bookCoverSrc,
  termsOfSaleHref = "#",
  termsOfServiceHref = "#",
  privacyPolicyHref = "#",
  className,
}: MakeADonationProps) => {
  const { t } = useT("make-a-donation");
  const [state, dispatch] = useReducer(reducer, initialState);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorDescriptionId = useId();

  const hasCustomAmount = state.customAmount !== "";
  const isError = computeIsError(state.customAmountTouched, state.customAmount);
  const canDonate = computeCanDonate(state.selectedAmount, state.customAmount);
  const inputStatus = isError ? "error" : "default";
  const errorId = isError ? errorDescriptionId : undefined;

  const handleDonate = () => {
    if (!canDonate) {
      return;
    }
    onDonate?.(resolveAmount(state.selectedAmount, state.customAmount));
  };

  const handleClearCustomAmount = () => {
    dispatch({ type: "clearCustomAmount" });
  };

  return (
    <section
      aria-labelledby="make-a-donation-heading"
      className={cn("flex flex-col gap-6", className)}
    >
      <h2
        id="make-a-donation-heading"
        className="heading-md-regular themelight text-text-base-primary"
      >
        {t("heading")}
      </h2>

      <div className="flex flex-col gap-3">
        <div className="border-border-base-primary flex flex-col gap-4 rounded-sm border p-6">
          <p className="heading-xs-regular themelight text-text-base-primary">
            {t("freeBookTitle")}
          </p>

          <div className="flex items-center gap-6">
            {bookCoverSrc != null && (
              <Image
                src={bookCoverSrc}
                alt=""
                width={80}
                height={121}
                className="shrink-0 object-cover"
              />
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div
                role="group"
                aria-label={t("amountsGroupLabel")}
                className="flex items-center gap-2"
              >
                {PREDEFINED_AMOUNTS.map((amount) => (
                  <Button
                    key={amount}
                    className="flex-1"
                    variant={
                      state.selectedAmount === amount ? "primary" : "secondary"
                    }
                    aria-pressed={state.selectedAmount === amount}
                    size="lg"
                    onClick={() => dispatch({ type: "selectAmount", amount })}
                  >
                    {amount}
                  </Button>
                ))}
              </div>

              <p className="body-xs-regular-italic text-text-base-secondary text-center">
                {t("orSeparator")}
              </p>

              <div className="flex flex-col gap-2">
                <InputControl
                  inputId={inputId}
                  inputRef={inputRef}
                  status={inputStatus}
                  prefix={dollarPrefix}
                  showClearButton={hasCustomAmount}
                  clearLabel={t("inputClearLabel")}
                  onClear={handleClearCustomAmount}
                  appendIcon={null}
                  showAppendIcon={false}
                  type="text"
                  inputMode="decimal"
                  placeholder={t("inputPlaceholder")}
                  aria-label={t("inputAriaLabel")}
                  aria-invalid={isError || undefined}
                  aria-errormessage={errorId}
                  aria-describedby={errorId}
                  value={state.customAmount}
                  onChange={(e) =>
                    dispatch({
                      type: "setCustomAmount",
                      value: e.target.value,
                    })
                  }
                  onBlur={() => dispatch({ type: "touchCustomAmount" })}
                />

                {isError && (
                  <InputDescription id={errorId} status="error">
                    {t("validationError")}
                  </InputDescription>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canDonate}
            onClick={handleDonate}
          >
            {t("donateButton")}
          </Button>
          <Button variant="tertiary" size="sm" onClick={onSkip}>
            {t("skipButton")}
          </Button>
        </div>

        <p className="body-xs-regular text-text-base-secondary">
          <Trans
            i18nKey="legalText"
            ns="make-a-donation"
            components={{
              // eslint-disable-next-line jsx-a11y/anchor-has-content -- Trans injects translated text content into this anchor
              1: <a href={termsOfSaleHref} className="underline" />,
              // eslint-disable-next-line jsx-a11y/anchor-has-content -- Trans injects translated text content into this anchor
              2: <a href={termsOfServiceHref} className="underline" />,
              // eslint-disable-next-line jsx-a11y/anchor-has-content -- Trans injects translated text content into this anchor
              3: <a href={privacyPolicyHref} className="underline" />,
            }}
          />
        </p>
      </div>
    </section>
  );
};

MakeADonation.displayName = "MakeADonation";
