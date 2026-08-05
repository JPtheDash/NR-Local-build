"use client";

import { useIsInBreakpoint } from "@/hooks/use-is-in-breakpoint";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";

import { AdPlaceholder } from "../AdPlaceholder/AdPlaceholder";

export function ArticleAdPlaceholder() {
  const [isMd] = useIsInBreakpoint([{ min: "md" }]);

  const adUsage = isMd
    ? FREESTAR_AD_PLACEMENT_USAGE.articleInlineEndDesktop
    : FREESTAR_AD_PLACEMENT_USAGE.articleInlineEndMobile;

  return (
    <AdPlaceholder
      variant={adUsage.variant}
      slotId="article-inline-ad"
      className="lg:article-body-breakout-page"
    />
  );
}
