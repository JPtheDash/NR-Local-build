import { auth } from "@clerk/nextjs/server";
import { unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";

import { AccountProvider } from "@/components/AccountProvider/AccountProvider";
import { getCurrentUserSubscription } from "@/lib/account/subscription";
import type { UserSubscription } from "@/lib/account/subscription";
import { getAccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";
import type { AccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";
import { getRequestFetchOptions } from "@/sanity/live";

export type AccountProviderServerProps = Readonly<{
  children: ReactNode;
}>;

async function resolveInitialSubscription(
  userId: string,
): Promise<UserSubscription | null> {
  try {
    const { subscription } = await getCurrentUserSubscription(userId);
    return subscription;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

async function resolveInitialPromoBanner(): Promise<AccountDashboardPromoBanner | null> {
  try {
    const fetchOptions = await getRequestFetchOptions();
    return await getAccountDashboardPromoBanner(fetchOptions);
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function AccountProviderServer({
  children,
}: AccountProviderServerProps) {
  const { userId } = await auth();
  const [initialSubscription, initialPromoBanner] = await Promise.all([
    userId == null ? Promise.resolve(null) : resolveInitialSubscription(userId),
    resolveInitialPromoBanner(),
  ]);

  return (
    <AccountProvider
      initialPromoBanner={initialPromoBanner}
      initialSubscription={initialSubscription}
    >
      {children}
    </AccountProvider>
  );
}

AccountProviderServer.displayName = "AccountProviderServer";
