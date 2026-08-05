"use client";

import { useIsNativePlatform } from "@/hooks/use-is-native-platform";

import { DeepLinkListener } from "./DeepLinkListener";
import { PushNotificationRegistration } from "./PushNotificationRegistration";

/**
 * Runs the national-review-mobile Capacitor shell's native bridge calls — push
 * registration and Universal/App Link routing — from the live site itself. The
 * mobile app is a thin WebView pointed at this site with no bundled JS of its
 * own, so this is the only place that code can run. See
 * national-review-mobile's src/push/register.ts and src/deep-links.ts for the
 * reference shape this ports.
 */
export function CapacitorBridge() {
  const isNative = useIsNativePlatform();

  if (!isNative) {
    return null;
  }

  return (
    <>
      <PushNotificationRegistration />
      <DeepLinkListener />
    </>
  );
}
