import { Skeleton } from "@/components/ui/skeleton/skeleton";

// Mirrors FastAndSlowPackageCard (size="sm"): an 80px thumbnail beside title
// and byline lines, so the loaded cards swap in without layout shift.
export const FastAndSlowPackageCardSkeleton = () => (
  <div
    className="flex w-64 gap-4 lg:w-auto"
    data-testid="fast-and-slow-package-card-skeleton"
  >
    <Skeleton className="size-20 shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  </div>
);

FastAndSlowPackageCardSkeleton.displayName = "FastAndSlowPackageCardSkeleton";
