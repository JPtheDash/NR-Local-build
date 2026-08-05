import type { RequestHandler } from "msw";

import { checkoutPreviewHandler } from "./handlers/checkout-preview";
import { checkoutSessionHandler } from "./handlers/checkout-session";
import { friendsInviteHandler } from "./handlers/friends-invite";
import { lookupEmailHandler } from "./handlers/lookup-email";
import { paymentMethodsHandler } from "./handlers/payment-methods";
import { searchTopicLookupHandler } from "./handlers/search-topic-lookup";

export const handlers: RequestHandler[] = [
  checkoutSessionHandler,
  checkoutPreviewHandler,
  lookupEmailHandler,
  paymentMethodsHandler,
  friendsInviteHandler,
  searchTopicLookupHandler,
];
