import { cva } from "class-variance-authority";

export type SeparatorColor = "light" | "dark";
export type SeparatorOrientation = "horizontal" | "vertical";

export const separatorVariants = cva("shrink-0 border-0", {
  variants: {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "min-h-0 w-px self-stretch",
    },
    color: {
      light: "bg-border-separator-default",
      dark: "bg-border-separator-darker",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
    color: "light",
  },
});
