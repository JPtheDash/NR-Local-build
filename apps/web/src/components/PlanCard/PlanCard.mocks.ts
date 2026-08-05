import type {
  MarketingPlanCardData,
  PlanCardData,
  PlanCardMarketingImage,
} from "@/components/PlanCard/PlanCard";

export const mockMarketingPlanImage: PlanCardMarketingImage = {
  src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  width: 445,
  height: 593,
};

/** Storybook-only placeholder; uses placeholdit like other stories. */
export const storyMarketingPlanImage: PlanCardMarketingImage = {
  src: "https://placeholdit.com/445x593/dddddd/999999",
  width: 445,
  height: 593,
};

export const mockBenefits: string[] = [
  "Lorem ipsum dolor sit amet adipiscum elit",
  "Get expert tips and exclusive discounts",
  "Lorem ipsum dolor sit amet",
];

export const mockMonthlyPlan: PlanCardData = {
  id: "monthly",
  name: "NRPLUS Digital Monthly",
  benefits: mockBenefits,
};

export const mockAnnualPlan: PlanCardData = {
  id: "annual",
  name: "NRPLUS Digital Annual",
  benefits: mockBenefits,
};

export const mockPrintPlan: PlanCardData = {
  id: "print",
  name: "Print & NRPLUS Digital",
  benefits: mockBenefits,
};

export const mockSubscribedPlan: PlanCardData = {
  id: "annual",
  name: "NRPLUS Digital Annual",
  benefits: mockBenefits,
  alreadySubscribed: true,
};

export const mockMarketingMonthlyPlan: MarketingPlanCardData = {
  id: "monthly",
  name: "NRPLUS Digital Monthly",
  benefits: mockBenefits,
  image: mockMarketingPlanImage,
};

export const mockMarketingAnnualPlan: MarketingPlanCardData = {
  id: "annual",
  name: "NRPLUS Digital Annual",
  benefits: mockBenefits,
  image: mockMarketingPlanImage,
  dueToday: "$40.00",
  savingsLabel: "You saved  $58",
  salesTaxNote: "Sales tax may apply.",
};

export const mockMarketingPrintPlan: MarketingPlanCardData = {
  id: "print",
  name: "Print & NRPLUS Digital",
  benefits: mockBenefits,
  image: mockMarketingPlanImage,
};
