import { Skeleton } from "@/components/ui/skeleton/skeleton";

export const PlanCardPricingSkeleton = () => (
  <div className="flex min-h-10 w-full items-center">
    <Skeleton className="bg-bg-base-secondary h-6 w-24" />
  </div>
);

PlanCardPricingSkeleton.displayName = "PlanCardPricingSkeleton";
