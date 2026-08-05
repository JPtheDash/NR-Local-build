import { cva } from "class-variance-authority";

export const featuredHeroContentPackageCardStackVariants = cva(
  "flex w-full min-w-0 flex-col",
  {
    variants: {
      stack: {
        standard: "gap-8",
        recommended: "gap-6",
      },
    },
    defaultVariants: {
      stack: "standard",
    },
  },
);
