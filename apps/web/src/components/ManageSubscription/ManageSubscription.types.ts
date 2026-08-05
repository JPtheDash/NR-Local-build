import type { PaymentBrand } from "@/components/ui/payment-method/payment-brands";

export type ManageSubscriptionMember = Readonly<{
  id: string;
  email: string;
  role: "admin" | "member";
}>;

export type ManageSubscriptionInvoice = Readonly<{
  id: string;
  date: string;
  viewHref: string;
  statusLabel: string;
}>;

export type ManageSubscriptionProps = Readonly<{
  currentPlan: {
    statusLabel: string;
    planName: string;
    discountLabel?: string;
    nextRenewal: string;
    billingCycle: string;
    memberSince: string;
    upgradeHref: string;
  };
  paymentMethod: {
    last4: string;
    cardBrand: PaymentBrand;
    editHref: string;
    addPaymentHref: string;
    billingAddressLines: readonly string[];
  };
  group: {
    groupSeats: number;
    currentSeats: number;
    purchaseSeatsHref: string;
    inviteValue: string;
    onInviteChange: (value: string) => void;
    onAddUser: () => void;
    members: readonly ManageSubscriptionMember[];
    onRemoveMember: (id: string) => void;
  };
  invoices: readonly ManageSubscriptionInvoice[];
  className?: string;
}>;
