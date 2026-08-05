"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { OrderConfirmationPage } from "@/components/OrderConfirmationPage/OrderConfirmationPage";
import { CHECKOUT_UPSELL_ROUTE } from "@/lib/checkout-api";

export function CheckoutConfirmationView() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePurchase = useCallback(() => {
    setIsSubmitting(true);
    /** Todo: call purchase API and handle errors as part of integration */
    router.push(CHECKOUT_UPSELL_ROUTE);
  }, [router]);

  return (
    <OrderConfirmationPage
      /** Todo: Replace placeholder props with real data from integration */
      planName="Print & NRPLUS Digital"
      planDescription="A sentence about the plan or item"
      weeklyPrice="$1.00"
      regularWeeklyPrice="$2.50"
      discountLabel="60% Discount Applied"
      salePriceUntil="Sale price until: May 12, 2027"
      billingNote="Billed annually"
      salesTaxNote="Sales tax and shipping costs may apply"
      dueToday="$52.00"
      savingsLabel="You saved $78"
      isSubmitting={isSubmitting}
      onPurchase={handlePurchase}
    />
  );
}
