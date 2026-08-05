import type { ComponentPropsWithRef } from "react";

import type { NewsletterCardProps } from "@/components/NewsletterCard/NewsletterCard.types";
import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { NewsletterPromoInteractive } from "@/components/NewsletterPromo/NewsletterPromoInteractive";
import type { NewsletterPromoVariant } from "@/components/NewsletterPromo/NewsletterPromoInteractive";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

export type NewsletterPromoItem = Readonly<
  Pick<NewsletterCardProps, "title" | "description"> & {
    id: string;
    frequency: string;
    image?: NewsletterCardImage;
  }
>;

export type NewsletterPromoProps = Readonly<
  Omit<ComponentPropsWithRef<"div">, "children"> & {
    defaultEmail?: string;
    headingAs?: SectionHeaderHeadingTag;
    label: string;
    newsletters: readonly NewsletterPromoItem[];
    /**
     * Return a promise resolving whether every subscription succeeded and the
     * form shows the matching success or error state; return void when the
     * caller provides its own feedback (e.g. optimistic subscription state).
     */
    onSubscribe: (
      email: string,
      selectedIds: string[],
    ) => Promise<boolean> | void;
    topSpacing?: boolean;
    variant?: NewsletterPromoVariant;
    viewAllHref?: string;
  }
>;

const ResponsiveSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

export const NewsletterPromo = ({
  className,
  defaultEmail,
  headingAs = "h2",
  label,
  newsletters,
  onSubscribe,
  ref,
  topSpacing = true,
  variant = "default",
  viewAllHref,
  ...props
}: NewsletterPromoProps) => (
  <div
    ref={ref}
    className={cn("grid-standard bg-bg-base-primary", className)}
    {...props}
  >
    {topSpacing && <ResponsiveSpacer />}
    <NewsletterPromoInteractive
      className="col-span-12"
      defaultEmail={defaultEmail}
      headingAs={headingAs}
      label={label}
      newsletters={newsletters}
      onSubscribe={onSubscribe}
      variant={variant}
      viewAllHref={viewAllHref}
    />
    <ResponsiveSpacer />
  </div>
);

NewsletterPromo.displayName = "NewsletterPromo";
