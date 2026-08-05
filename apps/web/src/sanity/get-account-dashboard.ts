import { auth } from "@clerk/nextjs/server";
import { unstable_rethrow } from "next/navigation";

import type { ACCOUNT_DASHBOARD_QUERY_RESULT } from "@nr/sanity/types";
import { ACCOUNT_DASHBOARD_QUERY } from "@nr/sanity/queries";

import {
  buildUserSubscriptionContext,
  selectPromoBanner,
} from "@/lib/account/resolve-promo-banner";
import type { PromoBannerCandidate } from "@/lib/account/resolve-promo-banner";
import {
  getEntitlements,
  parseEntitlementSessionClaims,
} from "@/lib/entitlements";
import type { RequestFetchOptions } from "@/sanity/live";
import { sanityFetch } from "@/sanity/live";

export type AccountDashboardPromoBanner = PromoBannerCandidate;

/** Cached Sanity fetch for Account Dashboard CMS config (e.g. promo banners). */
export async function getAccountDashboard({
  perspective,
  stega,
}: RequestFetchOptions): Promise<ACCOUNT_DASHBOARD_QUERY_RESULT> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: ACCOUNT_DASHBOARD_QUERY,
    perspective,
    stega,
  });

  return data;
}

/** Route-handler variant: always published content, never stega-encoded. */
export async function getPublishedAccountDashboard(): Promise<ACCOUNT_DASHBOARD_QUERY_RESULT> {
  return getAccountDashboard({ perspective: "published", stega: false });
}

/** Resolves the promo banner to show for the current user after CMS fetch. */
export async function getAccountDashboardPromoBanner(
  options: RequestFetchOptions,
): Promise<AccountDashboardPromoBanner | null> {
  const [{ userId, sessionClaims }, dashboard] = await Promise.all([
    auth(),
    getAccountDashboard(options),
  ]);

  const claims = parseEntitlementSessionClaims(sessionClaims);
  const now = Math.floor(Date.now() / 1000);

  try {
    const { ents } =
      userId == null
        ? { ents: claims.ents ?? {} }
        : await getEntitlements(userId, claims);

    return selectPromoBanner(
      dashboard?.promoBanner ?? [],
      buildUserSubscriptionContext(ents, now),
    );
  } catch (error) {
    // Subscription lookup is best-effort: a Recurly outage must not break the
    // dashboard. Rethrow the prerender-abort signal so it isn't swallowed.
    unstable_rethrow(error);
    return selectPromoBanner(
      dashboard?.promoBanner ?? [],
      buildUserSubscriptionContext(claims.ents ?? {}, now),
    );
  }
}
