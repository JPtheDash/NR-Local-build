import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { SpinnerIcon } from "@/components/icons/spinner";
import { SubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation";
import { mockSubscriptionCancelledConfirmation } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation.mocks";

function AccountPageLoadingIndicator() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <SpinnerIcon width={32} height={32} />
    </div>
  );
}

export default function SubscriptionCancelledPage() {
  return (
    <>
      <BasicHeader />
      <Suspense fallback={<AccountPageLoadingIndicator />}>
        <SubscriptionCancelledPageInner />
      </Suspense>
    </>
  );
}

async function SubscriptionCancelledPageInner() {
  const { userId } = await auth();
  if (userId == null) {
    const queryParams = new URLSearchParams({
      redirect_url: "/account/subscription/cancelled",
    });
    redirect(`/sign-in?${queryParams.toString()}`);
  }

  return (
    <SubscriptionCancelledConfirmation
      {...mockSubscriptionCancelledConfirmation}
    />
  );
}
