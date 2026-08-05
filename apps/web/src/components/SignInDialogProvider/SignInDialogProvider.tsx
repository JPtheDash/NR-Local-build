"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useT } from "next-i18next/client";

import { SignInDialog } from "@/components/SignInDialog/SignInDialog";
import { SignInDialogContext } from "@/components/SignInDialogProvider/sign-in-dialog-context";

export type SignInDialogProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Mounts a single page-wide SignInDialog that account-gated client actions
 * open through useSignInDialog, so anonymous users sign in in place instead
 * of being redirected.
 */
export const SignInDialogProvider = ({
  children,
}: SignInDialogProviderProps) => {
  const { t } = useT("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ openSignIn: () => setOpen(true) }), []);

  const handleSignInComplete = () => {
    router.refresh();
  };

  return (
    <SignInDialogContext value={value}>
      {children}
      <SignInDialog
        accessibleTitle={t("signIn")}
        onOpenChange={setOpen}
        onSignInComplete={handleSignInComplete}
        open={open}
      />
    </SignInDialogContext>
  );
};

SignInDialogProvider.displayName = "SignInDialogProvider";
