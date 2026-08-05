"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { cn } from "@/lib/cn";

export type FooterColumnDisclosureProps = Readonly<{
  heading: string;
  children: ReactNode;
}>;

/* Radix Collapsible cannot express "collapsed on mobile, always open on desktop":
   `forceMount` keeps its content open at every breakpoint. */
export const FooterColumnDisclosure = ({
  heading,
  children,
}: FooterColumnDisclosureProps) => {
  const contentId = useId();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex flex-col md:gap-6">
      <h2 className="md:hidden">
        <button
          aria-controls={contentId}
          aria-expanded={isExpanded}
          className="focus-ring flex w-full cursor-pointer items-center gap-2 py-4"
          onClick={() => {
            setIsExpanded(!isExpanded);
          }}
          type="button"
        >
          <span className="heading-sm-medium flex-1 text-left">{heading}</span>
          <ChevronDownIcon
            className={cn(
              "text-text-icon-primary size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-200",
              isExpanded && "-rotate-180",
            )}
          />
        </button>
      </h2>
      <h2 className="heading-sm-medium hidden text-left md:block">{heading}</h2>
      <div
        className={cn("pb-4 md:block md:pb-0", isExpanded ? "block" : "hidden")}
        id={contentId}
      >
        {children}
      </div>
    </div>
  );
};
