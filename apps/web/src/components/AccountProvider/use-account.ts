"use client";

import { useUser } from "@clerk/nextjs";
import { use } from "react";

import { AccountContext } from "@/components/AccountProvider/account-context";

/**
 * Reads the current user's name (via Clerk's useUser()) and subscription —
 * including its billing address and stored payment method — (populated once
 * server-side by AccountProviderServer and shared by every consumer on the
 * page).
 */
export function useAccount() {
  const { subscription, refetchSubscription, promoBanner } =
    use(AccountContext);
  const clerkUser = useUser();

  return {
    firstName: clerkUser.user?.firstName ?? "",
    lastName: clerkUser.user?.lastName ?? "",
    subscription,
    refetchSubscription,
    promoBanner,
  };
}
