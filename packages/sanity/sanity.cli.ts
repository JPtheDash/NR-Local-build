import { defineCliConfig } from "sanity/cli";

import { env } from "./env";

// This config exists solely to back the Sanity CLI's `schema extract` and
// `typegen generate` commands. The Studio itself is mounted in the Next.js
// app (see `apps/web/src/sanity/studio.ts`) and does not use this file.
export default defineCliConfig({
  api: {
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET ?? "production",
  },
  typegen: {
    enabled: true,
    path: "./src/**/*.{ts,tsx}",
    generates: "./sanity.types.ts",
  },
});
