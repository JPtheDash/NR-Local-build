"use client";

import { useCallback, useState } from "react";
import { useT } from "next-i18next/client";

import { CheckoutAlert } from "@/components/CheckoutAlert/CheckoutAlert";
import { UpsellActions } from "@/components/UpsellPage/UpsellActions";
import { UpsellPromoCard } from "@/components/UpsellPage/UpsellPromoCard";
import { useDaisyChain } from "@/hooks/use-daisy-chain";
import { callUpsellSubscribe } from "@/lib/checkout-api";

export type UpsellPageProps = Readonly<{
  sessionToken: string;
  offerExpiresAt: string;
  title: string;
  pricePerWeek: string;
  savingsAmount: string;
  weeklyPrice: string;
  discountPercent: number;
  dueToday: string;
  savedAmount: string;
}>;

type PurchaseState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string };

export const UpsellPage = ({
  sessionToken,
  offerExpiresAt,
  title,
  pricePerWeek,
  savingsAmount,
  weeklyPrice,
  discountPercent,
  dueToday,
  savedAmount,
}: UpsellPageProps) => {
  const { t } = useT("upsell");
  const { advanceStep } = useDaisyChain();
  const [purchaseState, setPurchaseState] = useState<PurchaseState>({
    status: "idle",
  });

  const handlePurchase = useCallback(() => {
    setPurchaseState({ status: "submitting" });

    void callUpsellSubscribe(sessionToken)
      .then(() => {
        advanceStep();
      })
      .catch(() => {
        setPurchaseState({
          status: "error",
          message: t("errors.purchaseFailed"),
        });
      });
  }, [sessionToken, advanceStep, t]);

  const dismissError = useCallback(() => {
    setPurchaseState({ status: "idle" });
  }, []);

  return (
    <main className="flex flex-col items-center px-5 pt-0 pb-6 md:pt-10 md:pb-16">
      <div className="flex w-full flex-col gap-6 md:w-103">
        <CheckoutAlert
          visible={purchaseState.status === "error"}
          variant="declined"
          message={
            purchaseState.status === "error" ? purchaseState.message : ""
          }
          onClose={dismissError}
        />
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <h1 className="heading-md-regular">{t("heading")}</h1>
          <p className="body-xs-regular text-text-base-secondary md:shrink-0 md:text-center">
            <span className="md:block">{t("offerValidUntilLabel")}</span>
            <span className="md:hidden"> </span>
            <span className="md:block">{offerExpiresAt}</span>
          </p>
        </div>
        <UpsellPromoCard
          title={title}
          pricePerWeek={pricePerWeek}
          savingsAmount={savingsAmount}
          weeklyPrice={weeklyPrice}
          discountPercent={discountPercent}
          dueToday={dueToday}
          savedAmount={savedAmount}
        />
        <UpsellActions
          onPurchase={handlePurchase}
          onSkip={advanceStep}
          isSubmitting={purchaseState.status === "submitting"}
        />
      </div>
    </main>
  );
};

UpsellPage.displayName = "UpsellPage";
