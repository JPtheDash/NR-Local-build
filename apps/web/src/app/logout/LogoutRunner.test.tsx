import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { clerkMocks, clerkMockState } from "@/lib/test/clerk-mock";
import { navigationMocks } from "@/lib/test/navigation-mock";
import { cleanup, render, waitFor } from "@/lib/test/test-utils";

import { LogoutRunner } from "./LogoutRunner";

type ViafouraMock = NonNullable<Window["vf"]>;

function installViafouraMock(
  logout: () => Promise<void> = () => Promise.resolve(),
): ViafouraMock {
  const vf: ViafouraMock = {
    session: {
      login: { openIdConnect: vi.fn() },
      logout: vi.fn().mockImplementation(logout),
    },
    context: {
      get: vi.fn().mockResolvedValue({ user_privilege: "registered" }),
      reset: vi.fn(),
    },
    $prepublish: vi.fn(),
  };
  window.vf = vf;
  window.vfQ = undefined;
  return vf;
}

function flushViafouraQueue() {
  act(() => {
    const queue = window.vfQ ?? [];
    window.vfQ = [];
    for (const entry of queue) {
      if (typeof entry === "function") {
        entry();
      }
    }
  });
}

afterEach(() => {
  cleanup();
  window.vf = undefined;
  window.vfQ = undefined;
});

describe("LogoutRunner", () => {
  it("ends the Viafoura session before signing out of Clerk", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);
    const viafouraLogout = Promise.withResolvers<void>();
    const vf = installViafouraMock(() => viafouraLogout.promise);

    render(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(vf.session.logout).toHaveBeenCalledTimes(1);
    });
    expect(clerkMocks.signOut).not.toHaveBeenCalled();

    viafouraLogout.resolve();

    await waitFor(() => {
      expect(clerkMocks.signOut).toHaveBeenCalledWith({ redirectUrl: "/" });
    });
  });

  it("redirects to the site root once sign-out completes", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock();

    render(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith("/");
    });
  });

  it("returns the visitor to the supplied destination", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock();

    render(<LogoutRunner destination="/article/some-story" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(clerkMocks.signOut).toHaveBeenCalledWith({
        redirectUrl: "/article/some-story",
      });
    });
    expect(navigationMocks.replace).toHaveBeenCalledWith("/article/some-story");
  });

  it("signs out of Clerk even when Viafoura never becomes ready", async () => {
    vi.useFakeTimers();
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);

    render(<LogoutRunner destination="/" />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(clerkMocks.signOut).toHaveBeenCalledWith({ redirectUrl: "/" });
    vi.useRealTimers();
  });

  it("signs out of Clerk even when the Viafoura logout rejects", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock(() => Promise.reject(new Error("viafoura is down")));

    render(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(clerkMocks.signOut).toHaveBeenCalledWith({ redirectUrl: "/" });
    });
  });

  it("still redirects when the Clerk sign-out throws", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockRejectedValue(new Error("clerk is down"));
    installViafouraMock();

    render(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith("/");
    });
  });

  it("redirects an already signed-out visitor without erroring", async () => {
    clerkMockState.isSignedIn = false;
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock();

    render(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith("/");
    });
  });

  it("signs out once even if the effect runs twice", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock();

    const { rerender } = render(<LogoutRunner destination="/" />);
    rerender(<LogoutRunner destination="/" />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(clerkMocks.signOut).toHaveBeenCalledTimes(1);
    });
  });
});
