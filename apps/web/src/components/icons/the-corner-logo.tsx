import type { SVGProps } from "react";

import { cn } from "@/lib/cn";

type TheCornerLogoProps = Readonly<
  SVGProps<SVGSVGElement> & {
    size?: "sm" | "lg";
  }
>;

export const TheCornerLogo = ({
  size = "lg",
  className,
  ...props
}: TheCornerLogoProps) => {
  if (size === "sm") {
    return (
      <svg
        aria-hidden
        className={cn("text-bg-logo-secondary h-3.75 w-18", className)}
        fill="currentColor"
        viewBox="0 0 72 15"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <text
          fill="currentColor"
          fontFamily="ABC Monument Grotesk Mono, monospace"
          fontSize="5.5"
          letterSpacing="1.1"
          textAnchor="middle"
          x="8"
          y="9"
        >
          THE
        </text>
        <text
          fill="currentColor"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="14"
          fontStyle="italic"
          fontWeight="300"
          x="22"
          y="12"
        >
          Corner
        </text>
      </svg>
    );
  }

  return (
    <svg
      aria-hidden
      className={cn("text-bg-logo-secondary h-6.25 w-31.25", className)}
      fill="currentColor"
      viewBox="0 0 125 25"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <text
        fill="currentColor"
        fontFamily="ABC Monument Grotesk Mono, monospace"
        fontSize="9"
        letterSpacing="1.8"
        textAnchor="middle"
        x="14"
        y="15"
      >
        THE
      </text>
      <text
        fill="currentColor"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="22"
        fontStyle="italic"
        fontWeight="300"
        x="38"
        y="20"
      >
        Corner
      </text>
    </svg>
  );
};
