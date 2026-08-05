"use client";

import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";

import { AccountContext } from "@/components/AccountProvider/account-context";
import type { UserSubscription } from "@/lib/account/subscription";
import { accountResponseSchema } from "@/lib/account/user-subscription-schema";
import type { AccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";

export type AccountProviderProps = Readonly<{
  initialSubscription: UserSubscription | null;
  initialPromoBanner: AccountDashboardPromoBanner | null;
  children: ReactNode;
}>;

/**
 * Holds the current user's subscription — including its billing address and
 * stored payment method — and promo banner, resolved once server-side by
 * AccountProviderServer, so sibling client components (AccountMenu,
 * AccountSummary) share one Recurly/Sanity lookup instead of each fetching it
 * independently.
 */
export const AccountProvider = ({
  initialSubscription,
  initialPromoBanner,
  children,
}: AccountProviderProps) => {
  const [subscription, setSubscription] = useState(initialSubscription);

  const refetchSubscription = useCallback(async () => {
    const response = await fetch("/api/me/account");
    if (!response.ok) {
      return;
    }
    const data = accountResponseSchema.parse(await response.json());
    setSubscription(data.subscription);
  }, []);

  const value = useMemo(
    () => ({
      subscription,
      refetchSubscription,
      promoBanner: initialPromoBanner,
    }),
    [subscription, refetchSubscription, initialPromoBanner],
  );

  return <AccountContext value={value}>{children}</AccountContext>;
};

AccountProvider.displayName = "AccountProvider";
