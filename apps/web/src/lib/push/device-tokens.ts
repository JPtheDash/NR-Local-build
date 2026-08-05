// Shared device-token constants. Pure values (no server-only deps) so the
// platform enum can back both zod validators and client-imported types.
export const DEVICE_TOKEN_PLATFORMS = ["ios", "android"] as const;

export type DeviceTokenPlatform = (typeof DEVICE_TOKEN_PLATFORMS)[number];

// Bounds an authenticated client's write; real APNs/FCM tokens are far shorter.
export const MAX_DEVICE_TOKEN_LENGTH = 4096;

// A token unseen this long is treated as rotated away and retired; matches
// Customer.io's own ~2-month device retention.
export const STALE_DEVICE_TOKEN_DAYS = 60;
