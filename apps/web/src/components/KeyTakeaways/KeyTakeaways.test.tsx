import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { KeyTakeaways } from "./KeyTakeaways";

describe("KeyTakeaways", () => {
  it("does not render when whyThisMatters has no content", async () => {
    render(await KeyTakeaways({ whyThisMatters: null }));

    expect(screen.queryByTestId("key-takeaways")).not.toBeInTheDocument();
  });

  it("does not render when whyThisMatters is empty bullet list items", async () => {
    render(
      await KeyTakeaways({
        whyThisMatters: [
          {
            _type: "block",
            _key: "li-1",
            style: "normal",
            listItem: "bullet",
            level: 1,
            children: [
              {
                _type: "span",
                _key: "li-1-span",
                text: "\u{200B}",
                marks: [],
              },
            ],
            markDefs: [],
          },
        ],
      }),
    );

    expect(screen.queryByTestId("key-takeaways")).not.toBeInTheDocument();
  });

  it("renders the heading and content when whyThisMatters has text", async () => {
    const text = "Here's why this story matters.";
    render(
      await KeyTakeaways({
        whyThisMatters: [
          {
            _type: "block",
            _key: "content",
            style: "normal",
            children: [
              {
                _type: "span",
                _key: "content-span",
                text,
                marks: [],
              },
            ],
            markDefs: [],
          },
        ],
      }),
    );

    expect(screen.getByTestId("key-takeaways")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Key Takeaways" }),
    ).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
