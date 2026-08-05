"use client";

import Link from "next/link";
import { Trans } from "react-i18next";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";

export type GiftUpsellActionsProps = Readonly<{
  onPurchase: () => void;
  onSkip: () => void;
}>;

export const GiftUpsellActions = ({
  onPurchase,
  onSkip,
}: GiftUpsellActionsProps) => {
  const { t } = useT("gift-upsell");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button variant="primary" size="lg" fullWidth onClick={onPurchase}>
          {t("actions.purchase")}
        </Button>
        <div className="flex justify-center">
          <Button variant="tertiary" size="sm" onClick={onSkip}>
            {t("actions.skip")}
          </Button>
        </div>
      </div>
      <p className="body-xs-regular text-text-base-secondary">
        <Trans
          i18nKey="actions.legalAgreement"
          ns="gift-upsell"
          components={[
            <span key="0" />,
            <Link key="1" href="/terms-of-sale" className="underline">
              {"Terms of Sale"}
            </Link>,
            <Link key="2" href="/terms-of-service" className="underline">
              {"Terms of Service"}
            </Link>,
            <Link key="3" href="/privacy-policy" className="underline">
              {"Privacy Policy"}
            </Link>,
          ]}
        />
      </p>
    </div>
  );
};

GiftUpsellActions.displayName = "GiftUpsellActions";
