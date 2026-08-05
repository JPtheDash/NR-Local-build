import { cva } from "class-variance-authority";

export type MagazineCardCoverShape = "square" | "portrait";

type MagazineCardImageSize = "lg" | "md" | "sm";

export function resolveMagazineCardImageSizes(
  size: MagazineCardImageSize,
  coverShape: MagazineCardCoverShape,
): string {
  if (coverShape === "portrait") {
    switch (size) {
      case "lg":
        return "(min-width: 1440px) 180px, 240px";
      case "md":
        return "(min-width: 1440px) 135px, 180px";
      case "sm":
        return "120px";
    }
  }

  switch (size) {
    case "lg":
      return "(min-width: 1440px) 240px, 240px";
    case "md":
      return "180px";
    case "sm":
      return "140px";
  }
}

export const magazineCardShellVariants = cva(
  "group/card-link relative flex w-full min-w-0 flex-col transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--colors-border-focus-outer)",
  {
    variants: {
      background: {
        primary: "bg-bg-card-magazine-primary items-center rounded-sm",
        secondary: "bg-bg-card-magazine-secondary items-center rounded-sm",
        "image-only": "flex-row items-stretch lg:flex-col lg:items-start",
      },
      size: {
        lg: "gap-10",
        md: "gap-8",
        sm: "gap-8",
      },
    },
    compoundVariants: [
      {
        background: "primary",
        size: "lg",
        class: "p-10",
      },
      {
        background: "secondary",
        size: "lg",
        class: "p-10",
      },
      {
        background: "primary",
        size: "md",
        class: "px-6 py-10",
      },
      {
        background: "secondary",
        size: "md",
        class: "px-6 py-10",
      },
      {
        background: "primary",
        size: "sm",
        class: "p-6",
      },
      {
        background: "secondary",
        size: "sm",
        class: "p-6",
      },
      {
        background: "image-only",
        size: ["lg", "md", "sm"],
        class: "gap-4 lg:gap-5",
      },
    ],
    defaultVariants: {
      background: "secondary",
      size: "lg",
    },
  },
);

export const magazineCardTitleVariants = cva(
  "themelight text-center text-text-base-primary",
  {
    variants: {
      size: {
        lg: "heading-md-regular",
        md: "heading-sm-regular",
        sm: "heading-sm-regular",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const magazineCardTitleLinkVariants = cva(
  "rounded-sm group-hover/card-link:underline after:absolute after:inset-0 after:z-1 after:content-[''] focus-visible:outline-none",
  {
    variants: {
      size: {
        lg: "heading-md-regular",
        md: "heading-sm-regular",
        sm: "heading-sm-regular",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const magazineCardImageOnlyTitleLinkVariants = cva(
  "themelight rounded-sm text-text-base-primary hover:underline focus-visible:outline-none",
  {
    variants: {
      size: {
        lg: "heading-md-regular",
        md: "heading-sm-regular",
        sm: "heading-sm-regular",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const magazineCardImageContainerVariants = cva(
  "relative shrink-0 overflow-hidden",
  {
    variants: {
      coverShape: {
        square: "",
        portrait: "",
      },
      size: {
        lg: "",
        md: "",
        sm: "",
      },
    },
    compoundVariants: [
      {
        coverShape: "square",
        size: "lg",
        class: "size-60",
      },
      {
        coverShape: "square",
        size: "md",
        class: "size-[calc(var(--spacing-9)*5)]",
      },
      {
        coverShape: "square",
        size: "sm",
        class: "size-[calc(var(--spacing-7)*5)]",
      },
      {
        coverShape: "portrait",
        size: "lg",
        class: "h-60 max-h-60 w-[calc(var(--spacing-9)*5)]",
      },
      {
        coverShape: "portrait",
        size: "md",
        class: "aspect-3/4 h-[calc(var(--spacing-9)*5)]",
      },
      {
        coverShape: "portrait",
        size: "sm",
        class: "aspect-3/4 w-[calc(var(--spacing-6)*5)]",
      },
    ],
  },
);
