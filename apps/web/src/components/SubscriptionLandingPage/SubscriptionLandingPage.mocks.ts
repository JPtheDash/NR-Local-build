import { createElement } from "react";

import { VisaPaymentIcon } from "@/components/icons/payment/visa-payment-icon";
import type { SavedPaymentMethod } from "@/components/Payment/Payment";
import type { PlanCardData } from "@/components/PlanCard/PlanCard";

const mockBenefits = [
  "Unlimited access to all digital content",
  "Expert commentary and exclusive analysis",
  "Ad-free reading experience",
];

export const mockIndividualPlans: PlanCardData[] = [
  {
    id: "individual-monthly",
    name: "NRPLUS Digital Monthly",
    benefits: mockBenefits,
  },
  {
    id: "individual-annual",
    name: "NRPLUS Digital Annual",
    benefits: mockBenefits,
  },
  {
    id: "individual-print",
    name: "Print & NRPLUS Digital",
    benefits: mockBenefits,
    requiresShipping: true,
  },
];

export const mockGroupPlans: PlanCardData[] = [
  {
    id: "group-monthly",
    name: "Group Monthly",
    benefits: mockBenefits,
  },
  {
    id: "group-annual",
    name: "Group Annual",
    benefits: mockBenefits,
  },
  {
    id: "group-print",
    name: "Group Print & Digital",
    benefits: mockBenefits,
    requiresShipping: true,
  },
];

export const mockGiftPlans: PlanCardData[] = [
  {
    id: "gift-monthly",
    name: "Gift Subscription Monthly",
    benefits: mockBenefits,
  },
  {
    id: "gift-annual",
    name: "Gift Subscription Annual",
    benefits: mockBenefits,
  },
  {
    id: "gift-print",
    name: "Gift Print & Digital",
    benefits: mockBenefits,
    requiresShipping: true,
  },
];

export const mockSavedPaymentMethod: SavedPaymentMethod = {
  last4: "1234",
  brandIcon: createElement(VisaPaymentIcon),
};
