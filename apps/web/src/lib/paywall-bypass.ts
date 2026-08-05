import crypto from "node:crypto";

import { env } from "@/env";

const AES_256_KEY_LENGTH = 32;
const AES_CBC_IV_LENGTH = 16;

type BypassToken = Readonly<{
  iv: Buffer;
  ciphertext: Buffer;
}>;

// OpenSSL uses the passphrase directly as the AES key, NUL-padded (or
// truncated) to the cipher's 32-byte key length.
const deriveKey = (passphrase: string): Buffer => {
  const key = Buffer.alloc(AES_256_KEY_LENGTH);
  Buffer.from(passphrase, "utf8").copy(key);
  return key;
};

const parseToken = (token: string): BypassToken => {
  const decoded = Buffer.from(token, "base64").toString("latin1");
  const delimiterIndex = decoded.indexOf("::");

  if (delimiterIndex === -1) {
    // Legacy format (links minted before 2022-08-10): base64(ciphertext), zero IV.
    return {
      iv: Buffer.alloc(AES_CBC_IV_LENGTH),
      ciphertext: Buffer.from(token, "base64"),
    };
  }

  // Modern format: base64( base64(iv) + "::" + base64(base64(ciphertext)) ).
  // The ciphertext is base64-encoded twice: PHP's openssl_encrypt returned
  // base64 and the old theme base64'd that again.
  const iv = Buffer.from(decoded.slice(0, delimiterIndex), "base64");
  const innerBase64 = Buffer.from(
    decoded.slice(delimiterIndex + 2),
    "base64",
  ).toString("latin1");
  return { iv, ciphertext: Buffer.from(innerBase64, "base64") };
};

export const decodeBypassKey = (
  bypassKeyParam: string | null | undefined,
  passphrase: string,
): string | null => {
  if (passphrase === "" || bypassKeyParam === "" || bypassKeyParam == null) {
    return null;
  }

  try {
    // Query parsing usually URL-decodes already; decode again in case the
    // value was read raw.
    const { iv, ciphertext } = parseToken(decodeURIComponent(bypassKeyParam));
    const decipher = crypto.createDecipheriv(
      "aes-256-cbc",
      deriveKey(passphrase),
      iv,
    );
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    const articleId = decrypted.toString("utf8");
    return articleId.length > 0 ? articleId : null;
  } catch {
    return null;
  }
};

// Mints in the modern WordPress token format (random IV) so the one decoder
// serves both eras; only the non-legacy secret can ever mint.
export const mintBypassKey = (articleId: string): string => {
  const secret = env.PAYWALL_BYPASS_SECRET;
  // eslint-disable-next-line security/detect-possible-timing-attacks -- presence check, not a comparison of secret contents
  if (secret == null) {
    throw new Error("PAYWALL_BYPASS_SECRET is not configured");
  }

  const iv = crypto.randomBytes(AES_CBC_IV_LENGTH);
  // eslint-disable-next-line sonarjs/encryption-secure-mode -- CBC is required for compatibility with the legacy WordPress token format; validity comes from the exact article-id match, not the cipher
  const cipher = crypto.createCipheriv("aes-256-cbc", deriveKey(secret), iv);
  const ciphertext = Buffer.concat([
    cipher.update(articleId, "utf8"),
    cipher.final(),
  ]);
  const innerBase64 = Buffer.from(
    ciphertext.toString("base64"),
    "utf8",
  ).toString("base64");
  return Buffer.from(
    `${iv.toString("base64")}::${innerBase64}`,
    "latin1",
  ).toString("base64");
};

type BypassArticle = Readonly<{
  articleId: string;
  legacyPostId?: string;
}>;

// Tokens under the legacy WordPress secret are only ever compared to
// legacyPostId, which articles created in Sanity don't have — so a leak of
// that (effectively public) passphrase can't unlock post-migration content.
export const hasValidBypass = (
  bypassKeyParam: string | null | undefined,
  { articleId, legacyPostId }: BypassArticle,
): boolean => {
  const secret = env.PAYWALL_BYPASS_SECRET;
  if (secret != null && decodeBypassKey(bypassKeyParam, secret) === articleId) {
    return true;
  }

  const legacySecret = env.PAYWALL_BYPASS_LEGACY_SECRET;
  return (
    legacyPostId != null &&
    legacySecret != null &&
    decodeBypassKey(bypassKeyParam, legacySecret) === legacyPostId
  );
};
