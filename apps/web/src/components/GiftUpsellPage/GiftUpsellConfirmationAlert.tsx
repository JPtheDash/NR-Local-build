"use client";

import { useT } from "next-i18next/client";

import { Alert } from "@/components/Alert/Alert";

export const GiftUpsellConfirmationAlert = () => {
  const { t } = useT("gift-upsell");

  return (
    <Alert
      message={t("confirmationAlert.message")}
      dismissLabel={t("confirmationAlert.dismiss")}
    />
  );
};

GiftUpsellConfirmationAlert.displayName = "GiftUpsellConfirmationAlert";
