"use client";

import { useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import type {
  SignInFutureResource,
  SignUpFutureResource,
} from "@clerk/shared/types";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { runOperationCapturingError } from "@/lib/auth/clerk-error";
import { SSO_REDIRECT_PARAM } from "@/lib/auth/sso-redirect";

type SsoCallbackRunnerProps = Readonly<{
  destination: string;
}>;

function signInHandoffUrl(destination: string): string {
  const params = new URLSearchParams({ [SSO_REDIRECT_PARAM]: destination });
  return `/sign-in?${params.toString()}`;
}

async function finalizeSignIn(signIn: SignInFutureResource): Promise<boolean> {
  if (signIn.status !== "complete") {
    return false;
  }
  const finalized = await runOperationCapturingError(() => signIn.finalize());
  return finalized.ok;
}

async function finalizeSignUp(signUp: SignUpFutureResource): Promise<boolean> {
  if (signUp.status !== "complete") {
    return false;
  }
  const finalized = await runOperationCapturingError(() => signUp.finalize());
  return finalized.ok;
}

/**
 * Resolves whatever Clerk parked on the client when it sent the browser here,
 * and reports whether the visitor ended up with an active session.
 */
async function completeSso(
  signIn: SignInFutureResource,
  signUp: SignUpFutureResource,
): Promise<boolean> {
  if (await finalizeSignIn(signIn)) {
    return true;
  }

  // The provider account already belongs to a user: transfer into a sign-in.
  if (signUp.isTransferable) {
    const created = await runOperationCapturingError(() =>
      signIn.create({ transfer: true }),
    );
    return created.ok && finalizeSignIn(signIn);
  }

  // First time this provider account has been seen: transfer into a sign-up.
  if (signIn.isTransferable) {
    const created = await runOperationCapturingError(() =>
      signUp.create({ transfer: true }),
    );
    return created.ok && finalizeSignUp(signUp);
  }

  return finalizeSignUp(signUp);
}

/**
 * Completes an SSO round trip Clerk could not finish on its own and sends the
 * visitor to `destination` — the page the flow started from, which may be the
 * checkout or any page hosting the sign-in dialog. Anything Clerk cannot
 * resolve here (a second factor, a required password) hands off to `/sign-in`
 * carrying the same destination rather than stranding the visitor.
 */
export const SsoCallbackRunner = ({ destination }: SsoCallbackRunnerProps) => {
  const { loaded } = useClerk();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const router = useRouter();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!loaded || hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;

    const resolveSso = async () => {
      const signedIn = await completeSso(signIn, signUp);
      router.replace(signedIn ? destination : signInHandoffUrl(destination));
    };

    void resolveSso();
  }, [loaded, signIn, signUp, router, destination]);

  // Clerk mounts its bot-protection challenge here when a transfer signs up.
  return (
    <div
      id="clerk-captcha"
      data-testid="clerk-captcha"
      className="empty:hidden"
    />
  );
};
