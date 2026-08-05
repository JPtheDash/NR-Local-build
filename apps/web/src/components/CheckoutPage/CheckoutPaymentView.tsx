"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Elements,
  RecurlyProvider,
  ThreeDSecureAction,
} from "@recurly/react-recurly";

import { CheckoutAccountActionRow } from "@/components/CheckoutPage/CheckoutAccountActionRow";
import { CheckoutAlert } from "@/components/CheckoutAlert/CheckoutAlert";
import { AmexPaymentIcon } from "@/components/icons/payment/amex-payment-icon";
import { ApplePayPaymentIcon } from "@/components/icons/payment/apple-pay-payment-icon";
import { DiscoverPaymentIcon } from "@/components/icons/payment/discover-payment-icon";
import { GooglePayPaymentIcon } from "@/components/icons/payment/google-pay-payment-icon";
import { MastercardPaymentIcon } from "@/components/icons/payment/mastercard-payment-icon";
import { PaypalPaymentIcon } from "@/components/icons/payment/paypal-payment-icon";
import { VisaPaymentIcon } from "@/components/icons/payment/visa-payment-icon";
import { Payment } from "@/components/Payment/Payment";
import { PaymentForm } from "@/components/PaymentForm/PaymentForm";
import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";
import { useCheckout } from "@/hooks/use-checkout";
import { env } from "@/env";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { cn } from "@/lib/cn";

const CHECKOUT_COLUMN_CLASS = "w-full max-w-103";

function PaymentBrandIcon({
  method,
}: Readonly<{ method: StoredPaymentMethod }>) {
  if (method.type === "apple_pay") {
    return <ApplePayPaymentIcon />;
  }
  if (method.type === "google_pay") {
    return <GooglePayPaymentIcon />;
  }
  if (method.type === "paypal") {
    return <PaypalPaymentIcon />;
  }
  if (method.brand === "visa") {
    return <VisaPaymentIcon />;
  }
  if (method.brand === "mastercard") {
    return <MastercardPaymentIcon />;
  }
  if (method.brand === "amex") {
    return <AmexPaymentIcon />;
  }
  if (method.brand === "discover") {
    return <DiscoverPaymentIcon />;
  }
  return null;
}

function CheckoutPaymentContent() {
  const {
    planName,
    discountLabel,
    dueToday,
    alert,
    handlePurchase,
    emailStatus,
    handleSignIn,
    handleLogOut,
  } = useCheckout();

  return (
    <div
      className={cn("flex w-full flex-col gap-10", CHECKOUT_COLUMN_CLASS)}
      data-testid="checkout-payment-view"
    >
      <div className="flex flex-col gap-3">
        {emailStatus != null && (
          <CheckoutAccountActionRow
            emailStatus={emailStatus}
            onSignIn={handleSignIn}
            onLogOut={handleLogOut}
          />
        )}
        <SubscriptionCard
          planName={planName ?? ""}
          discountLabel={discountLabel}
        />
      </div>

      <div className="flex flex-col gap-6">
        {alert != null && (
          <CheckoutAlert
            visible
            variant={alert.variant}
            message={alert.message}
          />
        )}

        <PaymentForm
          showExpressCheckout
          showTotalPrice={dueToday != null}
          showPurchaseButton
          showLegalText
          onPurchase={handlePurchase}
          onChangePaymentMethod={() => {}}
          onSkip={() => {}}
        />
      </div>
    </div>
  );
}

function subscribeToRecurlyScript(callback: () => void) {
  const script = document.querySelector<HTMLScriptElement>(
    'script[src*="recurly.js"]',
  );
  if (script == null) {
    return () => {};
  }
  script.addEventListener("load", callback);
  return () => script.removeEventListener("load", callback);
}

function getRecurlySnapshot() {
  return "recurly" in window;
}

function CheckoutThreeDSecureAction({
  actionTokenId,
  onSuccess,
  onError,
}: Readonly<{
  actionTokenId: string;
  onSuccess: (resultToken: string) => void;
  onError: () => void;
}>) {
  return (
    <ThreeDSecureAction
      actionTokenId={actionTokenId}
      onToken={(token) => onSuccess(token.id)}
      onError={() => onError()}
    />
  );
}

export function CheckoutPaymentView() {
  const {
    savedPaymentMethod,
    isPurchaseDisabled,
    show3DS,
    threeDSActionToken,
    handlePurchase,
    handle3DSSuccess,
    handle3DSError,
  } = useCheckout();

  const [useNewCard, setUseNewCard] = useState(false);

  const recurlyReady = useSyncExternalStore(
    subscribeToRecurlyScript,
    getRecurlySnapshot,
    () => false,
  );

  const savedMethod =
    !useNewCard && savedPaymentMethod?.last4 != null
      ? savedPaymentMethod
      : null;

  if (savedMethod != null) {
    return (
      <>
        <Payment
          savedPaymentMethod={{
            last4: savedMethod.last4 ?? "",
            brandIcon: <PaymentBrandIcon method={savedMethod} />,
          }}
          onChangePaymentMethod={() => setUseNewCard(true)}
          onPurchase={() => handlePurchase("")}
          disabled={isPurchaseDisabled}
        />
        {recurlyReady && show3DS && threeDSActionToken != null && (
          <RecurlyProvider publicKey={env.NEXT_PUBLIC_RECURLY_PUBLIC_KEY}>
            <Elements>
              <CheckoutThreeDSecureAction
                actionTokenId={threeDSActionToken}
                onSuccess={handle3DSSuccess}
                onError={handle3DSError}
              />
            </Elements>
          </RecurlyProvider>
        )}
      </>
    );
  }

  if (!recurlyReady) {
    return null;
  }

  return (
    <RecurlyProvider publicKey={env.NEXT_PUBLIC_RECURLY_PUBLIC_KEY}>
      <Elements>
        <CheckoutPaymentContent />
        {show3DS && threeDSActionToken != null && (
          <CheckoutThreeDSecureAction
            actionTokenId={threeDSActionToken}
            onSuccess={handle3DSSuccess}
            onError={handle3DSError}
          />
        )}
      </Elements>
    </RecurlyProvider>
  );
}
