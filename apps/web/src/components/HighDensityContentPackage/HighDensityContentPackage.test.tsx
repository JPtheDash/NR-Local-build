import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { HighDensityContentPackage } from "@/components/HighDensityContentPackage/HighDensityContentPackage";
import {
  createCardListColumn,
  createFeaturedColumn,
  createMediaColumn,
  mockCardTitle,
} from "./HighDensityContentPackage.mocks";

const packageProps = {
  label: "the latest",
  columns: [
    createFeaturedColumn("column-one", 3),
    createCardListColumn("column-two", 4),
    createMediaColumn(),
    createCardListColumn("column-four", 4),
  ] as const,
};

describe("HighDensityContentPackage", () => {
  it("renders the package header label", () => {
    render(<HighDensityContentPackage {...packageProps} topSpacing={false} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "the latest" }),
    ).toBeInTheDocument();
  });

  it("links the section to the package header with aria-labelledby", () => {
    render(
      <HighDensityContentPackage
        {...packageProps}
        data-testid="high-density-package"
        topSpacing={false}
      />,
    );
    const section = screen.getByTestId("high-density-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "the latest",
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders columns without a header when the section label is empty", () => {
    render(
      <HighDensityContentPackage
        {...packageProps}
        data-testid="high-density-package"
        label=""
        topSpacing={false}
      />,
    );

    expect(
      screen.queryByRole("heading", { name: "the latest" }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("high-density-package")).not.toHaveAttribute(
      "aria-labelledby",
    );
    expect(screen.getAllByText(mockCardTitle).length).toBeGreaterThan(0);
  });

  it("renders card titles across all columns", () => {
    render(<HighDensityContentPackage {...packageProps} topSpacing={false} />);
    expect(screen.getAllByText(mockCardTitle).length).toBeGreaterThan(0);
  });

  it("renders bylines with italic intro per Figma", () => {
    render(<HighDensityContentPackage {...packageProps} topSpacing={false} />);
    expect(screen.getAllByText("by", { exact: true }).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
  });

  it("renders the featured media card title", () => {
    render(<HighDensityContentPackage {...packageProps} topSpacing={false} />);
    expect(
      screen.getAllByText("With the War in Iran, the Press Is Not the Story")
        .length,
    ).toBeGreaterThan(0);
  });

  it("renders card lists as semantic lists", () => {
    render(<HighDensityContentPackage {...packageProps} topSpacing={false} />);
    expect(screen.getAllByRole("list").length).toBeGreaterThan(0);
  });

  it("renders as a section element", () => {
    render(
      <HighDensityContentPackage
        {...packageProps}
        data-testid="high-density-package"
        topSpacing={false}
      />,
    );
    expect(screen.getByTestId("high-density-package").tagName).toBe("SECTION");
  });

  it("renders mobile and desktop layout regions", () => {
    render(
      <HighDensityContentPackage
        {...packageProps}
        data-testid="high-density-package"
        topSpacing={false}
      />,
    );
    expect(
      screen.getByTestId("high-density-package-mobile"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("high-density-package-desktop"),
    ).toBeInTheDocument();
  });

  it("uses the configured heading level for the section label", () => {
    render(
      <HighDensityContentPackage
        {...packageProps}
        headingAs="h3"
        topSpacing={false}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "the latest" }),
    ).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(HighDensityContentPackage.displayName).toBe(
      "HighDensityContentPackage",
    );
  });

  it("renders a featured column in place of the media card", () => {
    render(
      <HighDensityContentPackage
        columns={[
          createCardListColumn("column-one", 4),
          createFeaturedColumn("column-two", 3),
          createFeaturedColumn("column-three", 3),
          createCardListColumn("column-four", 4),
        ]}
        label="the latest"
        topSpacing={false}
      />,
    );

    expect(
      screen.queryByText("With the War in Iran, the Press Is Not the Story"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId("high-density-package-mobile"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("high-density-package-desktop"),
    ).toBeInTheDocument();
  });
});
