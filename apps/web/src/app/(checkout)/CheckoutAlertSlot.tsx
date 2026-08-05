"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useT } from "next-i18next/client";

import { Alert } from "@/components/Alert/Alert";

export function CheckoutAlertSlot() {
  const pathname = usePathname();
  const { t: tUpsell } = useT("upsell");
  const { t: tGiftUpsell } = useT("gift-upsell");
  /** Todo Update Logic part of integration */
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");
  const isGift = plan?.startsWith("gift") === true;

  if (pathname !== "/checkout/next") {
    return null;
  }

  if (isGift) {
    return (
      <Alert
        message={tGiftUpsell("confirmationAlert.message")}
        dismissLabel={tGiftUpsell("confirmationAlert.dismiss")}
      />
    );
  }

  return (
    <Alert
      message={tUpsell("confirmationAlert.message")}
      dismissLabel={tUpsell("confirmationAlert.dismiss")}
    />
  );
}
