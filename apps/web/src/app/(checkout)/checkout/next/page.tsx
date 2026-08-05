import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DaisyChainProvider } from "@/components/CheckoutDaisyChain/DaisyChainProvider";
import { DaisyChainStepRouter } from "@/components/CheckoutDaisyChain/DaisyChainStepRouter";
import { SpinnerIcon } from "@/components/icons/spinner";
import { formatCents } from "@/lib/currency";
import { signCheckoutSession } from "@/lib/checkout-session";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import { getDefaultClaims } from "@/lib/checkout/default-claims";
import {
  createUpsellCheckoutSession,
  signGiftToken,
} from "@/lib/checkout/upsell";
import { getRecurlyClient, recurlyCodeId } from "@/lib/recurly/client";
import type {
  AvailableDaisyChainStep,
  CheckoutDaisyChain,
  DaisyChainStepData,
} from "@/hooks/use-daisy-chain";
import { getCheckoutDaisyChain } from "@/sanity/get-checkout-daisy-chain";
import { getRequestFetchOptions } from "@/sanity/live";

type Props = {
  searchParams: Promise<{
    nextId?: string;
    subscriptionId?: string;
  }>;
};

async function fetchActiveRecurlyPlan(planCode: string) {
  try {
    const plan = await getRecurlyClient().getPlan(recurlyCodeId(planCode));
    return plan.state === "active" ? plan : null;
  } catch {
    return null;
  }
}

async function fetchRedeemableCoupon(couponCode: string) {
  try {
    const coupon = await getRecurlyClient().getCoupon(
      recurlyCodeId(couponCode),
    );
    return coupon.state === "redeemable" ? coupon : null;
  } catch {
    return null;
  }
}

type StepCheckInput = {
  daisyChain: CheckoutDaisyChain;
  daisyChainId: string;
  subscriptionId: string | undefined;
  authenticatedUserId: string | null;
};

async function checkUpsellStep(input: StepCheckInput): Promise<{
  step: "upsell";
  data: NonNullable<DaisyChainStepData["upsell"]>;
} | null> {
  if (input.subscriptionId == null) {
    return null;
  }

  const result = await createUpsellCheckoutSession(
    { subscriptionId: input.subscriptionId },
    input.authenticatedUserId,
  );
  if (!result.ok || result.pricing.upsell == null) {
    return null;
  }

  const claims: CheckoutSessionClaims = {
    ...result.claims,
    ...getDefaultClaims(),
    totalCents: result.pricing.totalCents,
  };
  const { upsell } = result.pricing;

  return {
    step: "upsell",
    data: {
      sessionToken: signCheckoutSession(claims),
      offerExpiresAt: upsell.offerExpiresAt,
      title: upsell.planName,
      pricePerWeek: formatCents(upsell.pricePerWeek),
      savingsAmount: formatCents(upsell.savingsAmount),
      weeklyPrice: formatCents(upsell.weeklyPrice),
      discountPercent: upsell.discountPercent,
      dueToday: formatCents(upsell.dueToday),
      savedAmount: formatCents(upsell.savedAmount),
    },
  };
}

async function checkGiftStep(input: StepCheckInput): Promise<{
  step: "gift";
  data: NonNullable<DaisyChainStepData["gift"]>;
} | null> {
  const { giftPlan } = input.daisyChain;
  if (giftPlan?.planCode == null || input.subscriptionId == null) {
    return null;
  }

  const activePlan = await fetchActiveRecurlyPlan(giftPlan.planCode);
  if (activePlan == null) {
    return null;
  }

  const clerkUserId = input.authenticatedUserId;
  if (clerkUserId == null) {
    return null;
  }

  return {
    step: "gift",
    data: {
      subscriptionId: input.subscriptionId,
      giftToken: signGiftToken({
        subscriptionId: input.subscriptionId,
        clerkUserId,
      }),
      planCode: giftPlan.planCode,
      planName: giftPlan.title,
    },
  };
}

async function checkShareStep(
  daisyChain: CheckoutDaisyChain,
  daisyChainId: string,
): Promise<{
  step: "share";
  data: NonNullable<DaisyChainStepData["share"]>;
} | null> {
  const couponCode = daisyChain.shareCouponCode;
  if (couponCode == null || couponCode.length === 0) {
    return null;
  }

  const coupon = await fetchRedeemableCoupon(couponCode);
  return coupon == null
    ? null
    : { step: "share", data: { couponCode, daisyChainId } };
}

