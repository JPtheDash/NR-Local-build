"use client";

import { useCallback, useMemo, useReducer } from "react";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import type { SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT } from "@nr/sanity/types";

import { Button } from "@/components/Button/Button";
import type { SavedPaymentMethod } from "@/components/Payment/Payment";
import { Payment } from "@/components/Payment/Payment";
import type { SubscriptionPlanCardPackagePlan } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";
import { SubscriptionPlanCardPackage } from "@/components/SubscriptionPlanCardPackage/SubscriptionPlanCardPackage";
import { Tabs } from "@/components/Tabs/Tabs";
import { cn } from "@/lib/cn";

type SanityOffer = NonNullable<
  NonNullable<SUBSCRIPTION_LANDING_PAGE_QUERY_RESULT>["offers"]
>[number];

export type PlanType = NonNullable<SanityOffer["planType"]>;

const PLAN_TYPE_ORDER = [
  "individual",
  "group",
  "gift",
] as const satisfies readonly PlanType[];

export type SubscriptionLandingPageContentProps = Readonly<{
  plans: Record<PlanType, SubscriptionPlanCardPackagePlan[]>;
  defaultPlanType?: PlanType;
  defaultSelectedPlanId?: string;
  savedPaymentMethod?: SavedPaymentMethod;
  slug?: string;
  daisyChainId?: string;
  returnUrl?: string;
  className?: string;
}>;

type PlanSelectionState = {
  planType: PlanType;
  planIdByType: Partial<Record<PlanType, string>>;
  showError: boolean;
};

type PlanSelectionAction =
  | { type: "selectPlan"; planId: string }
  | { type: "changePlanType"; planType: PlanType }
  | { type: "showError" };

function planSelectionReducer(
  state: PlanSelectionState,
  action: PlanSelectionAction,
): PlanSelectionState {
  switch (action.type) {
    case "selectPlan":
      return {
        ...state,
        planIdByType: {
          ...state.planIdByType,
          [state.planType]: action.planId,
        },
        showError: false,
      };
    case "changePlanType":
      return { ...state, planType: action.planType };
    case "showError":
      return { ...state, showError: true };
    default:
      return state;
  }
}

function computeInitialPlanIdByType(
  defaultSelectedPlanId: string | undefined,
  plans: Record<PlanType, SubscriptionPlanCardPackagePlan[]>,
): Partial<Record<PlanType, string>> {
  if (defaultSelectedPlanId == null) {
    return {};
  }
  for (const type of PLAN_TYPE_ORDER) {
    if (plans[type].some((p) => p.id === defaultSelectedPlanId)) {
      return { [type]: defaultSelectedPlanId };
    }
  }
  return {};
}

function resolveInitialPlanType(
  defaultPlanType: PlanType,
  visiblePlanTypes: readonly PlanType[],
): PlanType {
  if (visiblePlanTypes.includes(defaultPlanType)) {
    return defaultPlanType;
  }
  return visiblePlanTypes[0] ?? defaultPlanType;
}

