import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { InlineImageBlock } from "./InlineImageBlock";

const image = {
  alt: "Voters filling out ballots at a polling station",
  sizes: "100vw",
  src: "/images/polling-station.jpg",
  width: 800,
  height: 450,
};

describe("InlineImageBlock", () => {
  it("renders the image", () => {
    render(<InlineImageBlock image={image} />);

    expect(
      screen.getByRole("img", {
        name: "Voters filling out ballots at a polling station",
      }),
    ).toBeInTheDocument();
  });

  it("renders the caption when provided", () => {
    render(
      <InlineImageBlock
        image={image}
        caption="Voters cast their ballots on Election Day."
      />,
    );

    expect(
      screen.getByText("Voters cast their ballots on Election Day."),
    ).toBeInTheDocument();
  });

  it("omits the figcaption when no caption is provided", () => {
    render(<InlineImageBlock image={image} />);

    expect(
      screen.queryByText("Voters cast their ballots on Election Day."),
    ).toBeNull();
  });

  it("does not apply the breakout class by default", () => {
    render(<InlineImageBlock image={image} />);

    expect(screen.getByTestId("inline-image-block")).not.toHaveClass(
      "lg:article-body-breakout",
    );
  });

  it("applies the breakout class when breakout is true", () => {
    render(<InlineImageBlock image={image} breakout />);

    expect(screen.getByTestId("inline-image-block")).toHaveClass(
      "lg:article-body-breakout",
    );
  });
});
