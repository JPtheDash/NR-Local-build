"use client";

import { useT } from "next-i18next/client";
import { useEffect, useReducer } from "react";

import { Button } from "@/components/Button/Button";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { primaryStoredPaymentMethod } from "@/lib/billing/map-payment-method";
import type { CheckoutPricingResponse } from "@/lib/checkout/session-schemas";
import {
  ApiRequestError,
  callSubscribe,
  getPaymentMethods,
  postPdfCheckoutSession,
} from "@/lib/checkout-api";
import { formatCents } from "@/lib/currency";
import { pdfBundleDownloadPath } from "@/lib/pdf-bundle/constants";

export type PdfBundleCheckoutProps = Readonly<{
  articleIds: string[];
  recommId?: string;
}>;

type CheckoutState =
  | { step: "checking" }
  | { step: "ineligible" }
  | { step: "ready"; paymentMethod: StoredPaymentMethod; errorKey?: string }
  | { step: "creating"; paymentMethod: StoredPaymentMethod }
  | {
      step: "confirm";
      paymentMethod: StoredPaymentMethod;
      pricing: CheckoutPricingResponse;
      sessionToken: string;
      submitting: boolean;
      errorKey?: string;
    }
  | { step: "success"; bundleId: string | null };

type CheckoutAction =
  | { type: "methodsLoaded"; paymentMethod: StoredPaymentMethod | null }
  | { type: "methodsFailed" }
  | { type: "sessionRequested" }
  | {
      type: "sessionCreated";
      pricing: CheckoutPricingResponse;
      sessionToken: string;
    }
  | { type: "sessionFailed"; errorKey: string }
  | { type: "purchaseRequested" }
  | { type: "purchaseSucceeded"; bundleId: string | null }
  | { type: "purchaseFailed"; errorKey: string }
  | { type: "cancelled" };

function reduceSessionAction(
  state: CheckoutState,
  action: Extract<
    CheckoutAction,
    { type: "sessionRequested" | "sessionCreated" | "sessionFailed" }
  >,
): CheckoutState {
  if (action.type === "sessionRequested") {
    return state.step === "ready"
      ? { step: "creating", paymentMethod: state.paymentMethod }
      : state;
  }

  if (state.step !== "creating") {
    return state;
  }

  if (action.type === "sessionCreated") {
    return {
      step: "confirm",
      paymentMethod: state.paymentMethod,
      pricing: action.pricing,
      sessionToken: action.sessionToken,
      submitting: false,
    };
  }

  return {
    step: "ready",
    paymentMethod: state.paymentMethod,
    errorKey: action.errorKey,
  };
}

function reducePurchaseAction(
  state: CheckoutState,
  action: Extract<
    CheckoutAction,
    { type: "purchaseRequested" | "purchaseFailed" | "cancelled" }
  >,
): CheckoutState {
  if (state.step !== "confirm") {
    return state;
  }

  if (action.type === "purchaseRequested") {
    return { ...state, submitting: true, errorKey: undefined };
  }

  if (action.type === "purchaseFailed") {
    return { ...state, submitting: false, errorKey: action.errorKey };
  }

  return { step: "ready", paymentMethod: state.paymentMethod };
}

function reduceCheckout(
  state: CheckoutState,
  action: CheckoutAction,
): CheckoutState {
  switch (action.type) {
    case "methodsLoaded":
      return action.paymentMethod == null
        ? { step: "ineligible" }
        : { step: "ready", paymentMethod: action.paymentMethod };
    case "methodsFailed":
      return { step: "ineligible" };
    case "purchaseSucceeded":
      return { step: "success", bundleId: action.bundleId };
    case "sessionRequested":
    case "sessionCreated":
    case "sessionFailed":
      return reduceSessionAction(state, action);
    case "purchaseRequested":
    case "purchaseFailed":
    case "cancelled":
      return reducePurchaseAction(state, action);
  }
}

