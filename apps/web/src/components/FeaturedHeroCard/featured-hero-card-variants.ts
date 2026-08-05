import { cva } from "class-variance-authority";

export const featuredHeroShellVariants = cva(
  "box-border flex w-full shrink-0 flex-col",
  {
    variants: {
      size: {
        lg: "items-end gap-8",
        sm: "items-start gap-8",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const featuredHeroHeaderVariants = cva(
  "items-center text-center flex w-full min-w-0 flex-col",
  {
    variants: {
      size: {
        lg: "gap-5",
        sm: "gap-6 px-5",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const featuredHeroTitleVariants = cva(
  "w-full group-hover/card-link:underline",
  {
    variants: {
      size: {
        lg: "heading-xl-regular",
        sm: "heading-lg-regular",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const featuredHeroImageFrameVariants = cva(
  "relative w-full shrink-0 overflow-hidden rounded-sm",
  {
    variants: {
      imageAspectRatio: {
        square: "aspect-square",
        "3/2": "aspect-3/2",
      },
      showImageBorder: {
        true: "border-(length:--spacing-4) border-solid border-border-base-secondary",
        false: "",
      },
    },
    defaultVariants: {
      imageAspectRatio: "square",
      showImageBorder: true,
    },
  },
);

export const featuredHeroContentStackVariants = cva(
  "flex w-full min-w-0 flex-col items-start gap-8",
  {
    variants: {
      imagePosition: {
        above: "flex-col-reverse",
        below: "",
      },
    },
    defaultVariants: {
      imagePosition: "below",
    },
  },
);

export const featuredHeroRelatedStoriesLabelVariants = cva("", {
  variants: {
    size: {
      lg: "label-lg-regular",
      sm: "w-full label-sm-regular",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

export const featuredHeroRelatedStoryTitleVariants = cva("", {
  variants: {
    layout: {
      featured: "heading-sm-regular",
      pair: "heading-xs-regular",
      thumbnail: "heading-2xs-regular",
    },
  },
});
