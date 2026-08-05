import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { SignInDialogContext } from "@/components/SignInDialogProvider/sign-in-dialog-context";
import { useNewsletterSubscription } from "@/hooks/use-newsletter-subscription";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState, resetClerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";

function makeWrapper(openSignIn: () => void, state: FollowState) {
  const signInDialogValue = { openSignIn };
  return function Wrapper({ children }: Readonly<{ children: ReactNode }>) {
    return (
      <FollowsProvider statePromise={fulfilledFollowState(state)}>
        <SignInDialogContext value={signInDialogValue}>
          {children}
        </SignInDialogContext>
      </FollowsProvider>
    );
  };
}

describe("useNewsletterSubscription", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    resetClerkMockState();
  });

  it("returns a per-id subscribed map", () => {
    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(vi.fn(), {
        ...EMPTY_FOLLOW_STATE,
        newsletters: { a: true },
      }),
    });

    expect(result.current.isSubscribed).toEqual({ a: true, b: false });
  });

  it("opens sign-in instead of subscribing when logged out without an email", () => {
    const openSignIn = vi.fn();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(openSignIn, EMPTY_FOLLOW_STATE),
    });

    act(() => {
      void result.current.subscribe(["a"]);
    });

    expect(openSignIn).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("captures each selected id on the public endpoint when logged out with an email", async () => {
    const openSignIn = vi.fn();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(openSignIn, EMPTY_FOLLOW_STATE),
    });

    // No act(): the anonymous capture path touches no React state.
    const outcome = result.current.subscribe(["a", "b"], "reader@example.com");

    await expect(outcome).resolves.toBe(true);
    expect(openSignIn).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "reader@example.com",
          newsletterId: "a",
        }),
      }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "reader@example.com",
          newsletterId: "b",
        }),
      }),
    );
  });

  it("reports failure when any capture request is rejected", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(vi.fn(), EMPTY_FOLLOW_STATE),
    });

    const outcome = result.current.subscribe(["a", "b"], "reader@example.com");

    await expect(outcome).resolves.toBe(false);
  });

  it("sends one batched request for the selected subset and updates optimistically", async () => {
    clerkMockState.isSignedIn = true;
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json(
          { ...EMPTY_FOLLOW_STATE, newsletters: { a: true } },
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(vi.fn(), EMPTY_FOLLOW_STATE),
    });

    act(() => {
      void result.current.subscribe(["a"]);
    });

    await waitFor(() =>
      expect(result.current.isSubscribed).toEqual({ a: true, b: false }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/me/newsletter-subscriptions",
      expect.objectContaining({
        body: JSON.stringify({ newsletterIds: ["a"], subscribed: true }),
      }),
    );
  });

  it("keeps the follows queue when a signed-in reader submits their account email", async () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      primaryEmailAddress: { emailAddress: "Reader@Example.com" },
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json(
          { ...EMPTY_FOLLOW_STATE, newsletters: { a: true } },
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(vi.fn(), EMPTY_FOLLOW_STATE),
    });

    act(() => {
      void result.current.subscribe(["a"], " reader@example.com ");
    });

    await waitFor(() =>
      expect(result.current.isSubscribed).toEqual({ a: true, b: false }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/me/newsletter-subscriptions",
      expect.objectContaining({
        body: JSON.stringify({ newsletterIds: ["a"], subscribed: true }),
      }),
    );
    expect(fetchMock).not.toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.anything(),
    );
  });

  it("captures a typed email that differs from a signed-in reader's account email", async () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      primaryEmailAddress: { emailAddress: "reader@example.com" },
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useNewsletterSubscription(["a", "b"]), {
      wrapper: makeWrapper(vi.fn(), EMPTY_FOLLOW_STATE),
    });

    const outcome = result.current.subscribe(["a"], "friend@example.com");

    await expect(outcome).resolves.toBe(true);
    expect(result.current.isSubscribed).toEqual({ a: false, b: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "friend@example.com",
          newsletterId: "a",
        }),
      }),
    );
  });
});
