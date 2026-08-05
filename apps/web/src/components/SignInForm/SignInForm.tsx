/* eslint-disable max-lines */
"use client";
import { useClerk, useSignIn } from "@clerk/nextjs";
import Link from "next/link";
import type { SyntheticEvent } from "react";
import { useEffect, useReducer, useRef, useState } from "react";

import { AppleIcon } from "@/components/icons/apple";
import { GoogleIcon } from "@/components/icons/google";
import { MailIcon } from "@/components/icons/mail";
import { Button } from "@/components/Button/Button";
import type {
  ClerkOperationOutcome,
  ClerkOperationResult,
} from "@/lib/auth/clerk-error";
import {
  IDENTIFIER_NOT_FOUND_CODE,
  SESSION_EXISTS_CODE,
  clerkOutcomeHasCode,
  runOperationCapturingError,
  stayOnPage,
} from "@/lib/auth/clerk-error";
import { buildSsoCallbackUrl, currentPagePath } from "@/lib/auth/sso-redirect";
import { cn } from "@/lib/cn";
import { SignUpForm } from "@/components/SignUpForm/SignUpForm";
import { useT } from "next-i18next/client";

import { OTP_LENGTH } from "./auth-form-constants";
import type { AuthHeadingElement } from "./auth-form-constants";
import {
  AuthHeading,
  AuthOtpInput,
  AuthShell,
  AuthTextField,
} from "./auth-form-fields";
import type { OAuthStrategy } from "./sign-in-form-reducer";
import { formReducer, initialFormState } from "./sign-in-form-reducer";

/** Seconds the "Resend" control stays disabled after a code is sent. */
const RESEND_COOLDOWN_SECONDS = 60;

type SignInFormViewProps = {
  email: string;
  onEmailChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onGoogleSignIn: () => void;
  onAppleSignIn: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
  headingText?: string;
  emailPlaceholder?: string;
  hideSignUpLink?: boolean;
};

export function SignInFormView({
  email,
  onEmailChange,
  onSubmit,
  onGoogleSignIn,
  onAppleSignIn,
  isBusy,
  submitError,
  headingAs,
  headingText,
  emailPlaceholder,
  hideSignUpLink,
}: Readonly<SignInFormViewProps>) {
  const { t } = useT("sign-in");

  return (
    <AuthShell>
      <AuthHeading as={headingAs}>{headingText ?? t("formTitle")}</AuthHeading>

      <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
        <AuthTextField
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
          error={submitError}
          placeholder={emailPlaceholder}
          data-testid="signin-email-input"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isBusy}
          data-testid="signin-email-continue"
        >
          {t("continueButton")}
        </Button>
      </form>

      <div className={cn("border-border-input-default", "w-full border-t")} />

      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-3">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<GoogleIcon className="size-4 shrink-0" />}
            onClick={onGoogleSignIn}
            disabled={isBusy}
            className="py-3"
          >
            <span className="mt-px">{t("continueWithGoogle")}</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<AppleIcon className="shrink-0" />}
            onClick={onAppleSignIn}
            disabled={isBusy}
            className="py-3"
          >
            <span className="mt-px">{t("continueWithApple")}</span>
          </Button>
        </div>

        {!hideSignUpLink && (
          <div className="flex items-center justify-center gap-1">
            <span className="body-xs-regular whitespace-nowrap">
              {t("firstTimePrompt")}
            </span>
            <Button variant="tertiary" size="sm" asChild>
              <Link href="/sign-up">{t("createAccount")}</Link>
            </Button>
          </div>
        )}
      </div>
    </AuthShell>
  );
}

type PasswordFormViewProps = {
  password: string;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onForgotPassword: () => void;
  onUseAnotherMethod: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
};

