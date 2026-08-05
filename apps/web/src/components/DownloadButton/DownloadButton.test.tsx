import { render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DownloadButton } from "@/components/DownloadButton/DownloadButton";

const href = "https://cdn.example.com/files/article.pdf";

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(URL, "createObjectURL");
  Reflect.deleteProperty(URL, "revokeObjectURL");
});

describe("DownloadButton", () => {
  it("fetches the file and triggers a blob download when clicked", async () => {
    const blob = new Blob(["pdf-bytes"], { type: "application/pdf" });
    const fetchMock = vi.fn(() =>
      Promise.resolve({
        ok: true,
        blob: () => Promise.resolve(blob),
      } as Response),
    );
    vi.stubGlobal("fetch", fetchMock);
    const createObjectURLMock = vi.fn(() => "blob:mock-url");
    const revokeObjectURLMock = vi.fn();
    URL.createObjectURL = createObjectURLMock;
    URL.revokeObjectURL = revokeObjectURLMock;
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    const user = userEvent.setup();
    render(
      <DownloadButton
        href={href}
        label="PDF"
        errorMessage="Couldn't download"
      />,
    );

    await user.click(screen.getByRole("button", { name: "PDF" }));

    await waitFor(() => {
      expect(clickSpy).toHaveBeenCalled();
    });
    expect(fetchMock).toHaveBeenCalledWith(href);
    expect(createObjectURLMock).toHaveBeenCalledWith(expect.any(Blob));
    expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:mock-url");

    clickSpy.mockRestore();
  });

  it("uses the provided fileName instead of one derived from the URL", async () => {
    const blob = new Blob(["pdf-bytes"], { type: "application/pdf" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          blob: () => Promise.resolve(blob),
        } as Response),
      ),
    );
    URL.createObjectURL = vi.fn(() => "blob:mock-url");
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const createElementSpy = vi.spyOn(document, "createElement");

    const user = userEvent.setup();
    render(
      <DownloadButton
        href={href}
        fileName="2026-07-issue.pdf"
        label="PDF"
        errorMessage="Couldn't download"
      />,
    );

    await user.click(screen.getByRole("button", { name: "PDF" }));

    await waitFor(() => {
      expect(clickSpy).toHaveBeenCalled();
    });
    const anchor = createElementSpy.mock.results
      .map((result) => result.value as Element)
      .find(
        (value): value is HTMLAnchorElement =>
          value instanceof HTMLAnchorElement,
      );
    expect(anchor).toHaveAttribute("download", "2026-07-issue.pdf");

    clickSpy.mockRestore();
    createElementSpy.mockRestore();
  });

  it("shows an error message when the download fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false } as Response)),
    );

    const user = userEvent.setup();
    render(
      <DownloadButton
        href={href}
        label="PDF"
        errorMessage="Couldn't download the PDF."
      />,
    );

    await user.click(screen.getByRole("button", { name: "PDF" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't download the PDF.",
    );
  });
});
