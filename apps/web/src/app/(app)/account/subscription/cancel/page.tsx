import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import { AccountProviderServer } from "@/components/AccountProvider/AccountProviderServer";
import { CancelSubscription } from "@/components/CancelSubscription/CancelSubscription";
import { mockCancelSubscription } from "@/components/CancelSubscription/CancelSubscription.mocks";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { SpinnerIcon } from "@/components/icons/spinner";

function AccountPageLoadingIndicator() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <SpinnerIcon width={32} height={32} />
    </div>
  );
}

export default function CancelSubscriptionPage() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={<AccountPageLoadingIndicator />}>
          <CancelSubscriptionPageInner />
        </Suspense>
      </main>
    </>
  );
}

async function CancelSubscriptionPageInner() {
  const { userId } = await auth();
  if (userId == null) {
    const queryParams = new URLSearchParams({
      redirect_url: "/account/subscription/cancel",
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
          <CancelSubscription
            {...mockCancelSubscription}
            continueCancelHref="/account/subscription/cancelled"
            keepSubscriptionHref="/account/subscription"
          />
        </div>
      </div>
    </AccountProviderServer>
  );
}
