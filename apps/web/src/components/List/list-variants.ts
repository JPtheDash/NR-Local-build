import { cva } from "class-variance-authority";

export type ListVariant = "check" | "unordered" | "ordered";
export type ListSize = "inline" | "lg";

export const listItemVariants = cva("flex items-start", {
  variants: {
    variant: {
      check: "",
      unordered: "",
      ordered: "",
    },
    size: {
      inline: "gap-1",
      lg: "gap-1",
    },
  },
  compoundVariants: [
    {
      variant: "check",
      size: "lg",
      class: "gap-2",
    },
  ],
  defaultVariants: {
    variant: "check",
    size: "lg",
  },
});

export const listMarkerVariants = cva(
  "flex shrink-0 items-center justify-center text-text-icon-quaternary",
  {
    variants: {
      size: {
        inline: "size-icon-md",
        lg: "size-icon-lg",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const listOrderedNumberVariants = cva(
  "shrink-0 text-text-base-tertiary",
  {
    variants: {
      size: {
        inline: "w-4 body-xs-regular",
        lg: "w-5.5 body-md-medium-italic",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const listItemTextVariants = cva("min-w-0 flex-1", {
  variants: {
    size: {
      inline: "body-xs-regular text-text-base-secondary",
      lg: "body-md-regular",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});
