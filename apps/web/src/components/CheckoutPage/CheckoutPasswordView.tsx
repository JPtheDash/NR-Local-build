"use client";

import { useState } from "react";

import { CheckoutInlineSignInView } from "@/components/CheckoutPage/CheckoutInlineSignInView";
import { useCheckout } from "@/hooks/use-checkout";

export function CheckoutPasswordView() {
  const {
    recognizedEmail,
    planName,
    discountLabel,
    handleSignedIn,
    handleSignIn,
  } = useCheckout();
  const [isBusy, setIsBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (recognizedEmail == null || planName == null) {
    return null;
  }

  return (
    <CheckoutInlineSignInView
      email={recognizedEmail}
      planName={planName}
      discountLabel={discountLabel}
      onSignInSuccess={handleSignedIn}
      onBack={handleSignIn}
      onError={setSubmitError}
      isBusy={isBusy}
      onSubmitStart={() => {
        setIsBusy(true);
        setSubmitError(null);
      }}
      onSubmitEnd={() => setIsBusy(false)}
      submitError={submitError}
    />
  );
}
