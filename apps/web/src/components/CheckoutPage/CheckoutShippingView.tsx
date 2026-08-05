"use client";

import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";
import { CheckoutAccountActionRow } from "@/components/CheckoutPage/CheckoutAccountActionRow";
import { LegalAgreement } from "@/components/PaymentSection/PaymentSection";
import { ShippingForm } from "@/components/ShippingForm/ShippingForm";
import type { EmailStatus } from "@/hooks/use-checkout";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";
import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";

export type CheckoutShippingViewProps = Readonly<{
  emailStatus: EmailStatus;
  planName: string;
  discountLabel?: string;
  countrySettings: ResolvedCheckoutCountrySettings;
  onSignInClick: () => void;
  onLogOut: () => void;
  onContinue: (data: ShippingFormData) => void;
}>;

export function CheckoutShippingView({
  emailStatus,
  planName,
  discountLabel,
  countrySettings,
  onSignInClick,
  onLogOut,
  onContinue,
}: CheckoutShippingViewProps) {
  return (
    <div className="flex w-full max-w-103 flex-col gap-10">
      <div className="flex flex-col gap-3">
        <CheckoutAccountActionRow
          emailStatus={emailStatus}
          onSignIn={onSignInClick}
          onLogOut={onLogOut}
        />
        <SubscriptionCard planName={planName} discountLabel={discountLabel} />
      </div>

      <div className="flex flex-col gap-6">
        <ShippingForm countrySettings={countrySettings} onSubmit={onContinue} />
        <LegalAgreement />
      </div>
    </div>
  );
}
