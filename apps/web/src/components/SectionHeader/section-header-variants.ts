import { cva } from "class-variance-authority";

export type SectionHeaderSize = "sm" | "md" | "lg";

export const sectionHeaderVariants = cva("flex items-center", {
  variants: {
    size: {
      sm: "gap-1.5",
      md: "gap-2",
      lg: "gap-2",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export const sectionHeaderDotVariants = cva(
  "shrink-0 text-text-icon-tertiary",
  {
    variants: {
      size: {
        sm: "size-2",
        md: "size-3",
        lg: "size-3",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  },
);

export const sectionHeaderLabelVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "label-sm-all-caps-regular",
      md: "label-md-all-caps-regular",
      lg: "label-lg-all-caps-regular",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export const sectionHeaderSecondaryTextVariants = cva(
  "shrink-0 text-text-base-secondary",
  {
    variants: {
      size: {
        sm: "label-sm-regular",
        md: "label-md-regular",
        lg: "label-lg-regular",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  },
);
