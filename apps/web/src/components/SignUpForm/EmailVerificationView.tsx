"use client";
import type { SyntheticEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/Button/Button";
import {
  AuthHeading,
  AuthOtpInput,
  AuthShell,
} from "@/components/SignInForm/auth-form-fields";
import type { AuthHeadingElement } from "@/components/SignInForm/auth-form-constants";
import { useT } from "next-i18next/client";

/** Seconds the "Resend" control stays disabled after a code is sent. */
const RESEND_COOLDOWN_SECONDS = 60;

type EmailVerificationViewProps = {
  email: string;
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onResend: () => void;
  isBusy: boolean;
  submitError: string | null;
  headingAs?: AuthHeadingElement;
};

export function EmailVerificationView({
  email,
  code,
  onCodeChange,
  onSubmit,
  onResend,
  isBusy,
  submitError,
  headingAs,
}: Readonly<EmailVerificationViewProps>) {
  const { t } = useT("sign-up");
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
        <AuthHeading as={headingAs}>{t("verifyEmailTitle")}</AuthHeading>
        <p className="body-xs-regular text-text-base-secondary">
          {t("verifyEmailDescription", { email })}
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
    </AuthShell>
  );
}
