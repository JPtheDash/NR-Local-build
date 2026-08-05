"use client";

import { cva } from "class-variance-authority";
import { useT } from "next-i18next/client";

import { CrossIcon } from "@/components/icons/cross";

export type CheckoutAlertVariant = "declined" | "retryable" | "generic";

export type CheckoutAlertProps = Readonly<{
  visible: boolean;
  variant: CheckoutAlertVariant;
  message: string;
  onClose?: () => void;
}>;

const alertVariants = cva(
  "flex w-full items-center justify-center gap-3 px-4 py-2.5",
  {
    variants: {
      variant: {
        generic:
          "bg-bg-alert-default-default text-text-alert-default-base-default",
        declined:
          "bg-bg-alert-destructive-default text-text-alert-destructive-base-default",
        retryable:
          "bg-bg-alert-promotional-default text-text-alert-promotional-base-default",
      },
    },
  },
);

export function CheckoutAlert({
  visible,
  variant,
  message,
  onClose,
}: CheckoutAlertProps) {
  const { t } = useT("checkout");

  if (!visible) {
    return null;
  }

  return (
    <div role="alert" className={alertVariants({ variant })}>
      <p className="body-xs-regular flex-1 text-center">{message}</p>
      {onClose != null && (
        <button
          type="button"
          aria-label={t("alert.close")}
          onClick={onClose}
          className="shrink-0"
        >
          <CrossIcon className="size-3" />
        </button>
      )}
    </div>
  );
}