export function PasswordFormView({
  password,
  onPasswordChange,
  onSubmit,
  onForgotPassword,
  onUseAnotherMethod,
  isBusy,
  submitError,
  headingAs,
}: Readonly<PasswordFormViewProps>) {
  const { t } = useT("sign-in");

  return (
    <AuthShell>
      <AuthHeading as={headingAs}>{t("passwordFormTitle")}</AuthHeading>

      <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
        <AuthTextField
          label={t("passwordLabel")}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          required
          error={submitError}
          labelTrailing={
            <Button
              variant="tertiary"
              size="sm"
              onClick={onForgotPassword}
              disabled={isBusy}
            >
              {t("forgotPassword")}
            </Button>
          }
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isBusy}
        >
          {t("continueButton")}
        </Button>
      </form>

      <Button
        variant="tertiary"
        size="sm"
        onClick={onUseAnotherMethod}
        disabled={isBusy}
      >
        {t("useAnotherMethod")}
      </Button>
    </AuthShell>
  );
}

type UseAnotherMethodViewProps = {
  email: string;
  onGoogleSignIn: () => void;
  onAppleSignIn: () => void;
  onEmailCode: () => void;
  onBack: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
};

export function UseAnotherMethodView({
  email,
  onGoogleSignIn,
  onAppleSignIn,
  onEmailCode,
  onBack,
  isBusy,
  submitError,
  headingAs,
}: Readonly<UseAnotherMethodViewProps>) {
  const { t } = useT("sign-in");

  return (
    <AuthShell>
      <AuthHeading as={headingAs}>{t("useAnotherMethod")}</AuthHeading>

      <div className="flex w-full flex-col items-center gap-4">
        <Button
          variant="secondary"
          size="md"
          fullWidth
          leftIcon={<GoogleIcon className="size-4 shrink-0" />}
          onClick={onGoogleSignIn}
          disabled={isBusy}
        >
          {t("continueWithGoogle")}
        </Button>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          leftIcon={<AppleIcon className="size-4 shrink-0" />}
          onClick={onAppleSignIn}
          disabled={isBusy}
        >
          {t("continueWithApple")}
        </Button>

        <Button
          variant="secondary"
          size="md"
          fullWidth
          leftIcon={<MailIcon className="size-4 shrink-0" />}
          onClick={onEmailCode}
          disabled={isBusy}
          className="py-3"
        >
          <span className="mt-px">{t("emailCodeButton", { email })}</span>
        </Button>

        {submitError != null && (
          <p
            role="alert"
            className="body-xs-regular text-text-base-destructive"
          >
            {submitError}
          </p>
        )}

        <Button variant="tertiary" size="sm" onClick={onBack} disabled={isBusy}>
          {t("backButton")}
        </Button>
      </div>
    </AuthShell>
  );
}

type CheckEmailViewProps = {
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onResend: () => void;
  onUseAnotherMethod: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
  /**
   * Explanatory line under the heading for codes the user did not ask for
   * (e.g. new-device verification), so the unprompted email makes sense.
   */
  notice?: string;
};

