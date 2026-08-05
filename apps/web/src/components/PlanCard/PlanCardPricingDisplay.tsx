import { Badge } from "@/components/Badge/Badge";

export type PlanCardPricingDisplayProps = Readonly<{
  price?: string;
  discountPrice?: string;
  badge?: string;
}>;

export const PlanCardPricingDisplay = ({
  price,
  discountPrice,
  badge,
}: PlanCardPricingDisplayProps) => (
  <div className="flex w-full flex-wrap content-center items-center gap-y-2.5">
    <div className="flex min-w-0 flex-[1_0_0] items-center gap-2">
      {price != null && (
        <span className="heading-md-regular whitespace-nowrap">{price}</span>
      )}
      {discountPrice != null && (
        <span className="heading-xs-regular whitespace-nowrap line-through">
          {discountPrice}
        </span>
      )}
      {badge != null && <Badge label={badge} size="sm" variant="default" />}
    </div>
  </div>
);

PlanCardPricingDisplay.displayName = "PlanCardPricingDisplay";
