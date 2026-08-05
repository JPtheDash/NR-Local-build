import { cva } from "class-variance-authority";
import Image from "next/image";

import { cn } from "@/lib/cn";

const productThumbnailVariants = cva(
  "relative flex shrink-0 items-center justify-center overflow-hidden rounded-sm",
  {
    variants: {
      size: {
        sm: "size-10",
        lg: "size-16",
      },
      variant: {
        subscription: "bg-[#e52121]",
        donation: "bg-[#0075ca]",
      },
    },
    defaultVariants: {
      size: "lg",
      variant: "subscription",
    },
  },
);

export type ProductThumbnailProps = Readonly<{
  size: "sm" | "lg";
  variant: "subscription" | "donation";
  className?: string;
}>;

export function ProductThumbnail({
  size,
  variant,
  className,
}: ProductThumbnailProps) {
  return (
    <div className={cn(productThumbnailVariants({ size, variant }), className)}>
      {variant === "subscription" ? (
        <Image
          src="/images/nr-plus-logo.svg"
          alt=""
          width={46}
          height={19}
          className="h-[29%] w-[72%] object-contain"
        />
      ) : (
        <Image
          src="/images/donation-thumbnail.png"
          alt=""
          width={40}
          height={40}
          className="size-[65%] object-cover"
        />
      )}
    </div>
  );
}
