import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const workflowEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      WORKFLOW_ADDRESS: z.string().trim().min(1).optional(),
      WORKFLOW_NAMESPACE: z.string().trim().min(1).default("default"),
      WORKFLOW_TASK_QUEUE: z.string().trim().min(1).default("national-review"),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
