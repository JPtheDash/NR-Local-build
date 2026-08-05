import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FollowButton } from "@/components/FollowButton/FollowButton";
import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen, waitFor } from "@/lib/test/test-utils";

function deferredResponse() {
  return Promise.withResolvers<Response>();
}

describe("FollowsProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("streams one shared state to every consumer", async () => {
    render(
      <FollowsProvider
        statePromise={fulfilledFollowState({
          ...EMPTY_FOLLOW_STATE,
          authors: ["person-1"],
        })}
      >
        <FollowButton targetType="author" targetId="person-1" name="Jane" />
        <FollowButton targetType="author" targetId="person-2" name="Ann" />
      </FollowsProvider>,
    );

    expect(
      await screen.findByRole("switch", { name: "Unfollow Jane" }),
    ).toHaveTextContent("Following");
    expect(
      await screen.findByRole("switch", { name: "Follow Ann" }),
    ).toHaveTextContent("Follow");
  });

  it("updates every button on the page after one button commits", async () => {
    clerkMockState.isSignedIn = true;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
            { status: 200 },
          ),
        ),
    );

    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <FollowButton targetType="author" targetId="person-1" name="Jane" />
        <FollowButton targetType="author" targetId="person-1" name="Jane" />
      </FollowsProvider>,
    );

    const user = userEvent.setup();
    const buttons = await screen.findAllByRole("switch", {
      name: "Follow Jane",
    });
    expect(buttons).toHaveLength(2);
    await user.click(buttons[0]);

    expect(
      await screen.findAllByRole("switch", { name: "Unfollow Jane" }),
    ).toHaveLength(2);
  });

  it("serializes mutations from different buttons into one flight at a time", async () => {
    clerkMockState.isSignedIn = true;
    const first = deferredResponse();
    const second = deferredResponse();
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    vi.stubGlobal("fetch", fetchMock);

    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <FollowButton targetType="author" targetId="person-1" name="Jane" />
        <FollowButton targetType="tag" targetId="tag-1" name="Politics" />
      </FollowsProvider>,
    );

    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane" }),
    );
    await user.click(
      await screen.findByRole("switch", { name: "Follow Politics" }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    first.resolve(
      Response.json(
        { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
        { status: 200 },
      ),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    second.resolve(
      Response.json(
        { ...EMPTY_FOLLOW_STATE, authors: ["person-1"], tags: ["tag-1"] },
        { status: 200 },
      ),
    );

    expect(
      await screen.findByRole("switch", { name: "Unfollow Jane" }),
    ).toHaveTextContent("Following");
    expect(
      await screen.findByRole("switch", { name: "Unfollow Politics" }),
    ).toHaveTextContent("Following");
  });

  it("continues the queue after a failed mutation", async () => {
    clerkMockState.isSignedIn = true;
    const first = deferredResponse();
    const second = deferredResponse();
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    vi.stubGlobal("fetch", fetchMock);

    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <FollowButton targetType="author" targetId="person-1" name="Jane" />
        <FollowButton targetType="tag" targetId="tag-1" name="Politics" />
      </FollowsProvider>,
    );

    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("switch", { name: "Follow Jane" }),
    );
    await user.click(
      await screen.findByRole("switch", { name: "Follow Politics" }),
    );

    first.resolve(new Response("{}", { status: 500 }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    second.resolve(
      Response.json(
        { ...EMPTY_FOLLOW_STATE, tags: ["tag-1"] },
        { status: 200 },
      ),
    );

    expect(
      await screen.findByRole("switch", { name: "Follow Jane" }),
    ).toHaveTextContent("Follow");
    expect(
      await screen.findByRole("switch", { name: "Unfollow Politics" }),
    ).toHaveTextContent("Following");
  });
});
