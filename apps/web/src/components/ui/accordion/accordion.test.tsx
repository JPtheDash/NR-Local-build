import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

const renderAccordion = () =>
  render(
    <Accordion type="single" collapsible>
      <AccordionItem value="one">
        <AccordionTrigger>First question</AccordionTrigger>
        <AccordionContent>First answer</AccordionContent>
      </AccordionItem>
      <AccordionItem value="two">
        <AccordionTrigger>Second question</AccordionTrigger>
        <AccordionContent>Second answer</AccordionContent>
      </AccordionItem>
    </Accordion>,
  );

describe("Accordion", () => {
  it("keeps panels collapsed until a trigger is activated", () => {
    renderAccordion();

    expect(screen.queryByText("First answer")).not.toBeInTheDocument();
  });

  it("exposes each trigger as a button labelled by its question", () => {
    renderAccordion();

    expect(
      screen.getByRole("button", { name: "First question" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Second question" }),
    ).toBeInTheDocument();
  });

  it("reveals a panel when its trigger is clicked", async () => {
    const user = userEvent.setup();
    renderAccordion();

    await user.click(screen.getByRole("button", { name: "First question" }));

    expect(screen.getByText("First answer")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "First question" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("collapses the open panel when its trigger is activated again", async () => {
    const user = userEvent.setup();
    renderAccordion();

    const trigger = screen.getByRole("button", { name: "First question" });
    await user.click(trigger);
    await user.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
