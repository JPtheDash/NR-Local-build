import { isKnownNewsletterId } from "@nr/shared/newsletter-ids";
import type { NewsletterId } from "@nr/shared/newsletter-ids";
import { stegaClean } from "next-sanity";

/**
 * Resolves the "Newsletter ID" a newsletter document carries — the closed-set
 * field a subscription row is keyed on, not the document `_id` a reference
 * dereferences to.
 *
 * Anything outside the set is dropped rather than forwarded: the capture
 * endpoint validates only that the id is a non-empty string, so an unknown
 * value would return 200 and write a row nothing downstream can match. Failing
 * closed means the sign-up is simply not offered.
 */
export const resolveNewsletterId = (
  value: string | null | undefined,
): NewsletterId | undefined => {
  const newsletterId = stegaClean(value ?? "").trim();

  return isKnownNewsletterId(newsletterId) ? newsletterId : undefined;
};
