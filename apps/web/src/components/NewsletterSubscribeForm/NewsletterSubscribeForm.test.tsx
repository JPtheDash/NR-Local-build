import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NewsletterSubscribeForm } from "@/components/NewsletterSubscribeForm/NewsletterSubscribeForm";
import { render, screen, waitFor } from "@/lib/test/test-utils";

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubFetch = (response: Partial<Response> | Error) => {
  const fetchMock = vi.fn<
    (url: string, init: RequestInit) => Promise<Response>
  >(() =>
    response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve(response as Response),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const submitEmail = async (email: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email address"), email);
  await user.click(screen.getByRole("button", { name: "Subscribe" }));
};

describe("NewsletterSubscribeForm", () => {
  it("posts the Newsletter ID it was given, not any other identifier", async () => {
    const fetchMock = stubFetch({ ok: true });
    render(<NewsletterSubscribeForm newsletterId="morning-jolt" />);

    await submitEmail("reader@example.com");

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/newsletter-subscriptions");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "reader@example.com",
      newsletterId: "morning-jolt",
    });
  });

  it("confirms the subscription when the request succeeds", async () => {
    stubFetch({ ok: true });
    render(<NewsletterSubscribeForm newsletterId="corner" />);

    await submitEmail("reader@example.com");

    expect(
      await screen.findByText("Thank you for subscribing to National Review!"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("surfaces a rejected response instead of showing success", async () => {
    stubFetch({ ok: false });
    render(<NewsletterSubscribeForm newsletterId="corner" />);

    await submitEmail("reader@example.com");

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("surfaces a failed request instead of doing nothing", async () => {
    stubFetch(new Error("network down"));
    render(<NewsletterSubscribeForm newsletterId="corner" />);

    await submitEmail("reader@example.com");

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
