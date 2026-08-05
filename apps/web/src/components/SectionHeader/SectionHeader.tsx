import type { ComponentPropsWithRef } from "react";
import type { VariantProps } from "class-variance-authority";

import {
  sectionHeaderDotVariants,
  sectionHeaderLabelVariants,
  sectionHeaderSecondaryTextVariants,
  sectionHeaderVariants,
} from "@/components/SectionHeader/section-header-variants";
import { LiveDotIcon } from "@/components/icons/live-dot";
import { Separator } from "@/components/ui/separator/separator";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { SemanticHeading } from "@/components/ui/semantic-heading/semantic-heading";
import { cn } from "@/lib/cn";

export type SectionHeaderHeadingTag = Extract<
  SemanticHeadingTag,
  "h2" | "h3" | "h4"
>;

const defaultHeadingTag: SectionHeaderHeadingTag = "h2";

export type SectionHeaderProps = Readonly<
  Omit<ComponentPropsWithRef<"div">, "children"> &
    VariantProps<typeof sectionHeaderVariants> & {
      headingAs?: SectionHeaderHeadingTag;
      headingId?: string;
      label: string;
      secondaryText?: string;
    }
>;

export const SectionHeader = ({
  className,
  headingAs = defaultHeadingTag,
  headingId,
  label,
  ref,
  secondaryText,
  size,
  ...props
}: SectionHeaderProps) => {
  const resolvedSize = size ?? "sm";

  return (
    <div
      ref={ref}
      className={cn(sectionHeaderVariants({ size: resolvedSize }), className)}
      {...props}
    >
      <LiveDotIcon
        className={sectionHeaderDotVariants({ size: resolvedSize })}
      />
      <SemanticHeading
        as={headingAs}
        className={cn(
          "m-0 p-0",
          sectionHeaderLabelVariants({ size: resolvedSize }),
        )}
        id={headingId}
      >
        {label}
      </SemanticHeading>
      {secondaryText ? (
        <div className="flex items-center gap-2">
          <Separator
            className="h-3 self-center"
            decorative
            orientation="vertical"
          />
          <p
            className={sectionHeaderSecondaryTextVariants({
              size: resolvedSize,
            })}
          >
            {secondaryText}
          </p>
        </div>
      ) : null}
    </div>
  );
};

SectionHeader.displayName = "SectionHeader";
