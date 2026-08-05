import { useId } from "react";
import type { AdVariant } from "@nr/sanity/lib/ad/ad-variant";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { cn } from "@/lib/cn";

export type AdContentPackageProps = Readonly<{
  variant: AdVariant;
  className?: string;
}>;

export const AdContentPackage = ({
  variant,
  className,
}: AdContentPackageProps) => {
  const slotId = useId();

  return (
    <section
      className={cn("grid-standard", className)}
      data-testid="ad-content-package"
    >
      <div className="col-span-4 flex justify-center md:col-span-12">
        <AdPlaceholder breaker slotId={slotId} variant={variant} />
      </div>
    </section>
  );
};

AdContentPackage.displayName = "AdContentPackage";
