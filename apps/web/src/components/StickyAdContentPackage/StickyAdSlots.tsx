"use client";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import type { BreakpointCriterion } from "@/hooks/use-is-in-breakpoint";
import { useIsInBreakpoint } from "@/hooks/use-is-in-breakpoint";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { cn } from "@/lib/cn";

const xlCriterion: BreakpointCriterion[] = [{ min: "xl" }];

/** Figma desktop ad has no wrapper background; slot fill is for placeholder visibility only. */
const stickyAdDesktopAdClassName = cn(
  "bg-transparent py-0",
  "**:data-[testid=ad-slot]:bg-bg-ads-default",
);

type StickyAdSlotsProps = Readonly<{
  usesMultiRowDesktopAd: boolean;
}>;

export const StickyAdSlots = ({
  usesMultiRowDesktopAd,
}: StickyAdSlotsProps) => {
  const [isXl] = useIsInBreakpoint(xlCriterion);

  if (isXl) {
    const desktopRailUsage = usesMultiRowDesktopAd
      ? FREESTAR_AD_PLACEMENT_USAGE.stickyRailPortrait
      : FREESTAR_AD_PLACEMENT_USAGE.stickyRailMediumRectangle;

    return (
      <div
        className={cn(
          "hidden xl:sticky xl:top-0 xl:col-span-3 xl:flex xl:flex-col xl:self-start",
          usesMultiRowDesktopAd && "xl:py-10",
          usesMultiRowDesktopAd ? "xl:items-end" : "xl:items-start",
        )}
        data-testid="sticky-ad-desktop-rail"
      >
        <AdPlaceholder
          className={stickyAdDesktopAdClassName}
          variant={desktopRailUsage.variant}
          slotId="article-sticky-rail-desktop-ad"
        />
      </div>
    );
  }

  return (
    <div
      className="col-span-4 mt-6 md:col-span-12 xl:hidden"
      data-testid="sticky-ad-mobile-ad"
    >
      <AdPlaceholder
        breaker
        variant={FREESTAR_AD_PLACEMENT_USAGE.stickyRailMobileCommenting.variant}
        slotId="article-sticky-rail-mobile-ad"
      />
    </div>
  );
};
