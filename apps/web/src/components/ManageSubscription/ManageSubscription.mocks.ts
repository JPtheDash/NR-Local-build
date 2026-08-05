import type {
  ManageSubscriptionInvoice,
  ManageSubscriptionMember,
  ManageSubscriptionProps,
} from "@/components/ManageSubscription/ManageSubscription.types";

export const mockManageSubscriptionMembers = [
  {
    id: "member-admin",
    email: "margaret.chen@email.com",
    role: "admin",
  },
  {
    id: "member-1",
    email: "test@email.com",
    role: "member",
  },
  {
    id: "member-2",
    email: "test@email.com",
    role: "member",
  },
  {
    id: "member-3",
    email: "test@email.com",
    role: "member",
  },
  {
    id: "member-4",
    email: "test@email.com",
    role: "member",
  },
  {
    id: "member-5",
    email: "test@email.com",
    role: "member",
  },
] as const satisfies readonly ManageSubscriptionMember[];

export const mockManageSubscriptionInvoices = [
  {
    id: "INV-2026-07",
    date: "Jul 1, 2026",
    viewHref: "#invoice-2026-07",
    statusLabel: "Paid",
  },
  {
    id: "INV-2026-06",
    date: "Jun 1, 2026",
    viewHref: "#invoice-2026-06",
    statusLabel: "Paid",
  },
  {
    id: "INV-2026-05",
    date: "May 1, 2026",
    viewHref: "#invoice-2026-05",
    statusLabel: "Paid",
  },
  {
    id: "INV-2026-04",
    date: "Apr 1, 2026",
    viewHref: "#invoice-2026-04",
    statusLabel: "Paid",
  },
  {
    id: "INV-2026-03",
    date: "Mar 1, 2026",
    viewHref: "#invoice-2026-03",
    statusLabel: "Paid",
  },
] as const satisfies readonly ManageSubscriptionInvoice[];

export type ManageSubscriptionMockData = Omit<
  ManageSubscriptionProps,
  "group"
> & {
  group: Omit<
    ManageSubscriptionProps["group"],
    "inviteValue" | "onInviteChange" | "onAddUser" | "onRemoveMember"
  >;
};

export const mockManageSubscription = {
  currentPlan: {
    statusLabel: "Active",
    planName: "NRPLUS Digital Monthly",
    discountLabel: "60% Discount",
    nextRenewal: "August 1, 2026",
    billingCycle: "Monthly",
    memberSince: "March 2021",
    upgradeHref: "#upgrade",
  },
  paymentMethod: {
    last4: "1234",
    cardBrand: "visa",
    editHref: "#edit-payment",
    addPaymentHref: "#add-payment",
    billingAddressLines: [
      "69th Flr",
      "One World Trade Center",
      "New York, NY 10007",
      "United States",
    ],
  },
  group: {
    groupSeats: 100,
    currentSeats: 7,
    purchaseSeatsHref: "#purchase-seats",
    members: mockManageSubscriptionMembers,
  },
  invoices: mockManageSubscriptionInvoices,
} as const satisfies ManageSubscriptionMockData;
