import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

export const newsletterFormShellClassName = cn(
  "flex w-full flex-col items-center rounded-base",
);

export const newsletterFormDefaultActiveShellClassName = cn(
  // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Required minimum height to match designs
  "min-h-[348px] justify-start gap-4 border-8 border-solid border-border-base-secondary p-10 lg:justify-between lg:gap-0",
);

export const newsletterFormDefaultSectionClassName = cn("w-full shrink-0");

export const newsletterFormDefaultSubscribedShellClassName = cn(
  // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Required minimum height to match designs
  "min-h-[348px] justify-center border-8 border-solid border-border-base-secondary p-10",
);

export const newsletterFormCompactActiveShellClassName = cn(
  // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Required minimum height to match designs
  "min-h-[104px] justify-between gap-2",
);

export const newsletterFormCompactSubscribedShellClassName =
  cn("justify-center");

export const newsletterFormInlineActiveShellClassName = cn("gap-2");

export const newsletterFormInlineSubscribedShellClassName =
  cn("justify-center");

/**
 * Unlike the other sizes this keeps the field label visible — it names which
 * newsletter is being signed up for, which is the whole point of the inline
 * placement.
 */
export const newsletterFormInlineRowClassName = cn(
  "grid w-full grid-cols-1 items-end gap-2 lg:grid-cols-[minmax(0,1fr)_auto]",
);

export const newsletterFormCopyVariants = cva(
  "flex w-full flex-col items-start",
  {
    variants: {
      size: {
        default: "gap-4",
        compact: "",
        inline: "",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const newsletterFormHeadingClassName = cn("w-full heading-sm-regular");

export const newsletterFormSelectionClassName = cn(
  "w-full body-xs-regular text-text-base-secondary",
);

export const newsletterFormDisclaimerClassName = cn(
  "w-full shrink-0 body-xs-regular text-text-base-secondary",
);

export const newsletterFormSuccessHeadingClassName = cn(
  "w-full heading-sm-regular",
);

export const newsletterFormSuccessBodyClassName = cn(
  "w-full body-xs-regular text-text-base-secondary",
);

export const newsletterFormFieldRowClassName = cn(
  "grid w-full grid-cols-1 gap-2 [&_label]:sr-only",
);

export const newsletterFormCompactRowClassName = cn(
  "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 [&_label]:sr-only",
);

export type NewsletterFormSize = "default" | "compact" | "inline";

export type NewsletterFormShellSize = NonNullable<
  VariantProps<typeof newsletterFormCopyVariants>["size"]
>;
