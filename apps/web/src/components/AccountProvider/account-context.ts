"use client";

import { createContext } from "react";

import type { UserSubscription } from "@/lib/account/subscription";
import type { AccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";

export type AccountContextValue = {
  subscription: UserSubscription | null;
  refetchSubscription: () => Promise<void>;
  promoBanner: AccountDashboardPromoBanner | null;
};

// Default lets consumers render outside a provider (Storybook, tests) as a
// signed-out no-op, mirroring the FollowsContext/SignInDialogContext convention.
export const AccountContext = createContext<AccountContextValue>({
  subscription: null,
  refetchSubscription: () => Promise.resolve(),
  promoBanner: null,
});
