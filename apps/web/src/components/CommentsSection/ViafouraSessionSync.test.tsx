import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ViafouraSessionSync } from "@/components/CommentsSection/ViafouraSessionSync";
import {
  clerkMocks,
  clerkMockState,
  resetClerkMockState,
} from "@/lib/test/clerk-mock";
import { cleanup, render, screen, waitFor } from "@/lib/test/test-utils";

type ViafouraMock = NonNullable<Window["vf"]>;

function installViafouraMock(userPrivilege: string): ViafouraMock {
  const vf: ViafouraMock = {
    session: {
      login: { openIdConnect: vi.fn() },
      logout: vi.fn().mockResolvedValue(undefined),
    },
    context: {
      get: vi.fn().mockResolvedValue({ user_privilege: userPrivilege }),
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
  resetClerkMockState();
  clerkMocks.getToken.mockReset();
  window.vf = undefined;
  window.vfQ = undefined;
});

describe("ViafouraSessionSync", () => {
  it("logs a signed-in Clerk user into Viafoura with an OIDC token", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.getToken.mockResolvedValue("clerk-oidc-token");
    const vf = installViafouraMock("guest");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(vf.session.login.openIdConnect).toHaveBeenCalledWith(
        "clerk-oidc-token",
      );
    });
    expect(clerkMocks.getToken).toHaveBeenCalledWith(
      expect.objectContaining({ template: "viafoura" }),
    );
  });

  it("does not log in again when Viafoura already has a session", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.getToken.mockResolvedValue("clerk-oidc-token");
    const vf = installViafouraMock("user");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(vf.context.get).toHaveBeenCalledWith("user");
    });
    expect(vf.session.login.openIdConnect).not.toHaveBeenCalled();
    expect(vf.session.logout).not.toHaveBeenCalled();
  });

  it("logs out of Viafoura when the visitor is signed out of Clerk", async () => {
    clerkMockState.isSignedIn = false;
    const vf = installViafouraMock("user");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(vf.session.logout).toHaveBeenCalled();
    });
    expect(vf.session.login.openIdConnect).not.toHaveBeenCalled();
  });

  it("suppresses Viafoura's login UI and opens the sign-in dialog when signed out", async () => {
    clerkMockState.isSignedIn = false;
    const vf = installViafouraMock("guest");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    const middleware = vi.mocked(vf.$prepublish).mock.calls[0]?.[0];
    expect(middleware).toBeDefined();

    let result: unknown;
    act(() => {
      result = middleware?.("authentication", "needed");
    });

    expect(result).toBe(false);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("re-authenticates with a fresh token when Viafoura needs auth for a signed-in user", async () => {
    clerkMockState.isSignedIn = true;
    clerkMocks.getToken.mockResolvedValue("fresh-token");
    const vf = installViafouraMock("user");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    const middleware = vi.mocked(vf.$prepublish).mock.calls[0]?.[0];
    act(() => {
      middleware?.("authentication", "required");
    });

    await waitFor(() => {
      expect(vf.session.login.openIdConnect).toHaveBeenCalledWith(
        "fresh-token",
      );
    });
    expect(clerkMocks.getToken).toHaveBeenCalledWith(
      expect.objectContaining({ template: "viafoura", skipCache: true }),
    );
  });

  it("passes unrelated Viafoura events through the middleware", () => {
    clerkMockState.isSignedIn = false;
    const vf = installViafouraMock("guest");

    render(<ViafouraSessionSync />);
    flushViafouraQueue();

    const middleware = vi.mocked(vf.$prepublish).mock.calls[0]?.[0];
    const result = middleware?.("commenting", "posted", { id: 1 });

    expect(result).toEqual({
      channel: "commenting",
      event: "posted",
      args: [{ id: 1 }],
    });
  });
});
