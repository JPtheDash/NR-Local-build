import { Skeleton } from "@/components/ui/skeleton/skeleton";

const mainClass = "flex flex-col items-center gap-10 pt-10 pb-24 md:pb-12";

export const CheckoutPageSkeleton = () => (
  <main className={mainClass}>
    <div
      aria-busy="true"
      className="flex w-full max-w-102.5 flex-col items-center gap-10"
    >
      <Skeleton className="h-24 w-full max-w-80" />
      <div className="flex w-full flex-col gap-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  </main>
);

CheckoutPageSkeleton.displayName = "CheckoutPageSkeleton";
