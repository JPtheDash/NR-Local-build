import { afterEach, describe, expect, it } from "vitest";

import { clerkMocks, clerkMockState } from "@/lib/test/clerk-mock";
import { navigationMocks } from "@/lib/test/navigation-mock";
import { cleanup, render, screen, waitFor } from "@/lib/test/test-utils";

import { SsoCallbackRunner } from "./SsoCallbackRunner";

const CHECKOUT_DESTINATION = "/checkout?plan=nrplus-monthly";

afterEach(cleanup);

describe("SsoCallbackRunner", () => {
  it("finalizes a completed sign-in and returns to the destination", async () => {
    clerkMockState.signInStatus = "complete";
    clerkMocks.signIn.finalize.mockResolvedValue({});

    render(<SsoCallbackRunner destination={CHECKOUT_DESTINATION} />);

    await waitFor(() => {
      expect(clerkMocks.signIn.finalize).toHaveBeenCalledTimes(1);
    });
    expect(navigationMocks.replace).toHaveBeenCalledWith(CHECKOUT_DESTINATION);
  });

  it("transfers a sign-up whose provider account already has a user into a sign-in", async () => {
    clerkMockState.signInStatus = "needs_identifier";
    clerkMockState.signUpIsTransferable = true;
    clerkMocks.signIn.create.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    clerkMocks.signIn.finalize.mockResolvedValue({});

    render(<SsoCallbackRunner destination="/article/some-story" />);

    await waitFor(() => {
      expect(clerkMocks.signIn.create).toHaveBeenCalledWith({ transfer: true });
    });
    expect(clerkMocks.signIn.finalize).toHaveBeenCalledTimes(1);
    expect(navigationMocks.replace).toHaveBeenCalledWith("/article/some-story");
  });

  it("transfers a first-time provider account into a sign-up", async () => {
    clerkMockState.signInStatus = "needs_first_factor";
    clerkMockState.signInIsTransferable = true;
    clerkMocks.signUp.create.mockImplementation(() => {
      clerkMockState.signUpStatus = "complete";
      return Promise.resolve({});
    });
    clerkMocks.signUp.finalize.mockResolvedValue({});

    render(<SsoCallbackRunner destination={CHECKOUT_DESTINATION} />);

    await waitFor(() => {
      expect(clerkMocks.signUp.create).toHaveBeenCalledWith({ transfer: true });
    });
    expect(clerkMocks.signUp.finalize).toHaveBeenCalledTimes(1);
    expect(navigationMocks.replace).toHaveBeenCalledWith(CHECKOUT_DESTINATION);
  });

  it("finalizes a sign-up Clerk already completed", async () => {
    clerkMockState.signUpStatus = "complete";
    clerkMocks.signUp.finalize.mockResolvedValue({});

    render(<SsoCallbackRunner destination="/welcome" />);

    await waitFor(() => {
      expect(clerkMocks.signUp.finalize).toHaveBeenCalledTimes(1);
    });
    expect(navigationMocks.replace).toHaveBeenCalledWith("/welcome");
  });

  it("hands off to the sign-in page with the destination when a second factor is needed", async () => {
    clerkMockState.signInStatus = "needs_second_factor";

    render(<SsoCallbackRunner destination={CHECKOUT_DESTINATION} />);

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith(
        "/sign-in?redirect_url=%2Fcheckout%3Fplan%3Dnrplus-monthly",
      );
    });
    expect(clerkMocks.signIn.finalize).not.toHaveBeenCalled();
  });

  it("hands off to the sign-in page when finalizing throws", async () => {
    clerkMockState.signInStatus = "complete";
    clerkMocks.signIn.finalize.mockRejectedValue(new Error("clerk is down"));

    render(<SsoCallbackRunner destination="/article/some-story" />);

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith(
        "/sign-in?redirect_url=%2Farticle%2Fsome-story",
      );
    });
  });

  it("hands off to the sign-in page when the transfer is rejected", async () => {
    clerkMockState.signInIsTransferable = true;
    clerkMocks.signUp.create.mockResolvedValue({
      error: { code: "captcha_invalid", message: "Captcha failed" },
    });

    render(<SsoCallbackRunner destination="/" />);

    await waitFor(() => {
      expect(navigationMocks.replace).toHaveBeenCalledWith(
        "/sign-in?redirect_url=%2F",
      );
    });
    expect(clerkMocks.signUp.finalize).not.toHaveBeenCalled();
  });

  it("waits for Clerk to load before touching the sign-in", async () => {
    clerkMockState.isLoaded = false;
    clerkMockState.signInStatus = "complete";

    render(<SsoCallbackRunner destination="/" />);

    await waitFor(() => {
      expect(screen.getByTestId("clerk-captcha")).toBeInTheDocument();
    });
    expect(clerkMocks.signIn.finalize).not.toHaveBeenCalled();
    expect(navigationMocks.replace).not.toHaveBeenCalled();
  });

  it("runs once even if the effect re-runs", async () => {
    clerkMockState.signInStatus = "complete";
    clerkMocks.signIn.finalize.mockResolvedValue({});

    const { rerender } = render(<SsoCallbackRunner destination="/" />);
    rerender(<SsoCallbackRunner destination="/" />);

    await waitFor(() => {
      expect(clerkMocks.signIn.finalize).toHaveBeenCalledTimes(1);
    });
  });
});
