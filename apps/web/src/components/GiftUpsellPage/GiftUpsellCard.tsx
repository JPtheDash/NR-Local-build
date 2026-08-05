import { PromoCard } from "@/components/UpsellPage/PromoCard";
import type { PromoCardProps } from "@/components/UpsellPage/PromoCard";

export type GiftUpsellCardProps = Readonly<Omit<PromoCardProps, "namespace">>;

export const GiftUpsellCard = (props: GiftUpsellCardProps) => (
  <PromoCard namespace="gift-upsell" {...props} />
);

GiftUpsellCard.displayName = "GiftUpsellCard";
