"use client";

import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { CartItemCard } from "@/components/CartItemCard/CartItemCard";
import { SpinnerIcon } from "@/components/icons/spinner";
import { LegalAgreement } from "@/components/PaymentSection/PaymentSection";
import type { ProductThumbnailProps } from "@/components/ProductThumbnail/ProductThumbnail";

export type OrderConfirmationPageProps = Readonly<{
  planName: string;
  planDescription?: string;
  thumbnail?: ProductThumbnailProps["variant"];
  weeklyPrice: string;
  regularWeeklyPrice?: string;
  discountLabel?: string;
  salePriceUntil?: string;
  billingNote?: string;
  salesTaxNote?: string;
  showRemoveButton?: boolean;
  onRemove?: () => void;
  dueToday: string;
  savingsLabel?: string;
  isSubmitting?: boolean;
  onPurchase: () => void;
}>;

export const OrderConfirmationPage = ({
  planName,
  planDescription,
  thumbnail,
  weeklyPrice,
  regularWeeklyPrice,
  discountLabel,
  salePriceUntil,
  billingNote,
  salesTaxNote,
  showRemoveButton,
  onRemove,
  dueToday,
  savingsLabel,
  isSubmitting = false,
  onPurchase,
}: OrderConfirmationPageProps) => {
  const { t } = useT("order-confirmation");

  return (
    <main className="flex flex-col items-center px-5 py-6 md:py-16">
      <div className="flex w-full max-w-103 flex-col gap-10">
        <div className="flex flex-col gap-6">
          <h1 className="heading-md-regular">{t("heading")}</h1>
          <CartItemCard
            items={[
              {
                name: planName,
                description: planDescription,
                thumbnail,
                lineLabel: t("weeklyPrice"),
                price: weeklyPrice,
                regularPrice: regularWeeklyPrice,
                discountLabel,
                salePriceUntil,
                billingNote,
                salesTaxNote,
                showRemoveButton,
                onRemove,
              },
            ]}
            dueToday={dueToday}
            savingsLabel={savingsLabel}
          />
        </div>
        <div className="flex flex-col gap-6">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            leftIcon={isSubmitting ? <SpinnerIcon /> : undefined}
            onClick={onPurchase}
          >
            {t("purchase")}
          </Button>
          <LegalAgreement />
        </div>
      </div>
    </main>
  );
};
