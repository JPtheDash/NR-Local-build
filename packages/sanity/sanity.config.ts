import type { Config } from "sanity";

import { env } from "./env";
import { createStudioConfig } from "./src/config";

// Minimal workspace config used by the Sanity CLI for schema extraction and
// typegen. The actual Studio is mounted in the Next.js app at `/studio` (see
// `apps/web/src/sanity/studio.ts`) — that's the runtime entry point.
const config: Config = createStudioConfig({
  projectId: env.SANITY_PROJECT_ID ?? "placeholder",
  dataset: env.SANITY_DATASET ?? "production",
});

export default config;
