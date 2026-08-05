import { LowDensityContentPackageServer } from "@/components/LowDensityContentPackage/LowDensityContentPackageServer";
import type { LowDensityContentPackageServerData } from "@/components/LowDensityContentPackage/LowDensityContentPackageServer";
import type { SavedPaymentMethod } from "@/components/Payment/Payment";
import type { PlanCardData } from "@/components/PlanCard/PlanCard";
import { PlanCardPricingServer } from "@/components/PlanCard/PlanCardPricingServer";
import type { PlanType } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import { SubscriptionLandingPageContent } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageContent";
import type { SubscriptionPlanCardPackagePlan } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";

type SubscriptionPlans = Readonly<Record<PlanType, PlanCardData[]>>;

export type KeyedLowDensityContentPackage = LowDensityContentPackageServerData &
  Readonly<{ _key: string }>;

export type SubscriptionLandingPageProps = Readonly<{
  plans: SubscriptionPlans;
  defaultPlanType?: PlanType;
  defaultSelectedPlanId?: string;
  savedPaymentMethod?: SavedPaymentMethod;
  slug?: string;
  daisyChainId?: string;
  returnUrl?: string;
  lowDensityContentPackages?: KeyedLowDensityContentPackage[];
}>;

const addPricingSlots = (
  plans: PlanCardData[],
): Promise<SubscriptionPlanCardPackagePlan[]> =>
  Promise.all(
    plans.map(async (plan) => ({
      ...plan,
      pricingSlot: await PlanCardPricingServer({
        planId: plan.id,
        couponCode: plan.couponCode,
      }),
    })),
  );

export const SubscriptionLandingPage = async ({
  plans,
  defaultPlanType,
  defaultSelectedPlanId,
  savedPaymentMethod,
  slug,
  daisyChainId,
  returnUrl,
  lowDensityContentPackages,
}: SubscriptionLandingPageProps) => {
  const [individual, group, gift] = await Promise.all([
    addPricingSlots(plans.individual),
    addPricingSlots(plans.group),
    addPricingSlots(plans.gift),
  ]);
  const plansWithPricing: Record<PlanType, SubscriptionPlanCardPackagePlan[]> =
    { individual, group, gift };

  return (
    // The mobile subscribe bar is fixed to the viewport bottom, so the page
    // reserves its height here — after whatever renders last.
    <main className="pb-24 md:pb-12">
      <SubscriptionLandingPageContent
        plans={plansWithPricing}
        defaultPlanType={defaultPlanType}
        defaultSelectedPlanId={defaultSelectedPlanId}
        savedPaymentMethod={savedPaymentMethod}
        slug={slug}
        daisyChainId={daisyChainId}
        returnUrl={returnUrl}
      />
      {lowDensityContentPackages?.map((contentPackage) => (
        <LowDensityContentPackageServer
          contentPackage={contentPackage}
          key={contentPackage._key}
        />
      ))}
    </main>
  );
};

SubscriptionLandingPage.displayName = "SubscriptionLandingPage";
