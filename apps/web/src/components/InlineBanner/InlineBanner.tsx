"use client";

import { cva } from "class-variance-authority";

import { Badge } from "@/components/Badge/Badge";
import { cn } from "@/lib/cn";

export type InlineBannerVariant = "default" | "onlineExclusive";

export type InlineBannerProps = Readonly<{
  badgeLabel?: string;
  headline?: string;
  detail?: string;
  footerNote?: string;
  variant?: InlineBannerVariant;
  className?: string;
}>;

const inlineBannerContainerVariants = cva(
  "flex flex-col items-start border p-4",
  {
    variants: {
      variant: {
        default:
          "bg-bg-banner-default border-border-badge-primary-default gap-1 rounded-sm",
        onlineExclusive:
          "bg-bg-base-tertiary border-border-base-primary rounded-base gap-2",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const inlineBannerDetailVariants = cva("text-text-base-secondary", {
  variants: {
    variant: {
      default: "body-xs-regular",
      onlineExclusive: "body-sm-regular",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export function InlineBanner({
  badgeLabel,
  headline,
  detail,
  footerNote,
  variant = "default",
  className,
}: InlineBannerProps) {
  const hasContent =
    badgeLabel != null ||
    headline != null ||
    detail != null ||
    footerNote != null;

  if (!hasContent) {
    return null;
  }

  return (
    <div
      className={cn(inlineBannerContainerVariants({ variant }), className)}
      data-testid="inline-banner"
    >
      {badgeLabel != null && (
        <Badge label={badgeLabel} size="sm" variant="destructive" />
      )}

      {headline != null && <p className="body-sm-medium">{headline}</p>}

      {detail != null && (
        <p className={inlineBannerDetailVariants({ variant })}>{detail}</p>
      )}

      {footerNote != null && (
        <p className="body-xs-regular text-text-base-secondary">{footerNote}</p>
      )}
    </div>
  );
}
