import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

export const badgeVariants = cva(
  "box-border inline-flex shrink-0 items-center border border-solid",
  {
    variants: {
      variant: {
        default:
          "justify-center rounded-sm border-border-badge-primary-default bg-bg-badge-primary-default text-text-badge-primary-base-default hover:border-border-badge-primary-hover hover:bg-bg-badge-primary-hover hover:text-text-badge-primary-base-hover",
        outline:
          "justify-center rounded-sm border-border-badge-secondary-default bg-bg-badge-secondary-default text-text-badge-secondary-base-default",
        live: "group justify-center gap-1 rounded-sm border-border-badge-live-default bg-bg-badge-live-default text-text-badge-live-base-default hover:border-border-badge-live-hover hover:bg-bg-badge-live-hover hover:text-text-badge-live-base-hover",
        video:
          "justify-center overflow-hidden rounded-full border-border-badge-media-default bg-bg-badge-media-default text-text-badge-media-base-default backdrop-blur-[10px] hover:bg-bg-badge-media-hover",
        audio:
          "justify-center overflow-hidden rounded-full border-border-badge-media-default bg-bg-badge-media-default text-text-badge-media-base-default backdrop-blur-[10px] hover:bg-bg-badge-media-hover",
        gallery:
          "justify-center overflow-hidden rounded-full border-border-badge-media-default bg-bg-badge-media-default text-text-badge-media-base-default backdrop-blur-[10px] hover:bg-bg-badge-media-hover",
        comments:
          "group justify-start overflow-hidden rounded-sm bg-bg-badge-comments-default text-text-badge-comments-base-default backdrop-blur-[10px] hover:bg-bg-badge-comments-hover hover:text-text-badge-comments-base-hover",
        destructive:
          "justify-center rounded-sm border-border-badge-destructive-default bg-bg-base-destructive text-text-badge-destructive-base-default hover:border-border-badge-destructive-hover hover:bg-bg-badge-destructive-hover hover:text-text-badge-destructive-base-hover",
      },
      size: {
        md: "h-6",
        sm: "h-5",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "outline"],
        size: "md",
        class: "min-w-12 px-1.5",
      },
      {
        variant: ["default", "outline"],
        size: "sm",
        class: "min-w-12 px-1.5",
      },
      {
        variant: "live",
        size: "md",
        class: "min-w-12 px-1.5",
      },
      {
        variant: "live",
        size: "sm",
        class: "min-w-12 px-1.5",
      },
      {
        variant: "gallery",
        size: "md",
        class: "gap-1 px-1.5",
      },
      {
        variant: "gallery",
        size: "sm",
        class: "gap-0.5 px-1.5",
      },
      {
        variant: ["video", "audio"],
        size: "md",
        class: "gap-1 px-1.5",
      },
      {
        variant: ["video", "audio"],
        size: "sm",
        class: "gap-0.5 px-1.5",
      },
      {
        variant: "comments",
        size: "md",
        class: "gap-1 p-0.5",
      },
      {
        variant: "comments",
        size: "sm",
        class: "gap-0.5 p-0.5",
      },
      {
        variant: "destructive",
        size: "md",
        class: "min-w-12 px-1.5",
      },
      {
        variant: "destructive",
        size: "sm",
        class: "min-w-12 px-1.5",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export type BadgeVariant = NonNullable<
  VariantProps<typeof badgeVariants>["variant"]
>;

export type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>["size"]>;
