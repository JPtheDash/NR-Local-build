/**
 * Number of digits in the verification code expected by `AuthOtpInput`.
 *
 * The matching Clerk configuration lives on the dashboard ("Email verification
 * code length", typically 6); update both if you change one. Clerk does not
 * expose the value through the SDK, so we keep it as a project-side constant.
 */
export const OTP_LENGTH = 6;

/** Heading tag emitted by `AuthHeading` — page (`h1`), modal (`h2`), step (`h3`). */
export type AuthHeadingElement = "h1" | "h2" | "h3";
