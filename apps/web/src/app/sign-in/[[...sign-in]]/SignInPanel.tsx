"use client";

import { useRouter } from "next/navigation";

import { SignInForm } from "@/components/SignInForm/SignInForm";

type SignInPanelProps = Readonly<{
  /** Resolved, validated path to send the user to once signed in. */
  destination: string;
}>;

/**
 * Page-level host for {@link SignInForm}: on completion it navigates to the
 * page the user came from (`?redirect_url=`), or the site root. A modal would
 * instead pass an `onSignInComplete` that closes the dialog.
 */
export function SignInPanel({ destination }: SignInPanelProps) {
  const router = useRouter();

  return (
    <SignInForm
      onSignInComplete={() => router.push(destination)}
      ssoRedirectUrl={destination}
    />
  );
}
