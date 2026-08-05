"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

export type SliderProps = Readonly<
  Omit<ComponentPropsWithRef<typeof SliderPrimitive.Root>, "aria-label"> & {
    /** Accessible name for the lower-bound thumb (Radix labels each thumb individually). */
    minThumbLabel: string;
    /** Accessible name for the upper-bound thumb. */
    maxThumbLabel: string;
  }
>;

const thumbClassName = cn(
  "focus-ring bg-bg-base-primary border-border-slider-active block size-6 rounded-full border-4",
);

/** Always renders a two-thumb range slider — this app has no single-thumb use case. */
export const Slider = ({
  ref,
  className,
  minThumbLabel,
  maxThumbLabel,
  ...props
}: SliderProps) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex w-full touch-none items-center select-none",
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="bg-bg-slider-default relative h-1 w-full grow rounded-full">
      <SliderPrimitive.Range className="bg-bg-slider-active absolute h-full rounded-full" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={minThumbLabel}
      className={thumbClassName}
    />
    <SliderPrimitive.Thumb
      aria-label={maxThumbLabel}
      className={thumbClassName}
    />
  </SliderPrimitive.Root>
);

Slider.displayName = "Slider";
