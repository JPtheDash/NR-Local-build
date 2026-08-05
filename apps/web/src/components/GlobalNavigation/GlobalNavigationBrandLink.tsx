import Link from "next/link";

import { NationalReviewLogo } from "@/components/icons/national-review-logo";
import { cn } from "@/lib/cn";

type GlobalNavigationBrandLinkProps = Readonly<{
  size: "lg" | "md" | "sm";
}>;

function getLogoHeightClassName(size: GlobalNavigationBrandLinkProps["size"]) {
  switch (size) {
    case "sm": {
      return "h-4";
    }
    case "md": {
      return "h-8";
    }
    case "lg": {
      return "h-10";
    }
  }
}

export function GlobalNavigationBrandLink({
  size,
}: GlobalNavigationBrandLinkProps) {
  return (
    <Link
      aria-label="National Review"
      className={cn("inline-flex items-center hover:opacity-80", "focus-ring")}
      href="/"
    >
      <NationalReviewLogo
        className={cn("w-auto", getLogoHeightClassName(size))}
      />
    </Link>
  );
}
