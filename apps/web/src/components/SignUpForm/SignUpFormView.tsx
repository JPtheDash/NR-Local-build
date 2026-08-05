"use client";
import Link from "next/link";
import type { SyntheticEvent } from "react";
import { useId } from "react";

import { AppleIcon } from "@/components/icons/apple";
import { GoogleIcon } from "@/components/icons/google";
import { Button } from "@/components/Button/Button";
import {
  AuthHeading,
  AuthShell,
  AuthTextField,
} from "@/components/SignInForm/auth-form-fields";
import type { AuthHeadingElement } from "@/components/SignInForm/auth-form-constants";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

type SignUpFormViewProps = {
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onGoogleSignUp: () => void;
  onAppleSignUp: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
  /**
   * Explanatory line under the heading for users who did not choose to be
   * here — e.g. a sign-in attempt with an address that has no account.
   */
  notice?: string;
  /**
   * Returns to sign-in in place instead of linking to `/sign-up`'s sibling
   * page. Set when the form is hosted inside another surface (a modal, or the
   * sign-in form itself) that a navigation would tear down.
   */
  onBackToSignIn?: () => void;
};

export function SignUpFormView({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onGoogleSignUp,
  onAppleSignUp,
  isBusy,
  submitError,
  headingAs,
  notice,
  onBackToSignIn,
}: Readonly<SignUpFormViewProps>) {
  const errorId = useId();

  const { t } = useT("sign-up");

  const describedBy = submitError == null ? undefined : errorId;
  const isInvalid = submitError != null;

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

      <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
        <AuthTextField
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
          aria-describedby={describedBy}
          aria-invalid={isInvalid}
        />

        <AuthTextField
          label={t("passwordLabel")}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          required
          aria-describedby={describedBy}
          aria-invalid={isInvalid}
        />

        {submitError != null && (
          <p
            id={errorId}
            role="alert"
            className="body-xs-regular text-text-base-destructive"
          >
            {submitError}
          </p>
        )}

        {/* Mount point for Clerk's Smart CAPTCHA bot-protection widget. */}
        <div id="clerk-captcha" className="empty:hidden" />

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

      <div className={cn("border-border-input-default", "w-full border-t")} />

      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-3">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<GoogleIcon className="size-4 shrink-0" />}
            onClick={onGoogleSignUp}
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
            onClick={onAppleSignUp}
            disabled={isBusy}
            className="py-3"
          >
            <span className="mt-px">{t("continueWithApple")}</span>
          </Button>
        </div>

        <div className="flex items-center justify-center gap-1">
          <span className="body-xs-regular whitespace-nowrap">
            {t("existingAccountPrompt")}
          </span>
          {onBackToSignIn == null ? (
            <Button variant="tertiary" size="sm" asChild>
              <Link href="/sign-in">{t("signIn")}</Link>
            </Button>
          ) : (
            <Button
              variant="tertiary"
              size="sm"
              onClick={onBackToSignIn}
              disabled={isBusy}
            >
              {t("signIn")}
            </Button>
          )}
        </div>
      </div>
    </AuthShell>
  );
}
