import { isEmailAddress, isHttpUrl } from "@nr/shared/validation";

import type { SocialMediaPlatform } from "./platform";

export const isSocialMediaAccountUrl = (
  platform: SocialMediaPlatform | undefined,
  value: string,
): boolean => {
  if (platform === "email") {
    return isEmailAddress(value);
  }

  return isHttpUrl(value);
};
