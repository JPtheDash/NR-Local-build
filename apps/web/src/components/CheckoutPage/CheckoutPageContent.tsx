import { CheckoutProvider } from "@/components/CheckoutPage/CheckoutContext";
import { CheckoutStepRouter } from "@/components/CheckoutPage/CheckoutStepRouter";
import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";

type CheckoutPageContentProps = Readonly<{
  planCode: string;
  couponCode?: string;
  refParam?: string;
  daisyChainId?: string;
  requiresShipping?: boolean;
  returnUrl?: string;
  countrySettings: ResolvedCheckoutCountrySettings;
}>;

export const CheckoutPageContent = ({
  planCode,
  couponCode,
  refParam,
  daisyChainId,
  requiresShipping,
  returnUrl,
  countrySettings,
}: CheckoutPageContentProps) => (
  <CheckoutProvider
    planCode={planCode}
    couponCode={couponCode}
    refParam={refParam}
    daisyChainId={daisyChainId}
    requiresShipping={requiresShipping}
    returnUrl={returnUrl}
    countrySettings={countrySettings}
  >
    <CheckoutStepRouter />
  </CheckoutProvider>
);

CheckoutPageContent.displayName = "CheckoutPageContent";
