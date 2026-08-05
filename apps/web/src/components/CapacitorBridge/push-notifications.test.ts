import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requestPermissions: vi.fn(),
  register: vi.fn(),
  getPlatform: vi.fn(),
}));

vi.mock("@capacitor/push-notifications", () => ({
  PushNotifications: {
    requestPermissions: mocks.requestPermissions,
    register: mocks.register,
  },
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform: mocks.getPlatform },
}));

import {
  registerForPushNotifications,
  sendDeviceToken,
} from "./push-notifications";

beforeEach(() => {
  mocks.requestPermissions.mockReset();
  mocks.register.mockReset();
  mocks.getPlatform.mockReset();
});

describe("registerForPushNotifications", () => {
  it("registers once permission is granted", async () => {
    mocks.requestPermissions.mockResolvedValue({ receive: "granted" });
    mocks.register.mockResolvedValue(undefined);

    await registerForPushNotifications();

    expect(mocks.register).toHaveBeenCalled();
  });

  it("does not register when permission is denied", async () => {
    mocks.requestPermissions.mockResolvedValue({ receive: "denied" });

    await registerForPushNotifications();

    expect(mocks.register).not.toHaveBeenCalled();
  });
});

// sendDeviceToken only reads `ok`/`status`, so stub those rather than depend on
// a global Response implementation being present in the test environment.
const stubResponse = (status: number) => ({ ok: status < 400, status });

describe("sendDeviceToken", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(stubResponse(204));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the token and resolved platform to the device-tokens endpoint", async () => {
    mocks.getPlatform.mockReturnValue("ios");

    await sendDeviceToken("apns-token");

    expect(fetchMock).toHaveBeenCalledWith("/api/me/device-tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "apns-token", platform: "ios" }),
    });
  });

  it("does not post on a non-native platform", async () => {
    mocks.getPlatform.mockReturnValue("web");

    await sendDeviceToken("token");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws on a non-ok response so the caller can log it", async () => {
    mocks.getPlatform.mockReturnValue("android");
    fetchMock.mockResolvedValue(stubResponse(401));

    await expect(sendDeviceToken("fcm-token")).rejects.toThrow(/401/);
  });
});
