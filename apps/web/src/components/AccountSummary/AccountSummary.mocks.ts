import type { UserSubscription } from "@/lib/account/subscription";
import type { AccountDashboardPromoBanner } from "@/sanity/get-account-dashboard";

export const mockAccountSummaryBenefits = [
  "Unlimited access to all articles",
  "Last 2 years of archive access",
  "Offline reading on mobile",
  "Ad-free reading experience",
  "Weekly editor's letter & podcast",
  "Early access to special reports",
] as const;

export const mockSubscription: UserSubscription = {
  planName: "Annual Digital + Print Edition",
  status: "active",
  statusLabel: "Active",
  renewalDate: "March 14, 2026",
  startDate: new Date("2021-03-01T00:00:00.000Z"),
  priceLabel: "$199 / year",
  benefits: mockAccountSummaryBenefits,
  planCode: "nr-print-annual",
  billingAddress: {
    lines: [
      "69th Flr",
      "One World Trade Center",
      "New York, NY 10007",
      "United States",
    ],
  },
  paymentMethod: {
    billingInfoId: "bi_1",
    type: "card",
    brand: "visa",
    last4: "1234",
    isDefault: true,
  },
};

export const mockPromoBanner: AccountDashboardPromoBanner = {
  headline: "Upgrade to NR Plus",
  subtitle: "Unlock 70 years of journalism. From $19.99/month.",
  ctaLabel: "Unlock Archive",
  ctaLink: "/subscribe",
  backgroundColor: "information",
  audience: "nonSubscribers",
  accessLevel: null,
};
