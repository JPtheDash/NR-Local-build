import type { SVGProps } from "react";

import { cn } from "@/lib/cn";

type SectionHeaderDotIconProps = Readonly<
  SVGProps<SVGSVGElement> & {
    size: "lg" | "sm";
  }
>;

const sectionHeaderDotIconClassName = cn(
  "shrink-0 text-bg-button-primary-regular-default",
);

export const SectionHeaderDotIcon = ({
  className,
  size,
  ...props
}: SectionHeaderDotIconProps) => {
  if (size === "lg") {
    return (
      <svg
        aria-hidden="true"
        className={cn(sectionHeaderDotIconClassName, "size-3", className)}
        fill="currentColor"
        fillOpacity={0.4}
        viewBox="0 0 12 12"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <circle cx={6} cy={6} r={6} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={cn(sectionHeaderDotIconClassName, "size-2", className)}
      fill="currentColor"
      fillOpacity={0.4}
      viewBox="0 0 8 8"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx={4} cy={4} r={4} />
    </svg>
  );
};
