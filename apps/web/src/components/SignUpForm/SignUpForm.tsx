"use client";
import { useClerk, useSignUp } from "@clerk/nextjs";
import type { SyntheticEvent } from "react";
import { useEffect, useReducer, useRef, useState } from "react";

import { OTP_LENGTH } from "@/components/SignInForm/auth-form-constants";
import type { AuthHeadingElement } from "@/components/SignInForm/auth-form-constants";
import type { ClerkOperationResult } from "@/lib/auth/clerk-error";
import {
  SESSION_EXISTS_CODE,
  clerkOutcomeHasCode,
  runOperationCapturingError,
  stayOnPage,
} from "@/lib/auth/clerk-error";
import { buildSsoCallbackUrl } from "@/lib/auth/sso-redirect";
import { useT } from "next-i18next/client";

import { EmailVerificationView } from "./EmailVerificationView";
import type { OAuthStrategy } from "./sign-up-form-reducer";
import { formReducer, initialFormState } from "./sign-up-form-reducer";
import { SignUpFormView } from "./SignUpFormView";

export type SignUpFormProps = Readonly<{
  /**
   * Heading tag for each step's title. Pass `"h2"` when embedding the form in
   * a modal or dialog whose own title is the page's primary heading. Defaults
   * to `"h1"`.
   */
  headingAs?: AuthHeadingElement;
  /**
   * Called once the credentials sign-up (and any required email-verification
   * step) completes and the session is active. Use it to redirect on a full
   * page, or to close the dialog when the form is embedded in a modal.
   * OAuth/SSO sign-up does not invoke this; it completes with a full-page
   * redirect to `ssoRedirectUrl`.
   */
  onSignUpComplete?: () => void;
  /**
   * Where Clerk sends the browser after a successful OAuth/SSO sign-up.
   * Defaults to `"/"`.
   */
  ssoRedirectUrl?: string;
  /** Pre-fills the email field — e.g. an address carried over from sign-in. */
  initialEmail?: string;
  /** Explanatory line under the heading; see `SignUpFormView`. */
  notice?: string;
  /** Returns to sign-in in place; see `SignUpFormView`. */
  onBackToSignIn?: () => void;
}>;

