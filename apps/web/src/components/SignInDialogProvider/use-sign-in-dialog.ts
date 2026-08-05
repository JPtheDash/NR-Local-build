"use client";

import { use } from "react";

import { SignInDialogContext } from "@/components/SignInDialogProvider/sign-in-dialog-context";

/**
 * Opens the app-wide sign-in dialog mounted by SignInDialogProvider, so
 * account-gated actions (follow, subscribe) can prompt anonymous users to
 * sign in without leaving the page.
 */
export function useSignInDialog() {
  return use(SignInDialogContext);
}
