"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { SignInForm } from "@/components/SignInForm/SignInForm";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  VisuallyHiddenDialogTitle,
} from "@/components/ui/dialog/dialog";
import { cn } from "@/lib/cn";

type SignInDialogProps = Readonly<{
  /**
   * Trigger element that opens the dialog. Omit when the dialog is
   * controlled externally via `open`/`onOpenChange`.
   */
  children?: ReactNode;
  /**
   * Where to send the browser after an OAuth/SSO sign-in. Defaults to the
   * page the user started the SSO flow from.
   */
  ssoRedirectUrl?: string;
  /**
   * Called after an in-page sign-in completes and the modal has closed.
   */
  onSignInComplete?: () => void;
  /**
   * Accessible name used by screen readers to announce the dialog.
   */
  accessibleTitle?: string;
  /**
   * Controls the dialog externally; leave undefined for internal state.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

/**
 * Mounts {@link SignInForm} inside a modal `Dialog`.
 */
export function SignInDialog({
  children,
  ssoRedirectUrl,
  onSignInComplete,
  accessibleTitle = "Sign in",
  open,
  onOpenChange,
}: SignInDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open != null;
  const resolvedOpen = isControlled ? open : internalOpen;

  function setOpen(next: boolean) {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  function handleComplete() {
    setOpen(false);
    onSignInComplete?.();
  }

  return (
    <Dialog open={resolvedOpen} onOpenChange={setOpen}>
      {children != null && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent
        className={cn("border-border-base-primary", "max-w-100 p-10")}
        showCloseButton={false}
      >
        <VisuallyHiddenDialogTitle>{accessibleTitle}</VisuallyHiddenDialogTitle>
        <SignInForm
          headingAs="h2"
          onSignInComplete={handleComplete}
          ssoRedirectUrl={ssoRedirectUrl}
        />
      </DialogContent>
    </Dialog>
  );
}
