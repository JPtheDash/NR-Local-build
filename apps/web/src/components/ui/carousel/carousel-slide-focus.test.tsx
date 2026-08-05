import { describe, expect, it, vi } from "vitest";

import { focusActiveSlide } from "@/components/ui/carousel/carousel-slide-focus";

async function flushAnimationFrame() {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
}

describe("focusActiveSlide", () => {
  it("focuses the registered slide target without scrolling", async () => {
    const slide = document.createElement("article");
    const focusSpy = vi.spyOn(slide, "focus");
    const slideFocusTargets = new Map<number, HTMLElement>([[1, slide]]);

    focusActiveSlide(1, slideFocusTargets);
    await flushAnimationFrame();

    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("does nothing when no slide target is registered for the active slide", async () => {
    const slideFocusTargets = new Map<number, HTMLElement>();

    focusActiveSlide(0, slideFocusTargets);

    await expect(flushAnimationFrame()).resolves.not.toThrow();
  });
});
