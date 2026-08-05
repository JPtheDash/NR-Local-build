import { Badge } from "@/components/Badge/Badge";
import { Skeleton } from "@/components/ui/skeleton/skeleton";

export type CheckoutPlanSummaryProps = Readonly<{
  planName?: string;
  discountLabel?: string;
}>;

export const CheckoutPlanSummarySkeleton = () => (
  <div className="border-border-base-primary flex w-full items-center gap-3 rounded-sm border p-3">
    <Skeleton className="size-10 shrink-0 rounded-sm" />
    <Skeleton className="h-5 flex-1" />
  </div>
);

export function CheckoutPlanSummary({
  planName,
  discountLabel,
}: CheckoutPlanSummaryProps) {
  if (!planName) {
    return <CheckoutPlanSummarySkeleton />;
  }

  return (
    <div className="border-border-base-primary flex w-full items-center gap-3 rounded-sm border p-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-red-600">
        {/** To do: Replace this image with sanity */}
        <span className="label-sm-regular text-white">NR+</span>
      </div>
      <span className="heading-xs-regular flex-1 truncate">{planName}</span>
      {discountLabel != null && (
        <Badge label={discountLabel} size="sm" variant="default" />
      )}
    </div>
  );
}
