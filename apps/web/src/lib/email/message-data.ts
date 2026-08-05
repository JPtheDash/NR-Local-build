function formatAccessUntil(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "America/New_York",
  });
}

export function buildPurchaseConfirmationMessageData(input: {
  kind: "plan" | "credits";
  invoiceNumber: string;
  subscriptionId?: string;
  creditsGranted?: number;
}): Record<string, unknown> {
  return {
    kind: input.kind,
    invoice_number: input.invoiceNumber,
    ...(input.subscriptionId == null
      ? {}
      : { subscription_id: input.subscriptionId }),
    ...(input.creditsGranted == null
      ? {}
      : { credits_granted: input.creditsGranted }),
  };
}

function welcomePageUrl(welcomeUrl: string): string {
  return welcomeUrl.split("?", 1)[0] ?? welcomeUrl;
}

export function buildGuestMagicLinkMessageData(input: {
  welcomeUrl: string;
}): Record<string, unknown> {
  return {
    welcome_url: input.welcomeUrl,
    welcome_page_url: welcomePageUrl(input.welcomeUrl),
  };
}

export function buildGiftPurchaseConfirmationMessageData(input: {
  recipientEmail: string;
  subscriptionId: string;
}): Record<string, unknown> {
  return {
    recipient_email: input.recipientEmail,
    subscription_id: input.subscriptionId,
  };
}

export function buildGiftDeliveryMessageData(input: {
  welcomeUrl: string;
  message?: string;
  includesSignInLink?: boolean;
}): Record<string, unknown> {
  const includesSignInLink = input.includesSignInLink ?? true;

  return {
    welcome_url: input.welcomeUrl,
    welcome_page_url: welcomePageUrl(input.welcomeUrl),
    includes_sign_in_link: includesSignInLink,
    ...(input.message == null || input.message.length === 0
      ? {}
      : { gifter_message: input.message }),
  };
}

export function buildGiftClaimNotificationMessageData(input: {
  plan: string;
  accessUntil: number;
}): Record<string, unknown> {
  return {
    plan: input.plan,
    access_until: formatAccessUntil(input.accessUntil),
  };
}

export function buildPaymentFailureMessageData(input: {
  invoiceNumber: number | string;
}): Record<string, unknown> {
  return {
    invoice_number: String(input.invoiceNumber),
  };
}

export function buildEndOfGiftMessageData(input: {
  planCode: string;
}): Record<string, unknown> {
  return {
    plan_code: input.planCode,
  };
}

export function buildGiftArticleMessageData(input: {
  gifterName: string;
  articleUrl: string;
  articleTitle?: string;
}): Record<string, unknown> {
  return {
    gifter_name: input.gifterName,
    article_url: input.articleUrl,
    ...(input.articleTitle == null || input.articleTitle.length === 0
      ? {}
      : { article_title: input.articleTitle }),
  };
}

export function buildFriendInviteMessageData(input: {
  inviterEmail: string;
  inviterName?: string;
  inviteUrl: string;
  offerTitle: string;
  offerDescription: string;
}): Record<string, unknown> {
  return {
    inviter_email: input.inviterEmail,
    invite_url: input.inviteUrl,
    offer_title: input.offerTitle,
    offer_description: input.offerDescription,
    ...(input.inviterName == null || input.inviterName.length === 0
      ? {}
      : { inviter_name: input.inviterName }),
  };
}
