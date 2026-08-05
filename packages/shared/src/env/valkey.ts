import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const valkeyEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      VALKEY_URL: z.url().optional(),
      // Needed when the cache is reached through a proxy (e.g. an NLB) whose
      // hostname is not in the server certificate's altnames.
      VALKEY_TLS_SERVERNAME: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