export function CheckEmailView({
  code,
  onCodeChange,
  onSubmit,
  onResend,
  onUseAnotherMethod,
  isBusy,
  submitError,
  headingAs,
  notice,
}: Readonly<CheckEmailViewProps>) {
  const { t } = useT("sign-in");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const formRef = useRef<HTMLFormElement>(null);
  const hasError = submitError != null && submitError !== "";

  // Tick the resend cooldown down to zero, one second at a time.
  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((seconds) => seconds - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  function handleOtpComplete() {
    if (isBusy) {
      return;
    }
    formRef.current?.requestSubmit();
  }

  function handleResend() {
    onResend();
    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
  }

  return (
    <AuthShell>
      <div className="flex w-full flex-col gap-2 text-center">
        <AuthHeading as={headingAs}>{t("formTitle")}</AuthHeading>
        {notice != null && (
          <p className="body-xs-regular text-text-base-secondary">{notice}</p>
        )}
        <p className="body-xs-regular text-text-base-secondary">
          {t("requiredFields")}
        </p>
      </div>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        className="flex w-full flex-col items-center gap-4"
      >
        <AuthOtpInput
          value={code}
          onChange={onCodeChange}
          onComplete={handleOtpComplete}
          label={t("verificationCodeLabel")}
          disabled={isBusy}
          invalid={hasError}
        />

        <div className="flex items-center gap-1">
          <span className="body-xs-regular text-text-base-secondary">
            {t("resendPrompt")}
          </span>
          <Button
            variant="tertiary"
            size="sm"
            onClick={handleResend}
            disabled={isBusy || secondsLeft > 0}
          >
            {secondsLeft > 0
              ? t("resendCountdown", { seconds: secondsLeft })
              : t("resendButton")}
          </Button>
        </div>

        {hasError && (
          <p
            role="alert"
            className="body-xs-regular text-text-base-destructive"
          >
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isBusy}
        >
          {t("continueButton")}
        </Button>
      </form>

      <Button
        variant="tertiary"
        size="sm"
        onClick={onUseAnotherMethod}
        disabled={isBusy}
      >
        {t("useAnotherMethod")}
      </Button>
    </AuthShell>
  );
}

type NewPasswordFormViewProps = {
  password: string;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
};

export function NewPasswordFormView({
  password,
  onPasswordChange,
  onSubmit,
  isBusy,
  submitError,
  headingAs,
}: Readonly<NewPasswordFormViewProps>) {
  const { t } = useT("sign-in");

  return (
    <AuthShell>
      <AuthHeading as={headingAs}>{t("newPasswordTitle")}</AuthHeading>

      <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
        <AuthTextField
          label={t("newPasswordLabel")}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          required
          error={submitError}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isBusy}
        >
          {t("continueButton")}
        </Button>
      </form>
    </AuthShell>
  );
}

export type SignInFormProps = Readonly<{
  /**
   * Heading tag for each step's title. Pass `"h2"` when embedding the form in
   * a modal or dialog whose own title is the page's primary heading. Defaults
   * to `"h1"`.
   */
  headingAs?: AuthHeadingElement;
  /**
   * Called once an in-page sign-in completes and the session is active —
   * covering the password, email-code, and password-reset flows. Use it to
   * redirect on a full page, or to close the dialog when the form is embedded
   * in a modal. OAuth/SSO sign-in does not invoke this; it completes with a
   * full-page redirect to `ssoRedirectUrl`.
   */
  onSignInComplete?: () => void;
  /**
   * Where Clerk sends the browser after a successful OAuth/SSO sign-in.
   * Defaults to the page the user started the SSO flow from.
   */
  ssoRedirectUrl?: string;
  /**
   * Replaces the default Clerk sign-in create call on the email step. When
   * provided, the form submits the email to this handler instead of starting
   * a Clerk sign-in. The handler is responsible for all subsequent navigation;
   * if it throws, the form shows a generic error.
   */
  onEmailSubmit?: (email: string) => Promise<void>;
  /** Overrides the default heading text on the email step. */
  headingText?: string;
  /** Placeholder for the email input on the email step. */
  emailPlaceholder?: string;
  /** Hides the "First time? Create account" link. Use in contexts where sign-up is handled separately. */
  hideSignUpLink?: boolean;
}>;

export function SignInForm({
  headingAs = "h1",
  onSignInComplete,
  ssoRedirectUrl,
  onEmailSubmit,
  headingText,
  emailPlaceholder,
  hideSignUpLink,
}: SignInFormProps = {}) {
  const { signIn, fetchStatus } = useSignIn();
  const { signOut } = useClerk();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [state, dispatch] = useReducer(formReducer, initialFormState);
  const { t } = useT("sign-in");

  // `signIn.sso()` only works on the instance Clerk hands back *after* reset().
  // `preResetSignInRef` records the instance we reset so we can detect when
  // Clerk has handed back the new one; `ssoTriggerRef` holds a one-shot
  // resolver the click handler is awaiting so it can pick up that fresh
  // instance from the next render.
  const preResetSignInRef = useRef<typeof signIn | null>(null);
  const ssoTriggerRef = useRef<((newSignIn: typeof signIn) => void) | null>(
    null,
  );
  // Guards the one-shot sign-out-and-retry used when an existing session
  // blocks SSO, so a persistent `session_exists` surfaces an error rather
  // than looping.
  const ssoSignOutRetriedRef = useRef(false);

  const isBusy = fetchStatus === "fetching" || state.status.kind !== "idle";

  // Runs a Clerk sign-in operation, treating both a thrown error and a
  // returned `{ error }` as failure. When the failure is `session_exists` — an
  // existing session blocking the sign-in while the Clerk instance is in
  // single-session mode — the current user is signed out and the operation is
  // retried once, so they can sign in as a different account. Returns the
  // outcome so callers can branch on the failure's code.
  async function runWithSessionRetry(
    operation: () => Promise<ClerkOperationResult>,
  ): Promise<ClerkOperationOutcome> {
    const outcome = await runOperationCapturingError(operation);

    if (clerkOutcomeHasCode(outcome, SESSION_EXISTS_CODE)) {
      await signOut(stayOnPage);
      return runOperationCapturingError(operation);
    }

    return outcome;
  }

  // `runWithSessionRetry` for the callers that treat every failure the same:
  // dispatches `fail` and resolves to `false` when the operation fails.
  async function runWithErrorHandling(
    operation: () => Promise<ClerkOperationResult>,
    errorMessage: string,
  ): Promise<boolean> {
    const outcome = await runWithSessionRetry(operation);

    if (!outcome.ok) {
      dispatch({ type: "fail", message: errorMessage });
      return false;
    }
    return true;
  }

  // Bridges the React render that arrives between `signIn.reset()` resolving
  // and the click handler being able to invoke `signIn.sso()`: Clerk only
  // hands back the new `signIn` instance on the next render, so the click
  // handler parks on a promise that this effect resolves once the new
  // instance shows up. The effect itself only resolves a promise — no
  // dispatch — so the SSO outcome chain stays in `handleSsoSignIn`.
  //
  // To test: input an email > click "Continue" > "Use another method" >
  // "Continue with Google" > observe that the Google SSO flow proceeds.
  useEffect(() => {
    if (state.status.kind !== "sso-ready") {
      return;
    }
    if (signIn === preResetSignInRef.current) {
      return;
    }
    const trigger = ssoTriggerRef.current;
    if (trigger == null) {
      return;
    }
    ssoTriggerRef.current = null;
    trigger(signIn);
  }, [state.status, signIn]);

  // Turns a `complete` sign-in into an active session. Returns `false` when
  // the sign-in is not yet complete, so callers can branch to the next step.
  // `runWithErrorHandling` covers the `session_exists` sign-out-and-retry.
  async function finalizeIfComplete(): Promise<boolean> {
    if (signIn.status !== "complete") {
      return false;
    }

    const finalized = await runWithErrorHandling(
      () => signIn.finalize(),
      t("genericError"),
    );

    if (finalized) {
      dispatch({ type: "submitEnd" });
      // Hand control back to the host (page redirect, or modal close).
      onSignInComplete?.();
    }

    return true;
  }

  async function handleEmailSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) {
      return;
    }

    dispatch({ type: "submitStart" });

    if (onEmailSubmit != null) {
      try {
        await onEmailSubmit(email.trim());
      } catch {
        dispatch({ type: "fail", message: t("genericError") });
      }
      return;
    }

    const created = await runWithSessionRetry(() =>
      signIn.create({ identifier: email.trim() }),
    );
    if (!created.ok) {
      // No account for that address — registration, not a dead end.
      if (clerkOutcomeHasCode(created, IDENTIFIER_NOT_FOUND_CODE)) {
        dispatch({ type: "goToStep", step: "register" });
        return;
      }
      dispatch({ type: "fail", message: t("genericError") });
      return;
    }

    // A password-protected account needs a first factor — advance to the
    // password screen unless Clerk already completed the sign-in.
    if (await finalizeIfComplete()) {
      return;
    }

    dispatch({ type: "goToStep", step: "password" });
  }

  async function handlePasswordSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!password) {
      return;
    }

    dispatch({ type: "submitStart" });

    const verified = await runWithErrorHandling(
      () => signIn.password({ password }),
      t("passwordError"),
    );
    if (!verified) {
      return;
    }

    if (await finalizeIfComplete()) {
      return;
    }

    // Clerk's Client Trust feature holds a correct password on a new device
    // until a second factor is verified; both statuses resolve with an
    // emailed code. https://clerk.com/docs/guides/secure/client-trust
    if (
      signIn.status === "needs_client_trust" ||
      signIn.status === "needs_second_factor"
    ) {
      const sent = await runWithErrorHandling(
        () => signIn.mfa.sendEmailCode(),
        t("codeSendError"),
      );
      if (!sent) {
        return;
      }

      setCode("");
      dispatch({ type: "goToStep", step: "clientTrust" });
      return;
    }

    dispatch({ type: "fail", message: t("genericError") });
  }

  async function handleClientTrustCodeSubmit(
    e: SyntheticEvent<HTMLFormElement>,
  ) {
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
      () => signIn.mfa.verifyEmailCode({ code }),
      t("codeError"),
    );
    if (!verified) {
      return;
    }

    if (await finalizeIfComplete()) {
      return;
    }

    dispatch({ type: "fail", message: t("genericError") });
  }

  async function handleClientTrustResend() {
    dispatch({ type: "submitStart" });
    const sent = await runWithErrorHandling(
      () => signIn.mfa.sendEmailCode(),
      t("codeSendError"),
    );
    if (sent) {
      dispatch({ type: "submitEnd" });
    }
  }

  async function handleForgotPassword() {
    dispatch({ type: "submitStart" });

    const sent = await runWithErrorHandling(
      () => signIn.resetPasswordEmailCode.sendCode(),
      t("codeSendError"),
    );
    if (!sent) {
      return;
    }

    setCode("");
    dispatch({ type: "goToStep", step: "resetCode" });
  }

  async function handleEmailCode() {
    dispatch({ type: "submitStart" });

    const sent = await runWithErrorHandling(
      () => signIn.emailCode.sendCode(),
      t("codeSendError"),
    );
    if (!sent) {
      return;
    }

    setCode("");
    dispatch({ type: "goToStep", step: "emailCode" });
  }

  async function handleResetCodeSubmit(e: SyntheticEvent<HTMLFormElement>) {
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
      () => signIn.resetPasswordEmailCode.verifyCode({ code }),
      t("codeError"),
    );
    if (!verified) {
      return;
    }

    dispatch({ type: "goToStep", step: "resetPassword" });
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
      () => signIn.emailCode.verifyCode({ code }),
      t("codeError"),
    );
    if (!verified) {
      return;
    }

    if (await finalizeIfComplete()) {
      return;
    }

    dispatch({ type: "fail", message: t("genericError") });
  }

  async function handleNewPasswordSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newPassword) {
      return;
    }

    dispatch({ type: "submitStart" });

    const submitted = await runWithErrorHandling(
      () =>
        signIn.resetPasswordEmailCode.submitPassword({ password: newPassword }),
      t("newPasswordError"),
    );
    if (!submitted) {
      return;
    }

    if (await finalizeIfComplete()) {
      return;
    }

    dispatch({ type: "submitEnd" });
  }

  async function handleResetResend() {
    dispatch({ type: "submitStart" });
    const sent = await runWithErrorHandling(
      () => signIn.resetPasswordEmailCode.sendCode(),
      t("codeSendError"),
    );
    if (sent) {
      dispatch({ type: "submitEnd" });
    }
  }

  async function handleEmailCodeResend() {
    dispatch({ type: "submitStart" });
    const sent = await runWithErrorHandling(
      () => signIn.emailCode.sendCode(),
      t("codeSendError"),
    );
    if (sent) {
      dispatch({ type: "submitEnd" });
    }
  }

  async function handleSsoSignIn(
    strategy: OAuthStrategy,
    errorMessage: string,
  ) {
    dispatch({ type: "ssoResetStart", strategy, errorMessage });
    preResetSignInRef.current = signIn;

    // Park here until the SSO-bridge effect tells us the new `signIn`
    // instance has arrived via the next render.
    const newSignInArrived = new Promise<typeof signIn>((resolve) => {
      ssoTriggerRef.current = resolve;
    });

    let freshSignIn: typeof signIn;
    try {
      await signIn.reset();
      dispatch({ type: "ssoReady", strategy, errorMessage });
      freshSignIn = await newSignInArrived;
    } catch {
      ssoTriggerRef.current = null;
      dispatch({ type: "fail", message: errorMessage });
      return;
    }

    const destination = ssoRedirectUrl ?? currentPagePath();
    const outcome = await runOperationCapturingError(() =>
      freshSignIn.sso({
        strategy,
        redirectUrl: destination,
        redirectCallbackUrl: buildSsoCallbackUrl(destination),
      }),
    );

    if (outcome.ok) {
      dispatch({ type: "ssoEnd" });
      return;
    }

    // An existing session blocks the sign-in while the Clerk instance is in
    // single-session mode (`session_exists`). Sign the current user out and
    // retry the SSO flow once, so they can sign in as a different account.
    if (
      !ssoSignOutRetriedRef.current &&
      clerkOutcomeHasCode(outcome, SESSION_EXISTS_CODE)
    ) {
      ssoSignOutRetriedRef.current = true;
      await signOut(stayOnPage);
      void handleSsoSignIn(strategy, errorMessage);
      return;
    }

    dispatch({ type: "fail", message: errorMessage });
  }

  function goToPassword() {
    dispatch({ type: "goToStep", step: "password" });
  }

  function goToEmail() {
    dispatch({ type: "goToStep", step: "email" });
  }

  function goToOtherMethods() {
    dispatch({ type: "goToStep", step: "otherMethods" });
  }

  function handleGoogleSignIn() {
    // A fresh user-initiated attempt gets a fresh sign-out-retry budget.
    ssoSignOutRetriedRef.current = false;
    void handleSsoSignIn("oauth_google", t("googleError"));
  }

  function handleAppleSignIn() {
    ssoSignOutRetriedRef.current = false;
    void handleSsoSignIn("oauth_apple", t("appleError"));
  }

  if (state.step === "password") {
    return (
      <PasswordFormView
        password={password}
        onPasswordChange={setPassword}
        onSubmit={(e) => void handlePasswordSubmit(e)}
        onForgotPassword={() => void handleForgotPassword()}
        onUseAnotherMethod={goToOtherMethods}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
      />
    );
  }

  if (state.step === "register") {
    return (
      <SignUpForm
        headingAs={headingAs}
        initialEmail={email.trim()}
        notice={t("noAccountNotice", { email: email.trim() })}
        onBackToSignIn={goToEmail}
        onSignUpComplete={onSignInComplete}
        ssoRedirectUrl={ssoRedirectUrl ?? currentPagePath()}
      />
    );
  }

  if (state.step === "otherMethods") {
    return (
      <UseAnotherMethodView
        email={email}
        onGoogleSignIn={handleGoogleSignIn}
        onAppleSignIn={handleAppleSignIn}
        onEmailCode={() => void handleEmailCode()}
        onBack={goToPassword}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
      />
    );
  }

  if (state.step === "resetCode") {
    return (
      <CheckEmailView
        code={code}
        onCodeChange={setCode}
        onSubmit={(e) => void handleResetCodeSubmit(e)}
        onResend={() => void handleResetResend()}
        onUseAnotherMethod={goToOtherMethods}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
      />
    );
  }

  if (state.step === "resetPassword") {
    return (
      <NewPasswordFormView
        password={newPassword}
        onPasswordChange={setNewPassword}
        onSubmit={(e) => void handleNewPasswordSubmit(e)}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
      />
    );
  }

  if (state.step === "clientTrust") {
    return (
      <CheckEmailView
        code={code}
        onCodeChange={setCode}
        onSubmit={(e) => void handleClientTrustCodeSubmit(e)}
        onResend={() => void handleClientTrustResend()}
        onUseAnotherMethod={goToOtherMethods}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
        notice={t("clientTrustNotice", { email })}
      />
    );
  }

  if (state.step === "emailCode") {
    return (
      <CheckEmailView
        code={code}
        onCodeChange={setCode}
        onSubmit={(e) => void handleEmailCodeSubmit(e)}
        onResend={() => void handleEmailCodeResend()}
        onUseAnotherMethod={goToOtherMethods}
        isBusy={isBusy}
        submitError={state.submitError}
        headingAs={headingAs}
      />
    );
  }

  return (
    <SignInFormView
      email={email}
      onEmailChange={setEmail}
      onSubmit={(e) => void handleEmailSubmit(e)}
      onGoogleSignIn={handleGoogleSignIn}
      onAppleSignIn={handleAppleSignIn}
      isBusy={isBusy}
      submitError={state.submitError}
      headingAs={headingAs}
      headingText={headingText}
      emailPlaceholder={emailPlaceholder}
      hideSignUpLink={hideSignUpLink}
    />
  );
}
