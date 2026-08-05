import { safeRedirectTarget } from "@nr/shared/redirect";
import { AccountHeader } from "@/components/AccountHeader/AccountHeader";

import { SignUpPanel } from "./SignUpPanel";
import { Suspense } from "react";

type SignUpPageSearchParams = {
  redirect_url?: string;
};

type SignUpPageProps = Readonly<{
  searchParams: Promise<SignUpPageSearchParams>;
}>;

async function SignUpPageContent({ searchParams }: SignUpPageProps) {
  const { redirect_url: redirectUrl } = await searchParams;
  const destination = safeRedirectTarget(redirectUrl);

  return (
    <div className="bg-bg-base-primary">
      <div className="flex min-h-screen flex-col">
        <AccountHeader />
        <div className="flex flex-1 items-start justify-center px-5 py-16">
          <SignUpPanel destination={destination} />
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage({ searchParams }: SignUpPageProps) {
  return (
    <Suspense fallback={null}>
      <SignUpPageContent searchParams={searchParams} />
    </Suspense>
  );
}
