import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

const DEVICE_TOKEN_ENDPOINT = "/api/me/device-tokens";

export async function registerForPushNotifications(): Promise<void> {
  const permission = await PushNotifications.requestPermissions();
  if (permission.receive !== "granted") {
    return;
  }

  await PushNotifications.register();
}

/**
 * Sends the device token (APNs on iOS, FCM on Android) to the backend so
 * Customer.io can target this device. Same-origin, so the Clerk session cookie
 * rides along and the endpoint keys it to the signed-in user. The platform gate
 * matches the endpoint's ios|android contract; web has no token to send.
 */
export async function sendDeviceToken(token: string): Promise<void> {
  const platform = Capacitor.getPlatform();
  if (platform !== "ios" && platform !== "android") {
    return;
  }

  const response = await fetch(DEVICE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, platform }),
  });

  if (!response.ok) {
    throw new Error(
      `Device token registration failed with status ${response.status}.`,
    );
  }
}
