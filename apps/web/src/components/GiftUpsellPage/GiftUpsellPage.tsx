"use client";

import { useCallback, useState } from "react";
import { useT } from "next-i18next/client";

import { GiftUpsellActions } from "@/components/GiftUpsellPage/GiftUpsellActions";
import { GiftUpsellCard } from "@/components/GiftUpsellPage/GiftUpsellCard";
import { GiftFormFields } from "@/components/GiftUpsellPage/GiftFormFields";
import type { GiftPlanOption } from "@/components/GiftUpsellPage/GiftFormFields";

export type GiftUpsellPageProps = Readonly<{
  offerExpiresAt: string;
  title: string;
  subtitle?: string;
  plans: GiftPlanOption[];
  defaultPlanValue?: string;
  pricePerWeek: string;
  savingsAmount: string;
  weeklyPrice: string;
  discountPercent: number;
  dueToday: string;
  savedAmount: string;
}>;

export const GiftUpsellPage = ({
  offerExpiresAt,
  title,
  subtitle,
  plans,
  defaultPlanValue = "",
  pricePerWeek,
  savingsAmount,
  weeklyPrice,
  discountPercent,
  dueToday,
  savedAmount,
}: GiftUpsellPageProps) => {
  const { t } = useT("gift-upsell");
  const [planValue, setPlanValue] = useState(defaultPlanValue);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const handlePurchase = useCallback(() => {}, []);
  const handleSkip = useCallback(() => {}, []);

  return (
    <main className="flex flex-col items-center px-5 pt-0 pb-6 md:pt-10 md:pb-16">
      <div className="flex w-full flex-col gap-6 md:w-103">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <h1 className="heading-md-regular">{t("heading")}</h1>
          <p className="body-xs-regular text-text-base-secondary md:shrink-0 md:text-center">
            <span className="md:block">{t("offerValidUntilLabel")}</span>
            <span className="md:hidden"> </span>
            <span className="md:block">{offerExpiresAt}</span>
          </p>
        </div>
        <GiftUpsellCard
          title={title}
          subtitle={subtitle}
          pricePerWeek={pricePerWeek}
          savingsAmount={savingsAmount}
          weeklyPrice={weeklyPrice}
          discountPercent={discountPercent}
          dueToday={dueToday}
          savedAmount={savedAmount}
          selectedTopSlot={
            <GiftFormFields
              plans={plans}
              planValue={planValue}
              onPlanValueChange={setPlanValue}
              recipientEmail={recipientEmail}
              onRecipientEmailChange={setRecipientEmail}
              message={message}
              onMessageChange={setMessage}
              anonymous={anonymous}
              onAnonymousChange={setAnonymous}
            />
          }
        />
        <GiftUpsellActions onPurchase={handlePurchase} onSkip={handleSkip} />
      </div>
    </main>
  );
};

GiftUpsellPage.displayName = "GiftUpsellPage";
