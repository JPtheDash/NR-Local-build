import type { SubscriptionCancelledConfirmationProps } from "@/components/SubscriptionCancelledConfirmation/SubscriptionCancelledConfirmation";

export const mockSubscriptionCancelledConfirmation: SubscriptionCancelledConfirmationProps =
  {
    planName: "Premium Monthly",
    accessUntilDate: "February 15, 2026",
    finalCharge: "None",
    reactivationNote: "Available at any time",
    confirmationEmail: "jane.doe@email.com",
    backToDashboardHref: "/",
    reactivateHref: "#reactivate",
  };
