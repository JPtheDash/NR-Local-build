"use client";

import { CheckoutAccountEntryView } from "@/components/CheckoutPage/CheckoutAccountEntryView";
import { CheckoutConfirmationView } from "@/components/CheckoutPage/CheckoutConfirmationView";
import { CheckoutPasswordView } from "@/components/CheckoutPage/CheckoutPasswordView";
import { CheckoutPaymentView } from "@/components/CheckoutPage/CheckoutPaymentView";
import { CheckoutShippingView } from "@/components/CheckoutPage/CheckoutShippingView";
import { useCheckout } from "@/hooks/use-checkout";

function CheckoutStepContent() {
  const {
    step,
    emailStatus,
    planName,
    discountLabel,
    countrySettings,
    handleSignIn,
    handleLogOut,
    handleShippingSubmit,
  } = useCheckout();

  if (step === "shipping") {
    return (
      <CheckoutShippingView
        emailStatus={emailStatus ?? "not-recognized"}
        planName={planName ?? ""}
        discountLabel={discountLabel}
        countrySettings={countrySettings}
        onSignInClick={handleSignIn}
        onLogOut={handleLogOut}
        onContinue={handleShippingSubmit}
      />
    );
  }

  if (step === "confirmation") {
    return <CheckoutConfirmationView />;
  }

  if (step === "password") {
    return <CheckoutPasswordView />;
  }

  if (step === "payment") {
    return <CheckoutPaymentView />;
  }

  return <CheckoutAccountEntryView />;
}

export function CheckoutStepRouter() {
  return (
    <main className="flex flex-col items-center gap-10 pt-10 pb-24 md:pb-12">
      <CheckoutStepContent />
    </main>
  );
}
