import type { SanityClient } from "sanity";

const parseStoredToken = (raw: string | null): string | undefined => {
  if (!raw) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "string" && parsed !== "") {
      return parsed;
    }
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "token" in parsed &&
      typeof parsed.token === "string"
    ) {
      return (parsed as { token: string }).token;
    }
    return undefined;
  } catch {
    // Older studios store the token as a raw (non-JSON) string.
    return raw;
  }
};

export const getStudioAuthToken = (
  client: SanityClient,
): string | undefined => {
  const { token, projectId } = client.config();
  if (token) {
    return token;
  }
  if (!projectId || typeof localStorage === "undefined") {
    return undefined;
  }
  return parseStoredToken(
    localStorage.getItem(`__studio_auth_token_${projectId}`),
  );
};
