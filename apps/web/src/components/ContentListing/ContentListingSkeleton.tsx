import { Skeleton } from "@/components/ui/skeleton/skeleton";

export const ContentListingSkeleton = () => (
  <div className="flex flex-col gap-6" data-testid="content-listing-skeleton">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="flex items-start justify-between gap-9">
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Skeleton className="size-24 shrink-0 md:size-38.5" />
      </div>
    ))}
  </div>
);
