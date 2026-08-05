import type { ReactNode } from "react";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { StoriesPackageNewsletter } from "@/components/StoriesPackage/StoriesPackageNewsletter";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { cn } from "@/lib/cn";

export type StoriesPackageProps = Readonly<{
  /** The searchable listing this package wraps. */
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
  id?: string;
  newsletter?: TopicNewsletterData;
}>;

/**
 * The shared "stories" page section: a searchable listing with a rail carrying
 * the relevant newsletter and ad slots. Author hubs and section hubs differ
 * only in which listing they pass in.
 */
export const StoriesPackage = ({
  children,
  className,
  "data-testid": dataTestId,
  id,
  newsletter,
}: StoriesPackageProps) => (
  <section
    className={cn("grid-standard bg-bg-base-primary", className)}
    data-testid={dataTestId}
    id={id}
  >
    <Separator className="col-span-4 w-full md:col-span-12" />
    <Spacer className="col-span-4 md:col-span-12 lg:hidden" size="sm" />
    <Spacer className="col-span-4 hidden md:col-span-12 lg:block" size="xl" />
    <div className="col-span-4 min-w-0 md:col-span-12 lg:col-span-9">
      {children}
    </div>
    <aside className="col-span-4 flex min-w-0 flex-col items-center gap-10 md:col-span-12 lg:col-span-3">
      {newsletter ? <StoriesPackageNewsletter newsletter={newsletter} /> : null}
      <AdPlaceholder
        className="hidden lg:flex"
        variant={FREESTAR_AD_PLACEMENT_USAGE.storiesRailDesktop.variant}
      />
      <AdPlaceholder
        className="lg:hidden"
        variant={FREESTAR_AD_PLACEMENT_USAGE.storiesRailMobile.variant}
      />
    </aside>
    <Spacer className="col-span-4 md:col-span-12 lg:hidden" size="sm" />
    <Spacer className="col-span-4 hidden md:col-span-12 lg:block" size="xl" />
  </section>
);

StoriesPackage.displayName = "StoriesPackage";
