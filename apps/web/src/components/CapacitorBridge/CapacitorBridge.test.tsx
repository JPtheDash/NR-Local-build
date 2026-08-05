import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  navigationMocks,
  resetNavigationMockState,
} from "@/lib/test/navigation-mock";
import { cleanup, render, waitFor } from "@/lib/test/test-utils";

import { CapacitorBridge } from "./index";

const mocks = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  addListener: vi.fn(),
  appAddListener: vi.fn(),
  requestPermissions: vi.fn(),
  register: vi.fn(),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: mocks.isNativePlatform },
}));

vi.mock("@capacitor/push-notifications", () => ({
  PushNotifications: {
    addListener: mocks.addListener,
    requestPermissions: mocks.requestPermissions,
    register: mocks.register,
  },
}));

vi.mock("@capacitor/app", () => ({
  App: { addListener: mocks.appAddListener },
}));

// The global test setup calls vi.resetAllMocks() in its own beforeEach, which
// strips the mockResolvedValue below — so it's reapplied here, after that reset.
beforeEach(() => {
  mocks.addListener.mockResolvedValue({ remove: vi.fn() });
  mocks.appAddListener.mockResolvedValue({ remove: vi.fn() });
  mocks.requestPermissions.mockResolvedValue({ receive: "granted" });
  mocks.register.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  resetNavigationMockState();
});

describe("CapacitorBridge", () => {
  it("does nothing outside the native shell", async () => {
    mocks.isNativePlatform.mockReturnValue(false);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.requestPermissions).not.toHaveBeenCalled();
    });
    expect(mocks.appAddListener).not.toHaveBeenCalled();
  });

  it("registers for push notifications inside the native shell", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.requestPermissions).toHaveBeenCalled();
    });
    expect(mocks.register).toHaveBeenCalled();
  });

  it("listens for deep links and navigates to the resolved path", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.appAddListener).toHaveBeenCalledWith(
        "appUrlOpen",
        expect.any(Function),
      );
    });

    const handler = mocks.appAddListener.mock.calls[0]?.[1] as (event: {
      url: string;
    }) => void;
    handler({ url: "https://www.nationalreview.com/article/some-piece" });

    expect(navigationMocks.push).toHaveBeenCalledWith("/article/some-piece");
  });

  it("navigates to the resolved path when a push notification is tapped", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.addListener).toHaveBeenCalledWith(
        "pushNotificationActionPerformed",
        expect.any(Function),
      );
    });

    const call = mocks.addListener.mock.calls.find(
      ([eventName]) => eventName === "pushNotificationActionPerformed",
    );
    const handler = call?.[1] as (event: {
      notification: { data: unknown };
    }) => void;
    handler({
      notification: {
        data: { url: "https://www.nationalreview.com/article/some-piece" },
      },
    });

    expect(navigationMocks.push).toHaveBeenCalledWith("/article/some-piece");
  });

  it("does not open-redirect when a tapped notification's url resolves to a protocol-relative path", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.addListener).toHaveBeenCalledWith(
        "pushNotificationActionPerformed",
        expect.any(Function),
      );
    });

    const call = mocks.addListener.mock.calls.find(
      ([eventName]) => eventName === "pushNotificationActionPerformed",
    );
    const handler = call?.[1] as (event: {
      notification: { data: unknown };
    }) => void;
    // https://www.nationalreview.com//evil.example/path resolves via new URL()
    // to the pathname //evil.example/path, which Next.js's router treats as
    // protocol-relative and would hard-navigate to evil.example.
    handler({
      notification: {
        data: {
          url: "https://www.nationalreview.com//evil.example/path",
        },
      },
    });

    expect(navigationMocks.push).toHaveBeenCalledWith("/");
  });

  it("does not open-redirect when a tapped deep link resolves to a protocol-relative path", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.appAddListener).toHaveBeenCalledWith(
        "appUrlOpen",
        expect.any(Function),
      );
    });

    const handler = mocks.appAddListener.mock.calls[0]?.[1] as (event: {
      url: string;
    }) => void;
    handler({ url: "https://www.nationalreview.com//evil.example/path" });

    expect(navigationMocks.push).toHaveBeenCalledWith("/");
  });

  it("does not navigate when a tapped notification has no url", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.addListener).toHaveBeenCalledWith(
        "pushNotificationActionPerformed",
        expect.any(Function),
      );
    });

    const call = mocks.addListener.mock.calls.find(
      ([eventName]) => eventName === "pushNotificationActionPerformed",
    );
    const handler = call?.[1] as (event: {
      notification: { data: unknown };
    }) => void;
    handler({ notification: { data: {} } });

    expect(navigationMocks.push).not.toHaveBeenCalled();
  });

  it("does not throw or navigate when a tapped notification has a malformed url", async () => {
    mocks.isNativePlatform.mockReturnValue(true);

    render(<CapacitorBridge />);

    await waitFor(() => {
      expect(mocks.addListener).toHaveBeenCalledWith(
        "pushNotificationActionPerformed",
        expect.any(Function),
      );
    });

    const call = mocks.addListener.mock.calls.find(
      ([eventName]) => eventName === "pushNotificationActionPerformed",
    );
    const handler = call?.[1] as (event: {
      notification: { data: unknown };
    }) => void;

    expect(() => {
      handler({ notification: { data: { url: "/not-an-absolute-url" } } });
    }).not.toThrow();
    expect(navigationMocks.push).not.toHaveBeenCalled();
  });

  it("removes its native listeners on unmount", async () => {
    mocks.isNativePlatform.mockReturnValue(true);
    const removePushListener = vi.fn();
    const removeAppListener = vi.fn();
    mocks.addListener.mockResolvedValue({ remove: removePushListener });
    mocks.appAddListener.mockResolvedValue({ remove: removeAppListener });

    const { unmount } = render(<CapacitorBridge />);
    await waitFor(() => {
      expect(mocks.appAddListener).toHaveBeenCalled();
    });

    unmount();

    await waitFor(() => {
      expect(removePushListener).toHaveBeenCalled();
    });
    expect(removeAppListener).toHaveBeenCalled();
  });
});
