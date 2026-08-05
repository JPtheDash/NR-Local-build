import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const recurlyEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      RECURLY_API_KEY: z.string().min(1).optional(),
      RECURLY_WEBHOOK_KEY: z.string().min(1).optional(),
      // Gates the nightly intro-conversion reconciliation sweep; requires the
      // automated export configurations in the Recurly console.
      RECURLY_RECONCILIATION_ENABLED: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
