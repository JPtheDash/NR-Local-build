import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NewsletterSubscribeCard } from "@/components/NewsletterSubscribeCard/NewsletterSubscribeCard";
import { render, screen } from "@/lib/test/test-utils";

function renderCard() {
  render(
    <NewsletterSubscribeCard
      newsletterId="morning-jolt"
      title="Morning Jolt"
      frequencyLabel="Daily"
      variant="email"
      selected
      showSelectControl={false}
    />,
  );
}

describe("NewsletterSubscribeCard", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the email to the public capture endpoint and shows success", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(Response.json({ subscribed: true }, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    renderCard();
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox"), "reader@example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/newsletter-subscriptions",
      expect.objectContaining({ method: "POST" }),
    );
    const requestBody: unknown = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as RequestInit).body as string,
    );
    expect(requestBody).toEqual({
      email: "reader@example.com",
      newsletterId: "morning-jolt",
    });
  });

  it("stays idle when the request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 429 })),
    );

    renderCard();
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox"), "reader@example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
