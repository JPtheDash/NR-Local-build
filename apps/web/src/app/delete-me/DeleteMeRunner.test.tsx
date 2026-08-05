import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { clerkMocks } from "@/lib/test/clerk-mock";
import { navigationMocks } from "@/lib/test/navigation-mock";
import { cleanup, render, screen, waitFor } from "@/lib/test/test-utils";

import { DeleteMeRunner } from "./DeleteMeRunner";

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
  vi.unstubAllGlobals();
  window.vf = undefined;
  window.vfQ = undefined;
});

describe("DeleteMeRunner", () => {
  it("logs out of Viafoura before deleting the Clerk user", async () => {
    const viafouraLogout = Promise.withResolvers<void>();
    const vf = installViafouraMock(() => viafouraLogout.promise);
    const fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal("fetch", fetchMock);

    render(<DeleteMeRunner />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(vf.session.logout).toHaveBeenCalledOnce();
    });
    expect(fetchMock).not.toHaveBeenCalled();

    viafouraLogout.resolve();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/delete-me", {
        method: "DELETE",
      });
    });
  });

  it("returns to the home page after deletion", async () => {
    clerkMocks.signOut.mockResolvedValue(undefined);
    installViafouraMock();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null)));

    render(<DeleteMeRunner />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(clerkMocks.signOut).toHaveBeenCalledExactlyOnceWith({
        redirectUrl: "/",
      });
      expect(navigationMocks.replace).toHaveBeenCalledWith("/");
    });
  });

  it("shows an accessible error when deletion fails", async () => {
    installViafouraMock();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
    );

    render(<DeleteMeRunner />);
    flushViafouraQueue();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /we couldn't delete this clerk user/i,
    );
    expect(navigationMocks.replace).not.toHaveBeenCalled();
  });

  it("still returns home when Clerk cannot sign out the deleted session", async () => {
    clerkMocks.signOut.mockRejectedValue(new Error("Session no longer exists"));
    installViafouraMock();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null)));

    render(<DeleteMeRunner />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith("/");
    });
  });

  it("deletes once when the component rerenders", async () => {
    installViafouraMock();
    const fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal("fetch", fetchMock);

    const { rerender } = render(<DeleteMeRunner />);
    rerender(<DeleteMeRunner />);
    flushViafouraQueue();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce();
    });
  });
});