function errorKeyForPurchaseFailure(error: unknown): string {
  if (!(error instanceof ApiRequestError)) {
    return "errors.generic";
  }
  if (error.code === "THREE_D_SECURE_REQUIRED") {
    return "errors.threeDSecure";
  }
  if (error.code === "PAYMENT_DECLINED" || error.code === "PAYMENT_RETRYABLE") {
    return "errors.paymentDeclined";
  }
  return "errors.generic";
}

const paymentMethodLabel = (
  method: StoredPaymentMethod,
  t: (key: string, options?: Record<string, string>) => string,
): string => {
  if (method.brand != null && method.last4 != null) {
    return t("confirm.cardEndingIn", {
      brand: method.brand,
      last4: method.last4,
    });
  }
  return method.type;
};

export const PdfBundleCheckout = ({
  articleIds,
  recommId,
}: PdfBundleCheckoutProps) => {
  const { t } = useT("pdf-bundle");
  const [state, dispatch] = useReducer(reduceCheckout, { step: "checking" });

  useEffect(() => {
    let cancelled = false;
    getPaymentMethods()
      .then((methods) => {
        if (!cancelled) {
          dispatch({
            type: "methodsLoaded",
            paymentMethod: primaryStoredPaymentMethod(methods),
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          dispatch({ type: "methodsFailed" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBuyClick = () => {
    dispatch({ type: "sessionRequested" });
    postPdfCheckoutSession({ kind: "pdf", articleIds, recommId })
      .then((session) => {
        dispatch({
          type: "sessionCreated",
          pricing: session,
          sessionToken: session.sessionToken,
        });
      })
      .catch(() => {
        dispatch({ type: "sessionFailed", errorKey: "errors.generic" });
      });
  };

  const handleConfirmClick = (billingInfoId: string, sessionToken: string) => {
    dispatch({ type: "purchaseRequested" });
    callSubscribe({ payment: { type: "stored", billingInfoId } }, sessionToken)
      .then((response) => {
        dispatch({
          type: "purchaseSucceeded",
          bundleId: response.bundleId ?? null,
        });
      })
      .catch((error: unknown) => {
        dispatch({
          type: "purchaseFailed",
          errorKey: errorKeyForPurchaseFailure(error),
        });
      });
  };

  if (state.step === "checking") {
    return <p className="text-sm">{t("eligibility.checking")}</p>;
  }

  if (state.step === "ineligible") {
    return <p className="text-sm">{t("eligibility.addPaymentMethod")}</p>;
  }

  if (state.step === "success") {
    return (
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">{t("success.title")}</h2>
        <p className="text-sm">{t("success.description")}</p>
        {state.bundleId != null && (
          <Button asChild>
            <a href={pdfBundleDownloadPath(state.bundleId)} download>
              {t("success.download")}
            </a>
          </Button>
        )}
      </div>
    );
  }

  if (state.step === "confirm") {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t("confirm.title")}</h2>
        <p className="text-sm">
          {t("confirm.total")}: {formatCents(state.pricing.totalCents)}
        </p>
        <p className="text-sm">
          {t("confirm.chargedTo", {
            label: paymentMethodLabel(state.paymentMethod, t),
          })}
        </p>
        {state.errorKey != null && (
          <p className="text-sm" role="alert">
            {t(state.errorKey)}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            disabled={state.submitting}
            onClick={() =>
              handleConfirmClick(
                state.paymentMethod.billingInfoId,
                state.sessionToken,
              )
            }
          >
            {state.submitting ? t("confirm.processing") : t("confirm.confirm")}
          </Button>
          <Button
            disabled={state.submitting}
            onClick={() => dispatch({ type: "cancelled" })}
            variant="secondary"
          >
            {t("confirm.cancel")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {state.step === "ready" && state.errorKey != null && (
        <p className="text-sm" role="alert">
          {t(state.errorKey)}
        </p>
      )}
      <Button disabled={state.step === "creating"} onClick={handleBuyClick}>
        {state.step === "creating" ? t("cta.preparing") : t("cta.buy")}
      </Button>
    </div>
  );
};
