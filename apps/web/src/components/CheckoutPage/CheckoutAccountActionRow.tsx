"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import type { EmailStatus } from "@/hooks/use-checkout";

export type CheckoutAccountActionRowProps = Readonly<{
  emailStatus: EmailStatus;
  onSignIn: () => void;
  onLogOut: () => void;
}>;

export function CheckoutAccountActionRow({
  emailStatus,
  onSignIn,
  onLogOut,
}: CheckoutAccountActionRowProps) {
  const { t } = useT("subscription");

  if (emailStatus === "recognized") {
    return (
      <div className="flex items-center justify-end gap-1">
        <span className="body-xs-regular whitespace-nowrap">
          {t("checkoutPayment.signInPrompt")}{" "}
        </span>
        <Button variant="tertiary" size="sm" onClick={onSignIn}>
          {t("checkoutPayment.signInLink")}
        </Button>
      </div>
    );
  }

  if (emailStatus === "signed-in") {
    return (
      <div className="flex justify-end">
        <Button variant="tertiary" size="sm" onClick={onLogOut}>
          {t("checkoutPayment.logOut")}
        </Button>
      </div>
    );
  }

  return null;
}
