import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const customerioEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      CUSTOMERIO_API_KEY: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_PURCHASE_CONFIRMATION_ID: z
        .string()
        .min(1)
        .optional(),
      CUSTOMERIO_TRANSACTIONAL_GUEST_MAGIC_LINK_ID: z
        .string()
        .min(1)
        .optional(),
      CUSTOMERIO_TRANSACTIONAL_GIFT_PURCHASE_CONFIRMATION_ID: z
        .string()
        .min(1)
        .optional(),
      CUSTOMERIO_TRANSACTIONAL_GIFT_DELIVERY_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_GIFT_CLAIM_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_PAYMENT_FAILURE_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_END_OF_GIFT_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_GIFT_ARTICLE_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRANSACTIONAL_FRIEND_INVITE_ID: z.string().min(1).optional(),
      // Track API credentials (person attributes) + reporting-webhook secret;
      // distinct from the App API key used for transactional messages.
      CUSTOMERIO_SITE_ID: z.string().min(1).optional(),
      CUSTOMERIO_TRACK_API_KEY: z.string().min(1).optional(),
      CUSTOMERIO_WEBHOOK_SECRET: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
