import { sanityEnv } from "@nr/shared/env/sanity";

// During Sanity schema extraction, at times window is defined causing a failure
// because it detects a client side access of a server variable. When running the
// Sanity CLI, we assume it to be server.
export const env = sanityEnv({ isServer: true });
