"use client";

import { useRouter } from "next/navigation";

import { LegalAgreement } from "@/components/PaymentSection/PaymentSection";
import { SignInForm } from "@/components/SignInForm/SignInForm";

type PaywallCreateAccountFormProps = Readonly<{
  headingText: string;
}>;

export function PaywallCreateAccountForm({
  headingText,
}: PaywallCreateAccountFormProps) {
  const router = useRouter();

  return (
    <div className="flex w-full max-w-102.5 flex-col items-center gap-6">
      <SignInForm
        headingAs="h2"
        headingText={headingText}
        hideSignUpLink
        onSignInComplete={() => router.refresh()}
      />
      <LegalAgreement />
    </div>
  );
}
