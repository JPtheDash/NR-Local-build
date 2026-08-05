import { articleGiftsStore } from "@/lib/db/article-gifts-store";
import { customerioProjectedEmailsStore } from "@/lib/db/customerio-projected-emails-store";
import { destinationSyncStateStore } from "@/lib/db/destination-sync-state-store";
import { deviceTokensStore } from "@/lib/db/device-tokens-store";
import { followsStore } from "@/lib/db/follows-store";
import { messageInboxStore } from "@/lib/db/message-inbox-store";
import { newsletterSubscriptionsStore } from "@/lib/db/newsletter-subscriptions-store";
import { pdfBundlesStore } from "@/lib/db/pdf-bundles-store";
import { syncOutboxStore } from "@/lib/db/sync-outbox-store";

export type { ArticleGiftRecord } from "@/lib/db/article-gifts-store";
export type {
  EnqueueMessageInput,
  MessageInboxRow,
} from "@/lib/db/message-inbox-store";
export type {
  NewsletterSubscriptionRow,
  SetNewsletterSubscriptionInput,
} from "@/lib/db/newsletter-subscriptions-store";
export type {
  PdfBundleRecord,
  PendingPdfBundle,
} from "@/lib/db/pdf-bundles-store";
export type {
  DeviceTokenPlatform,
  DeviceTokenProjectionRow,
  RegisterDeviceTokenInput,
} from "@/lib/db/device-tokens-store";
export { normalizeEmail } from "@/lib/db/newsletter-subscriptions-store";

/**
 * Every application-database query lives here, namespaced by table, so new
 * tables share the one connection pool behind DATABASE_URL.
 */
export const dbStore = {
  articleGifts: articleGiftsStore,
  pdfBundles: pdfBundlesStore,
  follows: followsStore,
  newsletterSubscriptions: newsletterSubscriptionsStore,
  syncOutbox: syncOutboxStore,
  messageInbox: messageInboxStore,
  destinationSyncState: destinationSyncStateStore,
  deviceTokens: deviceTokensStore,
  customerioProjectedEmails: customerioProjectedEmailsStore,
};
