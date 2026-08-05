import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { TransLink } from "@/lib/i18n/utils";

type TestItem = Readonly<{
  _id: string;
  label: string;
}>;

const alpha: TestItem = { _id: "alpha", label: "Alpha" };
const beta: TestItem = { _id: "beta", label: "Beta" };
const gamma: TestItem = { _id: "gamma", label: "Gamma" };
const delta: TestItem = { _id: "delta", label: "Delta" };

const TestItemDisplay = ({ data }: { data: TestItem }) => (
  <span>{data.label}</span>
);

describe("TransLink", () => {
  it("renders a single item with no list separators", () => {
    const { container } = render(
      <TransLink objects={[alpha]} wrapperComponent={TestItemDisplay} />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(container.textContent).toBe("Alpha");
  });

  it("joins two items with a spaced and", () => {
    const { container } = render(
      <TransLink objects={[alpha, beta]} wrapperComponent={TestItemDisplay} />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(container.textContent).toBe("Alpha and Beta");
  });

  it("joins three items with a comma and a final and", () => {
    const { container } = render(
      <TransLink
        objects={[alpha, beta, gamma]}
        wrapperComponent={TestItemDisplay}
      />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("Gamma")).toBeInTheDocument();
    expect(container.textContent).toBe("Alpha, Beta and Gamma");
  });

  it("joins four items with commas between each pair before the final and", () => {
    const { container } = render(
      <TransLink
        objects={[alpha, beta, gamma, delta]}
        wrapperComponent={TestItemDisplay}
      />,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("Gamma")).toBeInTheDocument();
    expect(screen.getByText("Delta")).toBeInTheDocument();
    expect(container.textContent).toBe("Alpha, Beta, Gamma and Delta");
  });

  it("renders nothing when objects is empty", () => {
    const { container } = render(
      <TransLink objects={[]} wrapperComponent={TestItemDisplay} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when objects is null", () => {
    const { container } = render(
      <TransLink objects={null} wrapperComponent={TestItemDisplay} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("throws when an object lacks _id", () => {
    expect(() =>
      render(
        <TransLink
          objects={[{ label: "Orphan" }] as never}
          wrapperComponent={TestItemDisplay}
        />,
      ),
    ).toThrow(/not a valid ObjectWithKey/);
  });

  it("throws when no wrapper is provided and the object is not a React element", () => {
    expect(() => render(<TransLink objects={[alpha]} />)).toThrow(
      /not a valid React element/,
    );
  });
});
