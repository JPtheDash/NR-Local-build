"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";

import { Image } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

import type { VideoFirstSeriesTab } from "./video-first-content-package-types";

const triggerClassName = cn(
  "flex h-13 shrink-0 cursor-pointer appearance-none items-center justify-center border-0",
  "bg-bg-card-default text-text-tabs-base-default transition-colors duration-150",
  "hover:bg-bg-tabs-hover active:bg-bg-tabs-active",
  "data-[state=active]:bg-bg-tabs-selected data-[state=active]:text-text-tabs-base-selected",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
  "disabled:pointer-events-none disabled:opacity-50",
);

const artworkTriggerClassName = cn("gap-1.5 rounded-base px-2 py-1.5");

const textTriggerClassName = cn("rounded-sm px-3.5 py-2.5");

type VideoFirstSeriesTabListProps = Readonly<{
  /** Label for tabs without their own label (the automatic All tab). */
  fallbackTabLabel: string;
  label: string;
  tabs: readonly VideoFirstSeriesTab[];
}>;

export const VideoFirstSeriesTabList = ({
  fallbackTabLabel,
  label,
  tabs,
}: VideoFirstSeriesTabListProps) => (
  <TabsPrimitive.List
    aria-label={label}
    className="flex w-full gap-2 overflow-x-auto"
  >
    {tabs.map((tab) => (
      <TabsPrimitive.Trigger
        key={tab.id}
        className={cn(
          triggerClassName,
          tab.artwork ? artworkTriggerClassName : textTriggerClassName,
        )}
        value={tab.id}
      >
        {tab.artwork ? (
          <Image
            alt=""
            className="size-10 rounded-sm object-cover"
            height={40}
            sizes="40px"
            src={tab.artwork.src}
            width={40}
          />
        ) : null}
        <span
          className={cn(
            "whitespace-nowrap",
            tab.artwork ? "label-lg-regular" : "label-sm-all-caps-regular",
          )}
        >
          {tab.label ?? fallbackTabLabel}
        </span>
      </TabsPrimitive.Trigger>
    ))}
  </TabsPrimitive.List>
);

VideoFirstSeriesTabList.displayName = "VideoFirstSeriesTabList";
