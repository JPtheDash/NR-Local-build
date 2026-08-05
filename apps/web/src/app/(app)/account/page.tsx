import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import { AccountProviderServer } from "@/components/AccountProvider/AccountProviderServer";
import { AccountSummary } from "@/components/AccountSummary/AccountSummary";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { SpinnerIcon } from "@/components/icons/spinner";

// TODO(NR-549): swap for a skeleton once one exists for this layout.
function AccountPageLoadingIndicator() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <SpinnerIcon width={32} height={32} />
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={<AccountPageLoadingIndicator />}>
          <AccountPageInner />
        </Suspense>
      </main>
    </>
  );
}

async function AccountPageInner() {
  const { userId } = await auth();
  if (userId == null) {
    const queryParams = new URLSearchParams({ redirect_url: "/account" });
    redirect(`/sign-in?${queryParams.toString()}`);
  }

  return (
    <AccountProviderServer>
      <div className="grid-standard gap-y-10 pt-10 pb-16">
        <div className="col-span-12 md:col-span-3">
          <AccountMenu />
        </div>
        <div className="col-span-12 md:col-span-9">
          <AccountSummary />
        </div>
      </div>
    </AccountProviderServer>
  );
}
