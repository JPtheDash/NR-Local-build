import { Card } from "@/components/Card/Card";
import type {
  CardImageAspectRatio,
  CardImageLayout,
} from "@/components/Card/Card";
import type { FastAndSlowMagazineArticle } from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";
import { cn } from "@/lib/cn";

export type FastAndSlowPackageCardProps = Readonly<
  FastAndSlowMagazineArticle & {
    className?: string;
    imageLayout?: CardImageLayout;
    imageAspectRatio?: CardImageAspectRatio;
    reverse?: boolean;
    size: "md" | "sm";
  }
>;

export const FastAndSlowPackageCard = ({
  title,
  href,
  image,
  authors,
  className,
  imageLayout,
  imageAspectRatio,
  reverse,
  size,
}: FastAndSlowPackageCardProps) => {
  return (
    <div className={cn("min-w-0", className)}>
      <Card
        authors={authors}
        image={image}
        imageAspectRatio={imageAspectRatio}
        imageLayout={imageLayout}
        reverse={reverse}
        size={size}
        link={{ href }}
        title={title}
      />
    </div>
  );
};

FastAndSlowPackageCard.displayName = "FastAndSlowPackageCard";
