"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { allFontVariables } from "@/app/fonts";
import { CloseIcon } from "@/components/icons/close";
import { cn } from "@/lib/cn";

/* eslint-disable react-refresh/only-export-components --
 * The next four exports are direct re-exports of Radix component references,
 * which the static-analysis rule can't tell apart from arbitrary values. They
 * are components; the rule's Fast Refresh concern doesn't apply here.
 */
export const Dialog = DialogPrimitive.Root;

export const DialogTrigger = DialogPrimitive.Trigger;

export const DialogClose = DialogPrimitive.Close;

export const DialogPortal = DialogPrimitive.Portal;
/* eslint-enable react-refresh/only-export-components */

export type DialogOverlayProps = Readonly<
  ComponentPropsWithRef<typeof DialogPrimitive.Overlay>
>;

/**
 * Dimmed, scroll-locking backdrop behind the modal. Exposed here only for callers who need a custom layout.
 */
export const DialogOverlay = ({
  ref,
  className,
  ...props
}: DialogOverlayProps) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/60",
      "data-[state=open]:animate-in data-[state=open]:fade-in-0",
      "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
      className,
    )}
    {...props}
  />
);

DialogOverlay.displayName = "DialogOverlay";

export type DialogContentProps = Readonly<
  ComponentPropsWithRef<typeof DialogPrimitive.Content> & {
    showCloseButton?: boolean;
    /** Accessible name for the built-in close button. Defaults to "Close". */
    closeLabel?: string;
  }
>;

export const DialogContent = ({
  ref,
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: DialogContentProps) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        // Font CSS variables — portaled content is outside the layout/story
        // root, so it won't inherit next/font variable classes from there.
        allFontVariables,
        "bg-bg-base-primary",
        "fixed top-1/2 left-1/2 z-50 -translate-1/2",
        // Width, padding, gap, border colour, and stacked drop-shadow all
        // come from the design-system dialog spec (Figma 5416:68420).
        "rounded-base",
        "w-[calc(100%-2rem)] max-w-106.25",
        "border-border-base-secondary",
        "border p-6",
        "flex flex-col gap-8",
        // Two-layer drop shadow, matching the `shadow/base` effect token.
        "shadow-[0_1px_2px_-1px_var(--box-shadow-base),0_4px_4px_0_var(--box-shadow-base)]",
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "focus:outline-none",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close
          aria-label={closeLabel}
          className={cn(
            "absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-sm",
            "text-text-icon-primary",
            "focus-visible:outline-border-focus-outer",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            "transition-colors duration-150",
          )}
        >
          <CloseIcon className="size-4" />
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPortal>
);

DialogContent.displayName = "DialogContent";

export type DialogHeaderProps = Readonly<ComponentPropsWithRef<"div">>;

export const DialogHeader = ({
  ref,
  className,
  ...props
}: DialogHeaderProps) => (
  <div
    ref={ref}
    className={cn("flex flex-col gap-1.5", className)}
    {...props}
  />
);

DialogHeader.displayName = "DialogHeader";

export type DialogFooterProps = Readonly<ComponentPropsWithRef<"div">>;

/**
 * Action row at the bottom of a `DialogContent`. Right-aligns its children
 * with an 8px gap — typically a Cancel / Confirm button pair.
 */
export const DialogFooter = ({
  ref,
  className,
  ...props
}: DialogFooterProps) => (
  <div
    ref={ref}
    className={cn("flex items-center justify-end gap-2", className)}
    {...props}
  />
);

DialogFooter.displayName = "DialogFooter";

export type DialogTitleProps = Readonly<
  ComponentPropsWithRef<typeof DialogPrimitive.Title>
>;

export const DialogTitle = ({ ref, className, ...props }: DialogTitleProps) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("heading-sm-medium", className)}
    {...props}
  />
);

DialogTitle.displayName = "DialogTitle";

export type DialogDescriptionProps = Readonly<
  ComponentPropsWithRef<typeof DialogPrimitive.Description>
>;

export const DialogDescription = ({
  ref,
  className,
  ...props
}: DialogDescriptionProps) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("body-sm-regular text-text-base-secondary", className)}
    {...props}
  />
);

DialogDescription.displayName = "DialogDescription";

/**
 * Visually-hidden Title for modals whose visible heading is supplied by their
 * own content (e.g. SignInForm renders its own `<h*>`).
 */
export const VisuallyHiddenDialogTitle = ({
  children,
}: Readonly<{ children: ReactNode }>) => (
  <DialogPrimitive.Title className="sr-only">{children}</DialogPrimitive.Title>
);
