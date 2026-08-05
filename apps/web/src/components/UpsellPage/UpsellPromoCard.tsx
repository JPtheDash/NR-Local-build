"use client";

import { PromoCard } from "@/components/UpsellPage/PromoCard";
import type { PromoCardProps } from "@/components/UpsellPage/PromoCard";

export type UpsellPromoCardProps = Readonly<
  Omit<PromoCardProps, "namespace" | "selectedTopSlot" | "onSelectedChange">
>;

export const UpsellPromoCard = (props: UpsellPromoCardProps) => (
  <PromoCard namespace="upsell" {...props} />
);

UpsellPromoCard.displayName = "UpsellPromoCard";
