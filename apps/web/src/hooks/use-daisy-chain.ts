import { createContext, use } from "react";

import type { CHECKOUT_DAISY_CHAIN_BY_ID_QUERY_RESULT } from "@nr/sanity/types";
import type { UpsellPageProps } from "@/components/UpsellPage/UpsellPage";

export type CheckoutDaisyChain =
  NonNullable<CHECKOUT_DAISY_CHAIN_BY_ID_QUERY_RESULT>;

export type DaisyChainStep =
  "upsell" | "gift" | "share" | "donate" | "newsletter" | "done";

export type AvailableDaisyChainStep = Exclude<DaisyChainStep, "done">;

export type DaisyChainStepData = Readonly<{
  upsell?: UpsellPageProps;
  gift?: {
    subscriptionId: string;
    giftToken: string;
    planCode: string;
    planName: string | null;
  };
  share?: { couponCode: string; daisyChainId: string };
  donate?: {
    donationConfigurationId: string;
    minimum: number;
    maximum: number;
    threshold: number | null;
    giftImage: { url: string; alt: string } | null;
  };
  newsletter?: { newsletters: NonNullable<CheckoutDaisyChain["newsletters"]> };
}>;

export type DaisyChainContextValue = Readonly<{
  currentStep: DaisyChainStep;
  advanceStep: () => void;
  stepData: DaisyChainStepData;
}>;

// Default lets step components render outside a provider (Storybook, tests)
// as a no-op, mirroring the FollowsContext default convention.
export const DaisyChainContext = createContext<DaisyChainContextValue>({
  currentStep: "upsell",
  advanceStep: () => {},
  stepData: {},
});

export function useDaisyChain(): DaisyChainContextValue {
  return use(DaisyChainContext);
}
