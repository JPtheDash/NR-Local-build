export const SANITY_API_VERSION = "2026-02-01";

// The Scheduling API is versioned independently of the data API and is
// documented against this version; pin it so the request contract stays stable
// regardless of the client's own apiVersion.
export const SANITY_SCHEDULING_API_VERSION = "2022-04-01";
