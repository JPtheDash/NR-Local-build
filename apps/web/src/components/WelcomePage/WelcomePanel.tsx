"use client";

import { useSignIn, useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import type { SyntheticEvent } from "react";
import { Suspense, useEffect, useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import {
  AuthHeading,
  AuthShell,
  AuthTextField,
} from "@/components/SignInForm/auth-form-fields";
import { runOperationCapturingError } from "@/lib/auth/clerk-error";

type WelcomeView = "signing-in" | "resend" | "resend-sent";

function getTicketFromSearchParams(
  searchParams: ReturnType<typeof useSearchParams>,
): string | null {
  const ticket = searchParams.get("__clerk_ticket");
  if (ticket == null || ticket.length === 0) {
    return null;
  }
  return ticket;
}

function WelcomePanelContent() {
  const { t } = useT("welcome");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded: isUserLoaded, isSignedIn } = useUser();
  const { signIn, fetchStatus } = useSignIn();
  const ticket = getTicketFromSearchParams(searchParams);
  const [ticketSignInFailed, setTicketSignInFailed] = useState(false);
  const [view, setView] = useState<WelcomeView>(() =>
    ticket == null ? "resend" : "signing-in",
  );
  const [email, setEmail] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isUserLoaded || fetchStatus === "fetching") {
      return;
    }

    if (isSignedIn) {
      router.replace("/");
      return;
    }

    if (ticket == null || signIn == null) {
      return;
    }

    let cancelled = false;

    void (async () => {
      const created = await runOperationCapturingError(() =>
        signIn.create({ strategy: "ticket", ticket }),
      );
      if (cancelled) {
        return;
      }
      if (!created.ok) {
        setTicketSignInFailed(true);
        setView("resend");
        return;
      }

      if (signIn.status !== "complete") {
        setTicketSignInFailed(true);
        setView("resend");
        return;
      }

      const finalized = await runOperationCapturingError(() =>
        signIn.finalize(),
      );
      if (cancelled) {
        return;
      }
      if (!finalized.ok) {
        setTicketSignInFailed(true);
        setView("resend");
        return;
      }

      router.replace("/");
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchStatus, isSignedIn, isUserLoaded, router, signIn, ticket]);

  function handleResendSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setSubmitError(null);

    void fetch("/api/welcome/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
      .then((response) => {
        if (!response.ok) {
          setSubmitError(t("resendError"));
          return;
        }

        setView("resend-sent");
      })
      .catch(() => {
        setSubmitError(t("resendError"));
      })
      .finally(() => {
        setIsBusy(false);
      });
  }

  const isLoading =
    !isUserLoaded ||
    fetchStatus === "fetching" ||
    (ticket != null && !ticketSignInFailed && view === "signing-in");

  if (isLoading) {
    return (
      <AuthShell>
        <AuthHeading>{t("pageTitle")}</AuthHeading>
        <p className="body-sm-regular text-text-base-secondary">
          {t("signingIn")}
        </p>
      </AuthShell>
    );
  }

  if (view === "resend-sent") {
    return (
      <AuthShell>
        <AuthHeading>{t("pageTitle")}</AuthHeading>
        <p className="body-sm-regular text-text-base-secondary" role="status">
          {t("resendSuccess")}
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading>{t("expiredTitle")}</AuthHeading>
      <p className="body-sm-regular text-text-base-secondary">
        {t("expiredDescription")}
      </p>

      <form
        onSubmit={handleResendSubmit}
        className="flex w-full flex-col gap-4"
      >
        <AuthTextField
          label={t("emailLabel")}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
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
          {t("resendButton")}
        </Button>
      </form>
    </AuthShell>
  );
}

export function WelcomePanel() {
  return (
    <Suspense fallback={null}>
      <WelcomePanelContent />
    </Suspense>
  );
}
