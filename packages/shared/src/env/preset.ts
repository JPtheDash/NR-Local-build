import type { createEnv } from "@t3-oss/env-core";
import { onValidationError } from "./on-validation-error";

export type PresetOptions = Parameters<typeof createEnv>[0];

export type OverridePresetOptions = Pick<PresetOptions, "isServer">;

// Presets validate every field as optional — a consumer that needs a field
// enforced re-declares it (with the same validator) in its own `server`
// block. t3-env's `extends` lets a consumer's own schema override a preset's
// for the same key, but never loosen it, so presets can't declare fields
// required on behalf of every consumer.
export const presetOptions = {
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
  onValidationError,
} as const satisfies Partial<PresetOptions>;
