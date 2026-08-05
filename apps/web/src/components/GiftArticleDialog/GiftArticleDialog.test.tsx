import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GiftArticleDialog } from "@/components/GiftArticleDialog/GiftArticleDialog";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const articleId = "article-123";
const articlePath = "/politics/a-great-article";
const title = "A Great Article";

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubFetch = (response: { ok: boolean; json: () => Promise<unknown> }) => {
  const fetchMock =
    vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  fetchMock.mockResolvedValue(response as Response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const stubFailedFetch = (error: Error) => {
  const fetchMock =
    vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  fetchMock.mockRejectedValue(error);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

function renderDialog() {
  render(
    <GiftArticleDialog
      articleId={articleId}
      articlePath={articlePath}
      title={title}
    >
      <button type="button">Gift</button>
    </GiftArticleDialog>,
  );
}

async function openDialog() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Gift" }));
  return user;
}

describe("GiftArticleDialog", () => {
  it("opens the dialog from the trigger", async () => {
    renderDialog();

    await openDialog();

    expect(
      screen.getByRole("heading", { name: "Gift this article" }),
    ).toBeInTheDocument();
  });

  it("does not submit until a valid email is entered", async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: () =>
        Promise.resolve({
          id: 1,
          recipientEmail: "friend@example.com",
          articleUrl: "https://www.nationalreview.com/gift/abc",
          remaining: 4,
        }),
    });
    renderDialog();
    const user = await openDialog();

    await user.type(screen.getByLabelText("Recipient's email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send gift" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the expected payload and shows a success state", async () => {
    const fetchMock = stubFetch({
      ok: true,
      json: () =>
        Promise.resolve({
          id: 1,
          recipientEmail: "friend@example.com",
          articleUrl: "https://www.nationalreview.com/gift/abc",
          remaining: 4,
        }),
    });
    renderDialog();
    const user = await openDialog();

    await user.type(
      screen.getByLabelText("Recipient's email"),
      "friend@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send gift" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/gifts/articles");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "friend@example.com",
      articleId,
      articlePath,
      title,
    });

    expect(await screen.findByText("Gift sent")).toBeInTheDocument();
    expect(
      screen.getByText("We sent a gift link to friend@example.com."),
    ).toBeInTheDocument();
  });

  it("surfaces the server's error message when the request is rejected", async () => {
    stubFetch({
      ok: false,
      json: () =>
        Promise.resolve({
          error: {
            code: "FORBIDDEN",
            message:
              "An active NR Plus subscription is required to gift articles.",
          },
        }),
    });
    renderDialog();
    const user = await openDialog();

    await user.type(
      screen.getByLabelText("Recipient's email"),
      "friend@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send gift" }));

    expect(
      await screen.findByText(
        "An active NR Plus subscription is required to gift articles.",
      ),
    ).toBeInTheDocument();
  });

  it("surfaces a generic error when the request throws", async () => {
    stubFailedFetch(new Error("network down"));
    renderDialog();
    const user = await openDialog();

    await user.type(
      screen.getByLabelText("Recipient's email"),
      "friend@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send gift" }));

    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });
});