export const SubscriptionLandingPageContent = ({
  plans,
  defaultPlanType = "individual",
  defaultSelectedPlanId,
  savedPaymentMethod,
  slug,
  daisyChainId,
  returnUrl,
  className,
}: SubscriptionLandingPageContentProps) => {
  const { t } = useT("subscription");
  const router = useRouter();
  const visiblePlanTypes = useMemo(
    () => PLAN_TYPE_ORDER.filter((type) => plans[type].length > 0),
    [plans],
  );
  const [state, dispatch] = useReducer(planSelectionReducer, {
    planType: resolveInitialPlanType(defaultPlanType, visiblePlanTypes),
    planIdByType: computeInitialPlanIdByType(defaultSelectedPlanId, plans),
    showError: false,
  });

  const handlePlanSelect = useCallback((planId: string) => {
    dispatch({ type: "selectPlan", planId });
  }, []);

  const handlePlanTypeChange = useCallback((value: string) => {
    const planType = PLAN_TYPE_ORDER.find((type) => type === value);
    if (planType != null) {
      dispatch({ type: "changePlanType", planType });
    }
  }, []);

  const handleSubscribeClick = useCallback(() => {
    const selectedPlanId = state.planIdByType[state.planType];
    if (selectedPlanId == null) {
      dispatch({ type: "showError" });
      return;
    }

    const allPlans = Object.values(plans).flat();
    const selectedPlan = allPlans.find((p) => p.id === selectedPlanId);
    const params = new URLSearchParams({ plan: selectedPlanId });
    if (selectedPlan?.couponCode != null) {
      params.set("coupon", selectedPlan.couponCode);
    }
    if (selectedPlan?.requiresShipping === true) {
      params.set("requiresShipping", "true");
    }
    if (slug != null) {
      params.set("ref", slug);
    }
    if (daisyChainId != null) {
      params.set("nextId", daisyChainId);
    }
    if (returnUrl != null) {
      params.set("returnUrl", returnUrl);
    }

    router.push(`/checkout?${params.toString()}`);
  }, [
    state.planIdByType,
    state.planType,
    plans,
    slug,
    daisyChainId,
    returnUrl,
    router,
  ]);

  const renderPlanTypePanel = useCallback(
    (type: PlanType) => (
      <div className="flex flex-col gap-6">
        {state.showError ? (
          <p
            role="alert"
            className="body-xs-regular text-text-base-destructive w-full text-center"
          >
            {t("noPlanSelectedError")}
          </p>
        ) : null}
        <SubscriptionPlanCardPackage
          plans={plans[type]}
          defaultSelectedPlanId={state.planIdByType[type]}
          onPlanSelect={handlePlanSelect}
        />
      </div>
    ),
    [plans, t, state.showError, state.planIdByType, handlePlanSelect],
  );

  const tabItems = useMemo(
    () =>
      visiblePlanTypes.map((type) => ({
        value: type,
        label: t(`tabs.${type}`),
        content: renderPlanTypePanel(type),
      })),
    [visiblePlanTypes, t, renderPlanTypePanel],
  );

  return (
    <div className={cn("flex flex-col items-center gap-10 pt-10", className)}>
      {visiblePlanTypes.length > 1 ? (
        <Tabs
          items={tabItems}
          value={state.planType}
          onValueChange={handlePlanTypeChange}
          className="w-full"
          listClassName="w-full justify-center"
          panelClassName="mt-8 w-full"
        />
      ) : (
        visiblePlanTypes[0] != null && (
          <div className="w-full">
            {renderPlanTypePanel(visiblePlanTypes[0])}
          </div>
        )
      )}
      {savedPaymentMethod == null ? (
        // viewport-fit=cover puts the home-indicator strip inside the layout
        // viewport, so this mobile-only fixed bar has to clear it itself —
        // py-4 alone leaves the button under the indicator. Page content
        // scrolls beneath it, so it is opaque and lifted above the card links,
        // whose absolute overlays would otherwise paint — and take taps — over
        // it. Static from md up, where md:p-0 drops the inset again.
        <div className="bg-bg-base-primary fixed inset-x-0 bottom-0 z-10 px-5 pt-4 pb-[calc(var(--spacing-4)+env(safe-area-inset-bottom,0px))] shadow-[0_-1px_0_0_var(--color-border-base-primary)] md:static md:z-auto md:bg-transparent md:p-0 md:shadow-none">
          <Button
            variant="primary"
            size="lg"
            className="w-full md:w-auto md:min-w-48"
            disabled={plans[state.planType].length === 0}
            onClick={handleSubscribeClick}
            data-testid="subscribe-submit"
          >
            {t("subscribeCta")}
          </Button>
        </div>
      ) : (
        <Payment savedPaymentMethod={savedPaymentMethod} />
      )}
    </div>
  );
};

SubscriptionLandingPageContent.displayName = "SubscriptionLandingPageContent";
