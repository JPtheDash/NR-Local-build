"use client";

import Link from "next/link";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { SignInForm } from "@/components/SignInForm/SignInForm";
import { CheckoutPlanSummary } from "@/components/CheckoutPage/CheckoutPlanSummary";
import { useCheckout } from "@/hooks/use-checkout";
import { currentPagePath } from "@/lib/auth/sso-redirect";
import { Separator } from "@/components/ui/separator/separator";

export function CheckoutAccountEntryView() {
  const { t } = useT("subscription");
  const { planName, discountLabel, handleEmailLookup, handleSignedIn } =
    useCheckout();

  // Relative, so the plan/coupon query survives same-origin validation.
  const ssoRedirectUrl = currentPagePath();

  return (
    <div className="flex w-full max-w-102.5 flex-col items-center gap-10">
      <CheckoutPlanSummary planName={planName} discountLabel={discountLabel} />

      <SignInForm
        headingAs="h1"
        headingText={t("accountEntry.formTitle")}
        emailPlaceholder={t("accountEntry.emailPlaceholder")}
        hideSignUpLink
        onEmailSubmit={handleEmailLookup}
        onSignInComplete={handleSignedIn}
        ssoRedirectUrl={ssoRedirectUrl}
      />

      <div className="flex w-full flex-col gap-6">
        <Separator decorative />
        <p className="body-xs-regular text-text-base-secondary">
          <Trans
            i18nKey="payment.legalAgreement"
            ns="subscription"
            components={[
              <span key="0" />,
              <Link key="1" href="/terms-of-sale" className="underline">
                {"Terms of Sale"}
              </Link>,
              <Link key="2" href="/terms-of-service" className="underline">
                {"Terms of Service"}
              </Link>,
              <Link key="3" href="/privacy-policy" className="underline">
                {"Privacy Policy"}
              </Link>,
            ]}
          />
        </p>
      </div>
    </div>
  );
}
