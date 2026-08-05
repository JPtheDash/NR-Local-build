import { Badge } from "@/components/Badge/Badge";
import { ProductThumbnail } from "@/components/ProductThumbnail/ProductThumbnail";

export type SubscriptionCardProps = Readonly<{
  planName: string;
  discountLabel?: string;
}>;

export function SubscriptionCard({
  planName,
  discountLabel,
}: SubscriptionCardProps) {
  return (
    <div className="border-border-base-primary rounded-base flex w-full items-center gap-4 border p-4">
      <ProductThumbnail size="sm" variant="subscription" />
      <span className="heading-2xs-regular min-w-0 flex-1">{planName}</span>
      {discountLabel && (
        <Badge
          className="shrink-0"
          label={discountLabel}
          size="sm"
          variant="default"
        />
      )}
    </div>
  );
}
