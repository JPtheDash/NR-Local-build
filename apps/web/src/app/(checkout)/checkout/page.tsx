import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { isRelativeUrl } from "@nr/shared/redirect";

import { CheckoutPageContent } from "@/components/CheckoutPage/CheckoutPageContent";
import { CheckoutPageSkeleton } from "@/components/CheckoutPage/CheckoutPageSkeleton";
import { getCheckoutCountrySettings } from "@/sanity/get-checkout-country-settings";
import { getRequestFetchOptions } from "@/sanity/live";

type Props = PageProps<"/checkout">;

async function validateSearchParams(searchParams: Props["searchParams"]) {
  const {
    plan,
    coupon,
    ref,
    requiresShipping,
    nextId: daisyChainId,
    returnUrl,
  } = await searchParams;

  if (!plan || Array.isArray(plan)) {
    redirect("/subscribe");
  }

  const returnUrlParam = Array.isArray(returnUrl) ? undefined : returnUrl;

  return {
    plan,
    coupon,
    ref,
    requiresShipping,
    daisyChainId,
    // Invalid/absolute returnUrl values are dropped here, not stored.
    returnUrl: isRelativeUrl(returnUrlParam) ? returnUrlParam : undefined,
  };
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  await validateSearchParams(searchParams);
  return {};
}

async function CheckoutPageInner({ searchParams }: Readonly<Props>) {
  const { plan, coupon, ref, requiresShipping, daisyChainId, returnUrl } =
    await validateSearchParams(searchParams);
  const fetchOptions = await getRequestFetchOptions();
  const countrySettings = await getCheckoutCountrySettings(fetchOptions);

  return (
    <CheckoutPageContent
      // key forces a full remount (resetting all internal state) when params change
      key={`${plan}:${Array.isArray(coupon) ? "" : (coupon ?? "")}:${Array.isArray(ref) ? "" : (ref ?? "")}:${Array.isArray(daisyChainId) ? "" : (daisyChainId ?? "")}`}
      planCode={plan}
      couponCode={Array.isArray(coupon) ? undefined : coupon}
      refParam={Array.isArray(ref) ? undefined : ref}
      daisyChainId={Array.isArray(daisyChainId) ? undefined : daisyChainId}
      requiresShipping={requiresShipping === "true"}
      returnUrl={returnUrl}
      countrySettings={countrySettings}
    />
  );
}

export default function CheckoutPage(props: Readonly<Props>) {
  return (
    <Suspense fallback={<CheckoutPageSkeleton />}>
      <CheckoutPageInner {...props} />
    </Suspense>
  );
}
