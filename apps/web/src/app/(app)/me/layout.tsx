import type { ReactNode } from "react";
import { Suspense } from "react";

import { ContentListingSkeleton } from "@/components/ContentListing/ContentListingSkeleton";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { ViafouraEntryScript } from "@/components/Viafoura/ViafouraEntryScript";

const MyFeedSkeleton = () => (
  <div className="grid-standard gap-y-6 pt-10">
    <div className="col-span-12">
      <Skeleton className="h-10 w-72" />
    </div>
    <div className="col-span-12 lg:col-span-9">
      <ContentListingSkeleton />
    </div>
  </div>
);

export default function MyFeedLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={<MyFeedSkeleton />}>{children}</Suspense>
      </main>
      {/* The article rows show Viafoura comment counts, which need the entry script. */}
      <ViafouraEntryScript />
    </>
  );
}
