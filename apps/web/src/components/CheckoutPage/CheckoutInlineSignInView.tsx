"use client";

import type { SyntheticEvent } from "react";
import { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import {
  AuthHeading,
  AuthShell,
  AuthTextField,
} from "@/components/SignInForm/auth-form-fields";
import { SubscriptionCard } from "@/components/SubscriptionCard/SubscriptionCard";
import { runOperationCapturingError } from "@/lib/auth/clerk-error";

type CheckoutInlineSignInViewProps = Readonly<{
  email: string;
  planName: string;
  discountLabel?: string;
  onSignInSuccess: () => void;
  onError: (message: string) => void;
  onBack: () => void;
  isBusy: boolean;
  onSubmitStart: () => void;
  onSubmitEnd: () => void;
  submitError: string | null;
}>;

export function CheckoutInlineSignInView({
  email,
  planName,
  discountLabel,
  onSignInSuccess,
  onError,
  onBack,
  isBusy,
  onSubmitStart,
  onSubmitEnd,
  submitError,
}: CheckoutInlineSignInViewProps) {
  const { signIn } = useSignIn();
  const { t } = useT("sign-in");
  const [password, setPassword] = useState("");

  const handlePasswordSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password.length === 0 || signIn == null) {
      return;
    }

    onSubmitStart();

    void (async () => {
      const created = await runOperationCapturingError(() =>
        signIn.create({ identifier: email }),
      );
      if (!created.ok) {
        onError(t("genericError"));
        onSubmitEnd();
        return;
      }

      const verified = await runOperationCapturingError(() =>
        signIn.password({ password }),
      );
      if (!verified.ok) {
        onError(t("passwordError"));
        onSubmitEnd();
        return;
      }

      if (signIn.status !== "complete") {
        onError(t("genericError"));
        onSubmitEnd();
        return;
      }

      const finalized = await runOperationCapturingError(() =>
        signIn.finalize(),
      );
      if (!finalized.ok) {
        onError(t("genericError"));
        onSubmitEnd();
        return;
      }

      onSubmitEnd();
      onSignInSuccess();
    })();
  };

  return (
    <div className="flex w-full max-w-102.5 flex-col items-center gap-10">
      <SubscriptionCard planName={planName} discountLabel={discountLabel} />

      <div className="flex w-full flex-col gap-4">
        <div className="flex justify-end">
          <Button variant="tertiary" size="sm" onClick={onBack}>
            {t("backButton")}
          </Button>
        </div>
        <AuthShell>
          <AuthHeading as="h1">{t("passwordFormTitle")}</AuthHeading>

          <form
            onSubmit={handlePasswordSubmit}
            className="flex w-full flex-col gap-4"
          >
            <AuthTextField
              label={t("emailLabel")}
              type="email"
              autoComplete="email"
              value={email}
              readOnly
            />
            <AuthTextField
              label={t("passwordLabel")}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
      </div>
    </div>
  );
}

CheckoutInlineSignInView.displayName = "CheckoutInlineSignInView";
