import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import { AccountProviderServer } from "@/components/AccountProvider/AccountProviderServer";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { SpinnerIcon } from "@/components/icons/spinner";
import { ManageSubscriptionView } from "@/components/ManageSubscription/ManageSubscriptionView";

function AccountPageLoadingIndicator() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <SpinnerIcon width={32} height={32} />
    </div>
  );
}

export default function ManageSubscriptionPage() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={<AccountPageLoadingIndicator />}>
          <ManageSubscriptionPageInner />
        </Suspense>
      </main>
    </>
  );
}

async function ManageSubscriptionPageInner() {
  const { userId } = await auth();
  if (userId == null) {
    const queryParams = new URLSearchParams({
      redirect_url: "/account/subscription",
    });
    redirect(`/sign-in?${queryParams.toString()}`);
  }

  return (
    <AccountProviderServer>
      <div className="grid-standard gap-y-10 pt-10 pb-16">
        <div className="col-span-12 md:col-span-3">
          <AccountMenu />
        </div>
        <div className="col-span-12 md:col-span-9">
          <ManageSubscriptionView />
        </div>
      </div>
    </AccountProviderServer>
  );
}
