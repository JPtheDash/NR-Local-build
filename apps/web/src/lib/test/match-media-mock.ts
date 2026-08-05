import { vi } from "vitest";

export function stubMatchMedia(viewportWidth: number) {
  const evaluate = (query: string): boolean => {
    if (query === "all") {
      return true;
    }
    const minMatch = /\(min-width:\s*(\d+)px\)/.exec(query);
    const maxMatch = /\(max-width:\s*(\d+)px\)/.exec(query);
    let matches = true;
    if (minMatch) {
      matches = matches && viewportWidth >= parseInt(minMatch[1], 10);
    }
    if (maxMatch) {
      matches = matches && viewportWidth <= parseInt(maxMatch[1], 10);
    }
    return matches;
  };

  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: evaluate(query),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}
