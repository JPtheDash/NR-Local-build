import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { cn } from "@/lib/cn";

export type FollowButtonSkeletonProps = Readonly<{
  className?: string;
}>;

/** Button-sized fallback so streamed follow state causes zero layout shift. */
export const FollowButtonSkeleton = ({
  className,
}: FollowButtonSkeletonProps) => (
  <Skeleton
    className={cn("h-8 w-24 rounded-full", className)}
    data-testid="follow-button-skeleton"
  />
);

FollowButtonSkeleton.displayName = "FollowButtonSkeleton";
