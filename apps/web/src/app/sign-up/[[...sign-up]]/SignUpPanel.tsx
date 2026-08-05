"use client";

import { useRouter } from "next/navigation";

import { SignUpForm } from "@/components/SignUpForm/SignUpForm";

type SignUpPanelProps = Readonly<{
  /** Resolved, validated path to send the user to once signed up. */
  destination: string;
}>;

/**
 * Page-level host for {@link SignUpForm}: on completion it navigates to the
 * page the user came from (`?redirect_url=`), or the site root. A modal would
 * instead pass an `onSignUpComplete` that closes the dialog.
 */
export function SignUpPanel({ destination }: SignUpPanelProps) {
  const router = useRouter();

  return (
    <SignUpForm
      onSignUpComplete={() => router.push(destination)}
      ssoRedirectUrl={destination}
    />
  );
}