function checkDonateStep(daisyChain: CheckoutDaisyChain): {
  step: "donate";
  data: NonNullable<DaisyChainStepData["donate"]>;
} | null {
  const config = daisyChain.donationConfiguration;
  if (
    config?._id == null ||
    config.donationItemCode == null ||
    config.donationItemCode.length === 0 ||
    typeof config.minimum !== "number" ||
    typeof config.maximum !== "number"
  ) {
    return null;
  }

  const giftImageUrl = config.giftImage?.url;
  const giftImageAlt = config.giftImage?.alt;

  return {
    step: "donate",
    data: {
      donationConfigurationId: config._id,
      minimum: config.minimum,
      maximum: config.maximum,
      threshold: config.threshold ?? null,
      giftImage:
        giftImageUrl == null || giftImageUrl.length === 0
          ? null
          : {
              url: giftImageUrl,
              alt: giftImageAlt ?? "",
            },
    },
  };
}

function checkNewsletterStep(daisyChain: CheckoutDaisyChain): {
  step: "newsletter";
  data: NonNullable<DaisyChainStepData["newsletter"]>;
} | null {
  const newsletters = daisyChain.newsletters ?? [];
  return newsletters.length > 0
    ? { step: "newsletter", data: { newsletters } }
    : null;
}

type LoadedDaisyChainSteps = {
  steps: AvailableDaisyChainStep[];
  stepData: DaisyChainStepData;
};

async function loadDaisyChainSteps(
  input: StepCheckInput,
): Promise<LoadedDaisyChainSteps> {
  const [upsell, gift, share, donate, newsletter] = await Promise.all([
    checkUpsellStep(input).catch(() => null),
    checkGiftStep(input).catch(() => null),
    checkShareStep(input.daisyChain, input.daisyChainId).catch(() => null),
    Promise.resolve(checkDonateStep(input.daisyChain)),
    Promise.resolve(checkNewsletterStep(input.daisyChain)),
  ]);

  // WRITE US and DOWNLOAD APP are stubs and are never added to the sequence.
  const results = [upsell, gift, share, donate, newsletter].filter(
    (result): result is NonNullable<typeof result> => result != null,
  );

  return {
    steps: results.map((result) => result.step),
    stepData: {
      ...(upsell == null ? {} : { upsell: upsell.data }),
      ...(gift == null ? {} : { gift: gift.data }),
      ...(share == null ? {} : { share: share.data }),
      ...(donate == null ? {} : { donate: donate.data }),
      ...(newsletter == null ? {} : { newsletter: newsletter.data }),
    },
  };
}

async function DaisyChainPageInner({ searchParams }: Readonly<Props>) {
  const params = await searchParams;
  const { nextId: daisyChainId } = params;

  // A daisy chain is required to render this flow. If none exists, then we redirect to not orphan the user.
  if (daisyChainId == null || daisyChainId.length === 0) {
    redirect("/");
  }

  const daisyChain = await getCheckoutDaisyChain({
    ...(await getRequestFetchOptions()),
    id: daisyChainId,
  });

  if (!daisyChain) {
    redirect("/");
  }

  const { userId } = await auth();

  // The daisy chain always follows an authenticated purchase — either the
  // buyer was already signed in or checkout auto-signs in a newly created
  // guest account. No session here means that never happened, so there's no
  // authenticated account to hand off to these steps.
  if (userId == null) {
    redirect("/");
  }

  const { steps, stepData } = await loadDaisyChainSteps({
    daisyChain,
    daisyChainId,
    subscriptionId: params.subscriptionId,
    authenticatedUserId: userId,
  });

  // No configured steps survived the checks — nothing to show, so don't
  // orphan the user in an empty daisy chain.
  if (steps.length === 0) {
    redirect("/");
  }

  return (
    <DaisyChainProvider steps={steps} stepData={stepData}>
      <DaisyChainStepRouter />
    </DaisyChainProvider>
  );
}

function DaisyChainLoadingIndicator() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <SpinnerIcon width={32} height={32} />
    </div>
  );
}

export default function DaisyChainPage(props: Readonly<Props>) {
  return (
    <Suspense fallback={<DaisyChainLoadingIndicator />}>
      <DaisyChainPageInner {...props} />
    </Suspense>
  );
}
