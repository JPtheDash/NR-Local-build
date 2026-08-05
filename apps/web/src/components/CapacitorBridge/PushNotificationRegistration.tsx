"use client";

import { PushNotifications } from "@capacitor/push-notifications";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { resolveDeepLinkPath } from "./deep-link-patterns";
import {
  registerForPushNotifications,
  sendDeviceToken,
} from "./push-notifications";

// Runs the mobile shell's push registration from the site itself (the shell is
// a thin WebView with no JS of its own): request permission, register, POST the
// resulting token to /api/me/device-tokens so Customer.io can target it, and
// route notification taps to the same in-app path as Universal Links.
export function PushNotificationRegistration() {
  const router = useRouter();

  useEffect(() => {
    const registrationListener = PushNotifications.addListener(
      "registration",
      (token) => {
        void sendDeviceToken(token.value).catch((error: unknown) => {
          // eslint-disable-next-line no-console -- a failed send just leaves the device unregistered until the next launch re-fires this; log for observability
          console.error("Failed to send device token", error);
        });
      },
    );
    const registrationErrorListener = PushNotifications.addListener(
      "registrationError",
      (error) => {
        // eslint-disable-next-line no-console -- a failed registration just leaves the device unable to receive pushes; log for observability
        console.error("Push notification registration failed", error);
      },
    );
    // Contract with the (not-yet-built) sending backend: include a full
    // article URL in the notification's `data` payload, matching how
    // Universal Links already resolve via resolveDeepLinkPath — keeps
    // "tap a push" and "tap a link" landing on the same in-app route.
    const actionPerformedListener = PushNotifications.addListener(
      "pushNotificationActionPerformed",
      ({ notification }) => {
        const data: unknown = notification.data;
        const url =
          typeof data === "object" && data !== null && "url" in data
            ? data.url
            : undefined;
        if (typeof url === "string") {
          try {
            router.push(resolveDeepLinkPath(url));
          } catch (error) {
            // resolveDeepLinkPath calls `new URL(url)`, which throws on a
            // malformed or relative value — data.url comes from an external
            // push payload the client doesn't control, so this shouldn't be
            // allowed to crash the tap handler.
            // eslint-disable-next-line no-console -- a malformed push payload just leaves the tap a no-op; log for observability
            console.error("Malformed push notification URL", url, error);
          }
        }
      },
    );

    void registerForPushNotifications();

    return () => {
      void registrationListener.then((listener) => listener.remove());
      void registrationErrorListener.then((listener) => listener.remove());
      void actionPerformedListener.then((listener) => listener.remove());
    };
  }, [router]);

  return null;
}
