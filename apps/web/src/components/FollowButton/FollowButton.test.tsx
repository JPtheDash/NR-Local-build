import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor } from "@/lib/test/test-utils";

// A pre-fulfilled thenable lets use() unwrap the streamed state
// synchronously, so tests never sit on the Suspense fallback.
function deferredResponse() {
  return Promise.withResolvers<Response>();
}

function requestAction(call: unknown[] | undefined): unknown {
  const body: unknown = JSON.parse((call?.[1] as RequestInit).body as string);
  return (body as { action: unknown }).action;
}

function renderButton(
  state: FollowState = EMPTY_FOLLOW_STATE,
  recommId?: string,
) {
  render(
    <FollowsProvider statePromise={fulfilledFollowState(state)}>
      <FollowButton
        targetType="author"
        targetId="person-1"
        name="Jane Smith"
        recommId={recommId}
      />
    </FollowsProvider>,
  );
}

describe("FollowButton", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the streamed unfollowed state", async () => {
    renderButton();
    expect(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    ).toHaveTextContent("Follow");
  });

  it("renders the streamed following state", async () => {
    renderButton({ ...EMPTY_FOLLOW_STATE, authors: ["person-1"] });
    const button = await screen.findByRole("switch", {
      name: "Unfollow Jane Smith",
    });
    expect(button).toHaveTextContent("Following");
    expect(button).toHaveAttribute("aria-checked", "true");
  });

  it("posts the follow and commits the returned state", async () => {
    clerkMockState.isSignedIn = true;
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json(
          { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderButton();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );

    expect(
      await screen.findByRole("switch", { name: "Unfollow Jane Smith" }),
    ).toHaveTextContent("Following");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/me/follows",
      expect.objectContaining({ method: "POST" }),
    );
    const requestBody: unknown = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as RequestInit).body as string,
    );
    expect(requestBody).toEqual({
      targetType: "author",
      targetId: "person-1",
      action: "follow",
    });
  });

  it("emits an attributed follow_toggled analytics event", async () => {
    clerkMockState.isSignedIn = true;
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        Response.json(
          { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    const track = vi.fn();

    render(
      <TrackingContext value={track}>
        <FollowsProvider
          statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}
        >
          <FollowButton
            targetType="author"
            targetId="person-1"
            name="Jane Smith"
            recommId="rec-42"
          />
        </FollowsProvider>
      </TrackingContext>,
    );
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );

    expect(track).toHaveBeenCalledWith({
      type: "follow_toggled",
      properties: {
        targetType: "author",
        targetId: "person-1",
        active: true,
        recommId: "rec-42",
      },
    });
    // Attribution travels through analytics only, not the follow mutation.
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const requestBody: unknown = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as RequestInit).body as string,
    );
    expect(requestBody).toEqual({
      targetType: "author",
      targetId: "person-1",
      action: "follow",
    });
  });

  it("reverts the optimistic flip when the request fails", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 500 })),
    );

    renderButton();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );

    expect(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    ).toHaveTextContent("Follow");
  });

  it("holds a second rapid click until the in-flight request settles", async () => {
    clerkMockState.isSignedIn = true;
    const first = deferredResponse();
    const second = deferredResponse();
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    vi.stubGlobal("fetch", fetchMock);

    renderButton();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );
    await user.click(
      await screen.findByRole("switch", { name: "Unfollow Jane Smith" }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestAction(fetchMock.mock.calls[0])).toBe("follow");

    first.resolve(
      Response.json(
        { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
        { status: 200 },
      ),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(requestAction(fetchMock.mock.calls[1])).toBe("unfollow");

    second.resolve(Response.json(EMPTY_FOLLOW_STATE, { status: 200 }));
    expect(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    ).toHaveTextContent("Follow");
  });

  it("coalesces clicks that net out to the in-flight action into one request", async () => {
    clerkMockState.isSignedIn = true;
    const first = deferredResponse();
    const fetchMock = vi.fn().mockReturnValueOnce(first.promise);
    vi.stubGlobal("fetch", fetchMock);

    renderButton();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );
    await user.click(
      await screen.findByRole("switch", { name: "Unfollow Jane Smith" }),
    );
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    first.resolve(
      Response.json(
        { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
        { status: 200 },
      ),
    );

    expect(
      await screen.findByRole("switch", { name: "Unfollow Jane Smith" }),
    ).toHaveTextContent("Following");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("slots the follow behavior onto a caller-provided element with asChild", async () => {
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <FollowButton
          targetType="author"
          targetId="person-1"
          name="Jane Smith"
          asChild
        >
          <button data-testid="custom-follow" type="button" />
        </FollowButton>
      </FollowsProvider>,
    );

    const button = await screen.findByRole("switch", {
      name: "Follow Jane Smith",
    });
    expect(button).toHaveAttribute("data-testid", "custom-follow");
    expect(button).toHaveTextContent("Follow");
    expect(button).toHaveAttribute("aria-checked", "false");
  });

  it("opens the sign-in dialog for anonymous users instead of posting", async () => {
    clerkMockState.isSignedIn = false;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(
      <SignInDialogProvider>
        <FollowsProvider
          statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}
        >
          <FollowButton
            targetType="author"
            targetId="person-1"
            name="Jane Smith"
          />
        </FollowsProvider>
      </SignInDialogProvider>,
    );
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane Smith" }),
    );

    expect(
      await screen.findByRole("dialog", { name: "Sign in" }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
