import Link from "next/link";

import { NationalReviewLogo } from "@/components/icons/national-review-logo";
import { cn } from "@/lib/cn";

export type AccountHeaderDividerProps = Readonly<{ className?: string }>;

/**
 * Double-rule divider used beneath the account-page logo — two hairline
 * rules stacked 3px apart, the National Review editorial motif.
 * This should be replaced with a divider ui component when it's created.
 */
export function AccountHeaderDivider({ className }: AccountHeaderDividerProps) {
  return (
    <div className={cn("flex w-full flex-col gap-0.75", className)}>
      <div className={cn("border-border-base-primary", "w-full border-t")} />
      <div className={cn("border-border-base-primary", "w-full border-t")} />
    </div>
  );
}

export type AccountHeaderProps = Readonly<{
  className?: string;
  /**
   * When true (default), the logo links to the site root. Set to false to
   * render a non-interactive logo — e.g. on the home page itself, or where
   * the header is already nested inside another link.
   */
  linkToHome?: boolean;
}>;

/**
 * Branded header for account pages (sign in, sign up, …)
 */
export function AccountHeader({
  className,
  linkToHome = true,
}: AccountHeaderProps) {
  const logo = (
    <NationalReviewLogo className="text-bg-logo-default h-4.5 w-auto md:h-8.5" />
  );

  return (
    <header
      className={cn(
        "flex w-full flex-col items-center gap-4 px-5 pt-4",
        "md:gap-6 md:pt-6",
        className,
      )}
    >
      {linkToHome ? (
        <Link
          href="/"
          aria-label="National Review home"
          className="inline-flex"
        >
          {logo}
        </Link>
      ) : (
        logo
      )}
      <AccountHeaderDivider />
    </header>
  );
}
