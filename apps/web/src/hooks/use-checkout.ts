import { createContext, use } from "react";

import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";

export type CheckoutStep =
  | "planSelection"
  | "accountEntry"
  | "payment"
  | "password"
  | "shipping"
  | "confirmation";

export type EmailStatus = "recognized" | "not-recognized" | "signed-in";

export type CheckoutAlert = Readonly<{
  variant: "declined" | "retryable" | "generic";
  message: string;
}>;

export type CheckoutContextValue = Readonly<{
  step: CheckoutStep;
  emailStatus: EmailStatus | null;
  sessionToken: string | null;
  recognizedEmail: string | null;
  planName: string | undefined;
  dueToday: string | undefined;
  dueTodayLoading: boolean;
  discountLabel: string | undefined;
  savedPaymentMethod: StoredPaymentMethod | null;
  isPurchaseDisabled: boolean;
  show3DS: boolean;
  threeDSActionToken: string | null;
  alert: CheckoutAlert | null;
  billingFirstName: string | null;
  billingLastName: string | null;
  billingEmail: string | null;
  countrySettings: ResolvedCheckoutCountrySettings;
  handleEmailLookup: (email: string) => Promise<void>;
  handleSignedIn: () => void;
  handleSignIn: () => void;
  handleLogOut: () => void;
  handlePurchase: (tokenId: string) => void;
  handleShippingSubmit: (data: ShippingFormData) => void;
  handle3DSSuccess: (resultToken: string) => void;
  handle3DSError: () => void;
}>;

export const CheckoutContext = createContext<CheckoutContextValue | null>(null);

export function useCheckout(): CheckoutContextValue {
  const ctx = use(CheckoutContext);
  if (ctx == null) {
    throw new Error("useCheckout must be used inside CheckoutProvider");
  }
  return ctx;
}
