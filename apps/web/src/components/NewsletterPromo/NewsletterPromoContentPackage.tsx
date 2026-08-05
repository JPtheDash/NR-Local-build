"use client";

import { Suspense } from "react";

import { useUser } from "@clerk/nextjs";

import { NewsletterPromo } from "@/components/NewsletterPromo/NewsletterPromo";
import { useNewsletterSubscription } from "@/hooks/use-newsletter-subscription";
import type { NewsletterPromoContentPackageProps } from "@/sanity/map-newsletter-content-package";

const MAX_UNSUBSCRIBED = 3;

const noop = () => {};

const NewsletterPromoContentPackageResolved = ({
  label,
  newsletters,
  viewAllHref,
}: NewsletterPromoContentPackageProps) => {
  const { user } = useUser();
  const { isSubscribed, subscribe } = useNewsletterSubscription(
    newsletters.map((newsletter) => newsletter.id),
  );

  const unsubscribed = newsletters
    .filter((newsletter) => !isSubscribed[newsletter.id])
    .slice(0, MAX_UNSUBSCRIBED);

  if (unsubscribed.length === 0) {
    return null;
  }

  return (
    <NewsletterPromo
      defaultEmail={user?.primaryEmailAddress?.emailAddress}
      label={label}
      newsletters={unsubscribed}
      onSubscribe={(email, selectedIds) => subscribe(selectedIds, email)}
      viewAllHref={viewAllHref}
    />
  );
};

/**
 * Which newsletters are unsubscribed depends on per-request Clerk and
 * follow-state data, so the resolved package renders behind Suspense to keep
 * that lookup off the static prerender's critical path. The fallback shows
 * the same section immediately with the full newsletter list, so the shell
 * never blocks and readers rarely see a loading state.
 */
export const NewsletterPromoContentPackage = ({
  label,
  newsletters,
  viewAllHref,
}: NewsletterPromoContentPackageProps) => (
  <Suspense
    fallback={
      <NewsletterPromo
        label={label}
        newsletters={newsletters.slice(0, MAX_UNSUBSCRIBED)}
        onSubscribe={noop}
        viewAllHref={viewAllHref}
      />
    }
  >
    <NewsletterPromoContentPackageResolved
      label={label}
      newsletters={newsletters}
      viewAllHref={viewAllHref}
    />
  </Suspense>
);

NewsletterPromoContentPackage.displayName = "NewsletterPromoContentPackage";
