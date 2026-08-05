export type AccountMenuItemId =
  | "account-summary"
  | "saved-articles"
  | "manage-profile"
  | "manage-subscription"
  | "manage-personalization"
  | "give-a-gift"
  | "report-missing-issue"
  | "faq"
  | "contact-customer-service";

export type AccountMenuItem = Readonly<{
  id: AccountMenuItemId;
  labelKey: string;
  href: string;
}>;

export const ACCOUNT_MENU_ITEMS = [
  { id: "account-summary", labelKey: "accountSummary", href: "/account" },
  {
    id: "saved-articles",
    labelKey: "savedArticles",
    href: "/account/saved",
  },
  {
    id: "manage-profile",
    labelKey: "manageProfile",
    href: "/account/profile",
  },
  {
    id: "manage-subscription",
    labelKey: "manageSubscription",
    href: "/account/subscription",
  },
  {
    id: "manage-personalization",
    labelKey: "managePersonalization",
    href: "/account/personalization",
  },
  {
    id: "give-a-gift",
    labelKey: "giveAGift",
    href: "/account/gifts",
  },
  {
    id: "report-missing-issue",
    labelKey: "reportMissingIssue",
    href: "/account/report-missing-issue",
  },
  { id: "faq", labelKey: "faq", href: "/frequently-asked-questions" },
  {
    id: "contact-customer-service",
    labelKey: "contactCustomerService",
    href: "/account/contact",
  },
] as const satisfies readonly AccountMenuItem[];

export const LOGOUT_HREF = "/logout";
