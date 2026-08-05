import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";
import { useSignInDialog } from "@/components/SignInDialogProvider/use-sign-in-dialog";
import { clerkMocks } from "@/lib/test/clerk-mock";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const OpenSignInConsumer = () => {
  const { openSignIn } = useSignInDialog();
  return (
    <button onClick={openSignIn} type="button">
      Trigger sign in
    </button>
  );
};

describe("SignInDialogProvider", () => {
  it("renders its children", () => {
    render(
      <SignInDialogProvider>
        <p>Page content</p>
      </SignInDialogProvider>,
    );
    expect(screen.getByText("Page content")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the sign-in dialog when a consumer calls openSignIn", async () => {
    render(
      <SignInDialogProvider>
        <OpenSignInConsumer />
      </SignInDialogProvider>,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Trigger sign in" }));

    expect(
      await screen.findByRole("dialog", { name: "Sign in" }),
    ).toBeInTheDocument();
  });

  it("redirects SSO sign-ins back to the page the dialog was opened on", async () => {
    window.history.pushState({}, "", "/article/some-story?tab=comments");
    clerkMocks.signIn.reset.mockResolvedValue({});
    clerkMocks.signIn.sso.mockResolvedValue({});

    render(
      <SignInDialogProvider>
        <OpenSignInConsumer />
      </SignInDialogProvider>,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Trigger sign in" }));
    await user.click(
      await screen.findByRole("button", { name: /Continue with Google/i }),
    );

    await waitFor(() =>
      expect(clerkMocks.signIn.sso).toHaveBeenCalledWith({
        strategy: "oauth_google",
        redirectUrl: "/article/some-story?tab=comments",
        redirectCallbackUrl:
          "/sso-callback?redirect_url=%2Farticle%2Fsome-story%3Ftab%3Dcomments",
      }),
    );
  });

  it("is a no-op for consumers rendered outside the provider", async () => {
    render(<OpenSignInConsumer />);

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Trigger sign in" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
