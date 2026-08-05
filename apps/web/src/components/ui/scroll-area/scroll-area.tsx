"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

export type ScrollAreaProps = Readonly<
  ComponentPropsWithRef<typeof ScrollAreaPrimitive.Root> & {
    scrollBarClassName?: string;
    orientation?: "vertical" | "horizontal";
  }
>;

export const ScrollArea = ({
  className,
  children,
  scrollBarClassName,
  orientation = "vertical",
  ...props
}: ScrollAreaProps) => (
  <ScrollAreaPrimitive.Root
    className={cn("relative overflow-hidden", className)}
    {...props}
  >
    <ScrollAreaPrimitive.Viewport
      className="size-full"
      style={{ height: "inherit", maxHeight: "inherit" }}
    >
      {children}
    </ScrollAreaPrimitive.Viewport>
    <ScrollBar orientation={orientation} className={scrollBarClassName} />
    <ScrollAreaPrimitive.Corner />
  </ScrollAreaPrimitive.Root>
);

ScrollArea.displayName = "ScrollArea";

export type ScrollBarProps = Readonly<
  ComponentPropsWithRef<typeof ScrollAreaPrimitive.Scrollbar>
>;

export const ScrollBar = ({
  className,
  orientation = "vertical",
  ...props
}: ScrollBarProps) => (
  <ScrollAreaPrimitive.Scrollbar
    orientation={orientation}
    className={cn(
      "relative flex touch-none select-none",
      orientation === "vertical" && "h-full w-1.5 flex-col items-center",
      orientation === "horizontal" && "h-1.5 w-full flex-row items-center",
      className,
    )}
    {...props}
  >
    <div
      aria-hidden
      className={cn(
        "bg-bg-slider-default pointer-events-none absolute",
        orientation === "vertical"
          ? "inset-y-0 left-1/2 w-0.5 -translate-x-1/2"
          : "inset-x-0 top-1/2 h-0.5 -translate-y-1/2",
      )}
    />
    <ScrollAreaPrimitive.ScrollAreaThumb
      className="bg-text-icon-quaternary relative z-1 shrink-0"
      style={
        orientation === "vertical"
          ? { width: "0.25rem" }
          : { height: "0.25rem" }
      }
    />
  </ScrollAreaPrimitive.Scrollbar>
);

ScrollBar.displayName = "ScrollBar";
