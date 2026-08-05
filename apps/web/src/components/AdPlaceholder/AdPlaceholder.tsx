"use client";

/* eslint-disable better-tailwindcss/no-restricted-classes -- These are intentionally pixel sized to match IAB spec */

import { useId } from "react";
import dynamic from "next/dynamic";
import { useT } from "next-i18next/client";
import { cva } from "class-variance-authority";
import type { AdVariant } from "@nr/sanity/lib/ad/ad-variant";
import {
  FREESTAR_PUBLISHER,
  getFreestarPlacementName,
} from "@nr/sanity/lib/ad/freestar-ad-placement";

import { cn } from "@/lib/cn";

const FreestarAdSlot = dynamic(
  () => import("@freestar/pubfig-adslot-react-component"),
  { ssr: false },
);

export type { AdVariant } from "@nr/sanity/lib/ad/ad-variant";

// The ad that actually fills a slot isn't always the nominal size below —
// `justify-center` keeps a narrower creative horizontally centered, and
// `min-h` (rather than a fixed `h`) lets the slot grow instead of clipping
// a taller one.
const adSlotVariants = cva("flex shrink-0 items-start justify-center", {
  variants: {
    variant: {
      billboard: "min-h-[250px] w-[970px]",
      leaderboard: "min-h-[90px] w-[728px]",
      mobileLeaderboard: "min-h-[50px] w-[320px]",
      portrait: "min-h-[600px] w-[300px]",
      mediumRectangle: "min-h-[250px] w-[300px]",
    },
  },
});

const adOuterVariants = cva("flex flex-col items-center py-10", {
  variants: {
    breaker: {
      true: "w-full",
      false: "inline-flex",
    },
    includeBackground: {
      true: "bg-bg-ads-default",
      false: "",
    },
  },
  defaultVariants: {
    breaker: false,
    includeBackground: true,
  },
});

type AdPlaceholderProps = Readonly<{
  variant: AdVariant;
  slotId?: string;
  breaker?: boolean;
  showLabel?: boolean;
  className?: string;
  includeBackground?: boolean;
}>;

export const AdPlaceholder = ({
  variant,
  slotId,
  breaker = false,
  showLabel = true,
  className,
  includeBackground = true,
}: AdPlaceholderProps) => {
  const { t } = useT("ad-placeholder");
  const uniqueId = useId();
  const resolvedSlotId = slotId ? `${slotId}-${uniqueId}` : uniqueId;
  const placementName = getFreestarPlacementName(variant);

  return (
    <div
      className={cn(adOuterVariants({ breaker, includeBackground }), className)}
      data-testid="ad-placeholder"
    >
      {showLabel && (
        <p className="text-text-base-secondary label-sm-regular mb-1 text-center">
          {t("advertisementLabel")}
        </p>
      )}
      <div className={adSlotVariants({ variant })} data-testid="ad-slot">
        <FreestarAdSlot
          publisher={FREESTAR_PUBLISHER}
          placementName={placementName}
          slotId={resolvedSlotId}
        />
      </div>
    </div>
  );
};

AdPlaceholder.displayName = "AdPlaceholder";