export function SignUpForm({
  headingAs = "h1",
  onSignUpComplete,
  ssoRedirectUrl = "/",
  initialEmail = "",
  notice,
  onBackToSignIn,
}: SignUpFormProps = {}) {
  const { signUp, fetchStatus } = useSignUp();
  const { signOut } = useClerk();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [state, dispatch] = useReducer(formReducer, initialFormState);
  const { t } = useT("sign-up");

  // `signUp.sso()` only works on the instance Clerk hands back *after* reset().
  // `preResetSignUpRef` records the instance we reset so we can detect when
  // Clerk has handed back the new one; `ssoTriggerRef` holds a one-shot
  // resolver the click handler is awaiting so it can pick up that fresh
  // instance from the next render.
  const preResetSignUpRef = useRef<typeof signUp | null>(null);
  const ssoTriggerRef = useRef<((newSignUp: typeof signUp) => void) | null>(
    null,
  );
  // Guards the one-shot sign-out-and-retry used when an existing session
  // blocks SSO, so a persistent `session_exists` surfaces an error rather
  // than looping.
  const ssoSignOutRetriedRef = useRef(false);

  const isBusy = fetchStatus === "fetching" || state.status.kind !== "idle";

  // Runs a Clerk sign-up operation, treating both a thrown error and a
  // returned `{ error }` as failure. When the failure is `session_exists` — an
  // existing session blocking the sign-up while the Clerk instance is in
  // single-session mode — the current user is signed out and the operation is
  // retried once. Dispatches `fail` and resolves to `false` when the
  // operation ultimately fails.
  async function runWithErrorHandling(
    operation: () => Promise<ClerkOperationResult>,
    errorMessage: string,
  ): Promise<boolean> {
    let outcome = await runOperationCapturingError(operation);

    if (clerkOutcomeHasCode(outcome, SESSION_EXISTS_CODE)) {
      await signOut(stayOnPage);
      outcome = await runOperationCapturingError(operation);
    }

    if (!outcome.ok) {
      dispatch({ type: "fail", message: errorMessage });
      return false;
    }
    return true;
  }

  // Bridges the React render that arrives between `signUp.reset()` resolving
  // and the click handler being able to invoke `signUp.sso()`: Clerk only
  // hands back the new `signUp` instance on the next render, so the click
  // handler parks on a promise that this effect resolves once the new
  // instance shows up. The effect itself only resolves a promise — no
  // dispatch — so the SSO outcome chain stays in `handleSsoSignUp`.
  //
  // To test: input an email/password > click "Continue" > click "Continue
  // with Google" > observe that the Google SSO flow proceeds.
  useEffect(() => {
    if (state.status.kind !== "sso-ready") {
      return;
    }
    if (signUp === preResetSignUpRef.current) {
      return;
    }
    const trigger = ssoTriggerRef.current;
    if (trigger == null) {
      return;
    }
    ssoTriggerRef.current = null;
    trigger(signUp);
  }, [state.status, signUp]);

  // Turns a `complete` sign-up into an active session, then hands control to
  // the host (page redirect, or modal close). Returns `false` when the
  // sign-up is not yet complete, so callers can branch to the next step.
  async function finalizeIfComplete(): Promise<boolean> {
    if (signUp.status !== "complete") {
      return false;
    }

    const finalized = await runWithErrorHandling(
      () => signUp.finalize(),
      t("genericError"),
    );

    if (finalized) {
      dispatch({ type: "submitEnd" });
      onSignUpComplete?.();
    }

    return true;
  }

  async function handleCredentialsSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!password || !email.trim()) {
      return;
    }

    dispatch({ type: "submitStart" });

    const submitted = await runWithErrorHandling(
      () => signUp.password({ emailAddress: email.trim(), password }),
      t("genericError"),
    );
    if (!submitted) {
      return;
    }

    // Instances without email verification finalize in one shot — let the
    // host (page redirect, modal close) take over immediately.
    if (await finalizeIfComplete()) {
      return;
    }

    // Email verification required: send a code and advance to the OTP step.
    // `unverifiedFields` may be absent on older SDK shapes — treat it as a
    // missing-requirements signal rather than failing the call.
    const unverified = signUp.unverifiedFields ?? [];
    if (
      signUp.status === "missing_requirements" &&
      unverified.includes("email_address")
    ) {
      const sent = await runWithErrorHandling(
        () => signUp.verifications.sendEmailCode(),
        t("codeSendError"),
      );
      if (!sent) {
        return;
      }
      setCode("");
      dispatch({ type: "goToStep", step: "emailVerification" });
      return;
    }

    // Any other terminal state here (e.g. an unexpected missing requirement
    // we don't yet collect) is outside this flow — surface a generic error
    // rather than leaving the user on a form that looks like it succeeded.
    dispatch({ type: "fail", message: t("genericError") });
  }

  async function handleEmailCodeSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (code.length < OTP_LENGTH) {
      dispatch({
        type: "fail",
        message: t("codeIncompleteError", { length: OTP_LENGTH }),
      });
      return;
    }

    dispatch({ type: "submitStart" });

    const verified = await runWithErrorHandling(
      () => signUp.verifications.verifyEmailCode({ code }),
      t("codeError"),
    );
    if (!verified) {
      return;
    }

    if (await finalizeIfComplete()) {
      return;
    }

    // Verification succeeded but the sign-up still isn't `complete` — the
    // instance is asking for something we don't collect here. Treat as a
    // generic failure rather than stalling.
    dispatch({ type: "fail", message: t("genericError") });
  }

  async function handleEmailCodeResend() {
    dispatch({ type: "submitStart" });
    const sent = await runWithErrorHandling(
      () => signUp.verifications.sendEmailCode(),
      t("codeSendError"),
    );
    if (sent) {
      dispatch({ type: "submitEnd" });
    }
  }

  async function handleSsoSignUp(
    strategy: OAuthStrategy,
    errorMessage: string,
  ) {
    dispatch({ type: "ssoResetStart", strategy, errorMessage });
    preResetSignUpRef.current = signUp;

    // Park here until the SSO-bridge effect tells us the new `signUp`
    // instance has arrived via the next render.
    const newSignUpArrived = new Promise<typeof signUp>((resolve) => {
      ssoTriggerRef.current = resolve;
    });

    let freshSignUp: typeof signUp;
    try {
      await signUp.reset();
      dispatch({ type: "ssoReady", strategy, errorMessage });
      freshSignUp = await newSignUpArrived;
    } catch {
      ssoTriggerRef.current = null;
      dispatch({ type: "fail", message: errorMessage });
      return;
    }

    const outcome = await runOperationCapturingError(() =>
      freshSignUp.sso({
        strategy,
        redirectUrl: ssoRedirectUrl,
        redirectCallbackUrl: buildSsoCallbackUrl(ssoRedirectUrl),
      }),
    );

    if (outcome.ok) {
      dispatch({ type: "ssoEnd" });
      return;
    }

    // An existing session blocks the sign-up while the Clerk instance is in
    // single-session mode (`session_exists`). Sign the current user out and
    // retry the SSO flow once, so they can sign up with a different account.
    if (
      !ssoSignOutRetriedRef.current &&
      clerkOutcomeHasCode(outcome, SESSION_EXISTS_CODE)
    ) {
      ssoSignOutRetriedRef.current = true;
      await signOut(stayOnPage);
      void handleSsoSignUp(strategy, errorMessage);
      return;
    }

    dispatch({ type: "fail", message: errorMessage });
  }

  function handleGoogleSignUp() {
    // A fresh user-initiated attempt gets a fresh sign-out-retry budget.
    ssoSignOutRetriedRef.current = false;
    void handleSsoSignUp("oauth_google", t("googleError"));
  }

  function handleAppleSignUp() {
    ssoSignOutRetriedRef.current = false;
    void handleSsoSignUp("oauth_apple", t("appleError"));
  }

  if (state.step === "emailVerification") {
    return (
      <EmailVerificationView
        email={email}
        code={code}
        onCodeChange={setCode}
        onSubmit={(e) => void handleEmailCodeSubmit(e)}
        onResend={() => void handleEmailCodeResend()}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs === "h1" ? "h2" : headingAs}
      />
    );
  }

  return (
    <SignUpFormView
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={(e) => void handleCredentialsSubmit(e)}
      onGoogleSignUp={handleGoogleSignUp}
      onAppleSignUp={handleAppleSignUp}
      isBusy={isBusy}
      submitError={state.submitError}
      headingAs={headingAs}
      notice={notice}
      onBackToSignIn={onBackToSignIn}
    />
  );
}
