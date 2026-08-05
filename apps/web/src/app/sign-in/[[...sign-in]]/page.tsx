import { safeRedirectTarget } from "@nr/shared/redirect";
import { AccountHeader } from "@/components/AccountHeader/AccountHeader";

import { SignInPanel } from "./SignInPanel";
import { Suspense } from "react";

type SignInPageSearchParams = {
  redirect_url?: string;
};

type SignInPageProps = Readonly<{
  searchParams: Promise<SignInPageSearchParams>;
}>;

async function SignInPageContent({ searchParams }: SignInPageProps) {
  const { redirect_url: redirectUrl } = await searchParams;
  const destination = safeRedirectTarget(redirectUrl);

  return (
    <div className="bg-bg-base-primary">
      <div className="flex min-h-screen flex-col">
        <AccountHeader />
        <div className="flex flex-1 items-start justify-center px-5 py-16">
          <SignInPanel destination={destination} />
        </div>
      </div>
    </div>
  );
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <Suspense fallback={null}>
      <SignInPageContent searchParams={searchParams} />
    </Suspense>
  );
}
